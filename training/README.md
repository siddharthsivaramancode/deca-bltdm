# Verdict's DECA judge model

This folder trains the small AI judge that runs in the browser for every round. It's free, needs no API key, and nothing leaves the device.

- **What it is:** a cross-encoder (MiniLM-L6, 22M parameters) fine-tuned to score DECA BLTDM speech the way the 2026 judge's form does. The score adds up doctrine (0–4), being tied to the case (0–4) and a concrete fix (0–2). The same model also scores answers to the judge packet's two questions.
- **Data:** `data/gen/*.jsonl` holds about 4,400 original labeled examples. They were written to `data/WRITING_GUIDE.md` for the 12 Verdict cases plus 160 other BLTDM indicators. None of it is DECA's published material.
- **Honest numbers** (`metrics.json`, measured on two cases and 16 indicators it never trained on): within about 1.7 points of the label on average, 70% of scores within 2 points, rank agreement 0.78. Strong talk about one indicator scores about 2/10 on a different one.

## Retrain

One-time setup (CPU is enough; about 15 minutes per training run):

```powershell
cd training
python -m venv .venv
.venv\Scripts\python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
.venv\Scripts\python -m pip install "transformers>=4.50,<5" "sentence-transformers>=5,<5.2" "datasets>=3,<5" accelerate onnx onnxruntime scipy
```

Then:

```powershell
.venv\Scripts\python train.py --epochs 4
.venv\Scripts\python export_onnx.py
```

Export writes the int8 model, about 23 MB, to `web/public/models/deca-judge/`, which the app loads.

To check the model with the same library the browser uses, run `node training/check_js.mjs` from `web/`.

To make it better, add examples for weak spots to `data/gen/` (same format) and retrain.
