"""Generate one image per job file with the Gemini API.

A job is a JSON file in image-jobs/ such as:
  {
    "prompt": "The same beer garden at dusk on a matchday",
    "output": "generated/2026-12-10-beer-garden-ai.jpg",   (must contain "ai")
    "mode": "scene",                (edit | scene | illustration, default scene)
    "references": ["refs/beer-garden-2026-10.jpg"],  (optional real photos, repo paths)
    "aspect_ratio": "4:5",          (optional: 1:1, 4:5, 9:16, 16:9 ...)
    "model": "gemini-..."           (optional: overrides the default list)
  }

Modes:
  edit          tidy a real photo (lighting, straighten, remove temporary clutter); nothing added
  scene         photorealistic scene; when references are given it must stay faithful to them
  illustration  clearly illustrated / graphic style, not photographic

Rules follow AI-IMAGE-GUIDELINES.md in the repo root.

The finished job is moved to image-jobs/done/ with a result block added,
so whoever queued it can see what happened. The API key comes from the
GEMINI_API_KEY environment variable and is never printed.
"""
import base64
import io
import json
import os
import pathlib
import sys
import urllib.error
import urllib.request

from PIL import Image

API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
# Tried in order; the first that the account can use wins.
DEFAULT_MODELS = ["gemini-3.1-flash-image-preview", "gemini-2.5-flash-image"]

# House rules for The Louden (see AI-IMAGE-GUIDELINES.md), added to every prompt.
HOUSE_RULES = (
    " Rules: no green anywhere in the image. No football players, football kits, club crests, "
    "brand logos, pump clips or broadcaster logos. No text or lettering unless the prompt asks "
    "for it. Any people shown must clearly be mature adults aged 30 or over, not recognisable "
    "real people, relaxed and sober, never drunk or rowdy, and only a few of them. Drinks, if "
    "shown, are ordinary single drinks, nothing excessive."
)
MODE_RULES = {
    "edit": (
        " This is an edit of the attached real photo. Keep everything in it exactly as it is: "
        "layout, fixtures, signage, screens, furniture, colours. Only improve lighting and "
        "exposure, straighten, and remove small temporary litter. Do not add anything."
    ),
    "scene": (
        " Photorealistic. If reference photos are attached, they show the real venue: keep its "
        "layout, structure, furniture, signage and screens exactly as in the references and do "
        "not add fixtures, heaters, decorations or screens that are not there."
    ),
    "illustration": (
        " Clearly an illustration or graphic poster, not a photograph."
    ),
}

# Estimated cost per generated image in USD (Gemini API paid tier, standard ~1K output).
# Estimates only: the real figure is on the AI Studio Spend page.
EST_COST_USD = {"gemini-3.1-flash-image-preview": 0.067, "gemini-2.5-flash-image": 0.039}

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPEND_LOG = ROOT / "log" / "gemini-spend.csv"


def log_spend(job_name, result):
    import datetime
    SPEND_LOG.parent.mkdir(parents=True, exist_ok=True)
    new = not SPEND_LOG.exists()
    with SPEND_LOG.open("a") as f:
        if new:
            f.write("date_utc,job,model,status,output,est_usd\n")
        model = result.get("model", "")
        cost = EST_COST_USD.get(model, 0.0) if result["status"] == "ok" else 0.0
        f.write(f"{datetime.datetime.utcnow():%Y-%m-%d %H:%M},{job_name},{model},"
                f"{result['status']},{result.get('output','')},{cost:.3f}\n")
JOBS = ROOT / "image-jobs"
DONE = JOBS / "done"


def image_part(path):
    data = (ROOT / path).read_bytes()
    mime = "image/png" if path.lower().endswith(".png") else "image/jpeg"
    return {"inlineData": {"mimeType": mime, "data": base64.b64encode(data).decode()}}


def call_gemini(model, prompt, aspect_ratio, key, references=()):
    parts = [image_part(r) for r in references] + [{"text": prompt}]
    body = {
        "contents": [{"parts": parts}],
        "generationConfig": {"responseModalities": ["IMAGE"]},
    }
    if aspect_ratio:
        body["generationConfig"]["imageConfig"] = {"aspectRatio": aspect_ratio}
    req = urllib.request.Request(
        API.format(model=model),
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.load(resp)
    for cand in data.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"])
    reason = data.get("promptFeedback") or [c.get("finishReason") for c in data.get("candidates", [])]
    raise RuntimeError(f"No image returned ({reason})")


def save(raw, out_path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(io.BytesIO(raw))
    if out_path.suffix.lower() in (".jpg", ".jpeg"):
        img.convert("RGB").save(out_path, "JPEG", quality=92)
    else:
        img.save(out_path)


def run_job(path, key):
    job = json.loads(path.read_text())
    if "ai" not in pathlib.Path(job["output"]).stem.lower().split("-"):
        return {"status": "failed", "errors": ["output file name must include '-ai' (guidelines rule 5)"]}
    mode = job.get("mode", "scene")
    refs = job.get("references", [])
    prompt = job["prompt"].strip() + MODE_RULES.get(mode, "") + HOUSE_RULES
    out = ROOT / job["output"]
    models = [job["model"]] if job.get("model") else DEFAULT_MODELS
    errors = []
    for model in models:
        try:
            raw = call_gemini(model, prompt, job.get("aspect_ratio"), key, refs)
            save(raw, out)
            return {"status": "ok", "model": model, "output": job["output"],
                    "url": f"https://raw.githubusercontent.com/gmarshall87/louden-media/main/{job['output']}"}
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:300]
            errors.append(f"{model}: HTTP {e.code} {detail}")
            if e.code not in (400, 404):  # only fall through for an unknown or unsupported model
                break
        except Exception as e:  # noqa: BLE001
            errors.append(f"{model}: {e}")
            break
    return {"status": "failed", "errors": errors}


def main():
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        sys.exit("GEMINI_API_KEY is not set")
    DONE.mkdir(parents=True, exist_ok=True)
    jobs = sorted(p for p in JOBS.glob("*.json"))
    if not jobs:
        print("No jobs waiting.")
        return
    failed = 0
    for path in jobs:
        result = run_job(path, key)
        log_spend(path.name, result)
        print(path.name, "->", result["status"], result.get("model", ""), result.get("errors", ""))
        job = json.loads(path.read_text())
        job["result"] = result
        (DONE / path.name).write_text(json.dumps(job, indent=2) + "\n")
        path.unlink()
        failed += result["status"] != "ok"
    if failed:
        sys.exit(f"{failed} job(s) failed; see image-jobs/done/")


if __name__ == "__main__":
    main()
