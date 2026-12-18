"""Generate images for private (non-Louden) jobs with the Gemini API.

Jobs live in yir-jobs/*.json:
  {"prompt": "...", "name": "greg-ai", "aspect_ratio": "3:4", "references": ["yir-jobs/ref.png.enc"] (optional)}

Unlike tools/gemini_image.py, nothing generated here is committed to this public repo.
Results are zipped and encrypted with tools/private-jobs-cert.pem, then uploaded as a
workflow artifact that only the holder of the matching private key can open.
The Louden house rules do not apply to these jobs. Spend is still logged.
"""
import base64, json, os, pathlib, sys, urllib.error, urllib.request, datetime

API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
MODELS = ["gemini-3.1-flash-image-preview", "gemini-2.5-flash-image"]
EST_COST_USD = {"gemini-3.1-flash-image-preview": 0.067, "gemini-2.5-flash-image": 0.039}
ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / "yir-jobs"
DONE = JOBS / "done"
OUT = ROOT / "private-out"
SPEND_LOG = ROOT / "log" / "gemini-spend.csv"


def call(model, prompt, aspect, key, refs):
    parts = [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(r).decode()}} for r in refs] + [{"text": prompt}]
    body = {"contents": [{"parts": parts}], "generationConfig": {"responseModalities": ["IMAGE"]}}
    if aspect:
        body["generationConfig"]["imageConfig"] = {"aspectRatio": aspect}
    req = urllib.request.Request(API.format(model=model), data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "x-goog-api-key": key})
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.load(resp)
    for c in data.get("candidates", []):
        for p in c.get("content", {}).get("parts", []):
            inline = p.get("inlineData") or p.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"])
    raise RuntimeError(f"No image returned ({data.get('promptFeedback') or [c.get('finishReason') for c in data.get('candidates', [])]})")


def main():
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        sys.exit("GEMINI_API_KEY is not set")
    DONE.mkdir(parents=True, exist_ok=True); OUT.mkdir(exist_ok=True)
    refdir = pathlib.Path(os.environ.get("REF_DIR", ROOT / "private-refs"))
    failed = 0
    from concurrent.futures import ThreadPoolExecutor
    paths = sorted(JOBS.glob("*.json"))
    with ThreadPoolExecutor(4) as ex:
        outcomes = list(ex.map(lambda p: (p, run_one(p, key, refdir)), paths))
    for path, result in outcomes:
        job = json.loads(path.read_text())
        new = not SPEND_LOG.exists()
        with SPEND_LOG.open("a") as f:
            if new:
                f.write("date_utc,job,model,status,output,est_usd\n")
            cost = EST_COST_USD.get(result.get("model", ""), 0) if result["status"] == "ok" else 0
            f.write(f"{datetime.datetime.utcnow():%Y-%m-%d %H:%M},private:{path.name},{result.get('model','')},{result['status']},(private),{cost:.3f}\n")
        print(path.name, result["status"], result.get("model", ""), result.get("errors", ""))
        (DONE / path.name).write_text(json.dumps({"name": job["name"], "result": result}, indent=2) + "\n")
        path.unlink()
        failed += result["status"] != "ok"
    if failed:
        print(f"{failed} job(s) failed")


def run_one(path, key, refdir):
    job = json.loads(path.read_text())
    refs = [(refdir / r).read_bytes() for r in job.get("references", [])]
    result = {"status": "failed", "errors": []}
    for model in ([job["model"]] if job.get("model") else MODELS):
        try:
            raw = call(model, job["prompt"], job.get("aspect_ratio"), key, refs)
            (OUT / f"{job['name']}.png").write_bytes(raw)
            result = {"status": "ok", "model": model}
            break
        except urllib.error.HTTPError as e:
            result["errors"].append(f"{model}: HTTP {e.code} {e.read().decode(errors='replace')[:200]}")
            if e.code not in (400, 404):
                break
        except Exception as e:  # noqa: BLE001
            result["errors"].append(f"{model}: {e}")
            break
    return result


if __name__ == "__main__":
    main()
