"""Generate one image per job file with the Gemini API.

A job is a JSON file in image-jobs/ such as:
  {
    "prompt": "Warm photo of a pint of lager on a dark wood bar, no people",
    "output": "generated/2026-12-10-test.jpg",
    "aspect_ratio": "4:5",          (optional: 1:1, 4:5, 9:16, 16:9 ...)
    "model": "gemini-..."           (optional: overrides the default list)
  }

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

# House rules for The Louden, added to every prompt.
HOUSE_RULES = (
    " Style rules: no green colours anywhere in the image. No recognisable real people, "
    "no faces in focus, no football players, no crowds of supporters, no club crests or "
    "logos, and no text or lettering in the image unless the prompt asks for it."
)

ROOT = pathlib.Path(__file__).resolve().parent.parent
JOBS = ROOT / "image-jobs"
DONE = JOBS / "done"


def call_gemini(model, prompt, aspect_ratio, key):
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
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
    prompt = job["prompt"].strip() + HOUSE_RULES
    out = ROOT / job["output"]
    models = [job["model"]] if job.get("model") else DEFAULT_MODELS
    errors = []
    for model in models:
        try:
            raw = call_gemini(model, prompt, job.get("aspect_ratio"), key)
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
