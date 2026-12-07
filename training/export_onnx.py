"""Export the trained judge to ONNX (int8) for transformers.js, into the web app's public folder.

Usage: .venv/Scripts/python export_onnx.py
Writes web/public/models/deca-judge/{config.json, tokenizer files, onnx/model_quantized.onnx}.
"""

import shutil
from pathlib import Path

import numpy as np
import onnxruntime as ort
import torch
from onnxruntime.quantization import QuantType, quantize_dynamic
from transformers import AutoModelForSequenceClassification, AutoTokenizer

ROOT = Path(__file__).parent
SRC = ROOT / "out" / "deca-judge"
TMP = ROOT / "out" / "onnx"
DEST = ROOT.parent / "public" / "models" / "deca-judge"

TMP.mkdir(parents=True, exist_ok=True)
model = AutoModelForSequenceClassification.from_pretrained(SRC).eval()
tok = AutoTokenizer.from_pretrained(SRC)
enc = tok(["Indicator: test. Case: test"], ["we would do this"], return_tensors="pt", padding=True)
names = [n for n in ["input_ids", "attention_mask", "token_type_ids"] if n in enc]
dyn = {n: {0: "batch", 1: "seq"} for n in names}
dyn["logits"] = {0: "batch"}


class Wrap(torch.nn.Module):
    def __init__(self, m):
        super().__init__()
        self.m = m

    def forward(self, *args):
        return self.m(**dict(zip(names, args))).logits


full = TMP / "model.onnx"
torch.onnx.export(Wrap(model), tuple(enc[n] for n in names), str(full), input_names=names, output_names=["logits"], dynamic_axes=dyn, opset_version=17, dynamo=False)
quant = TMP / "model_quantized.onnx"
quantize_dynamic(str(full), str(quant), weight_type=QuantType.QInt8)

# sanity: the int8 model agrees with PyTorch
with torch.no_grad():
    ref = model(**enc).logits.numpy()
sess = ort.InferenceSession(str(quant))
got = sess.run(None, {n: enc[n].numpy() for n in names})[0]
print("pytorch", ref.ravel(), "onnx int8", got.ravel())

if DEST.exists():
    shutil.rmtree(DEST)
(DEST / "onnx").mkdir(parents=True)
model.config.save_pretrained(DEST)
tok.save_pretrained(DEST)
shutil.copy(quant, DEST / "onnx" / "model_quantized.onnx")
print(f"wrote {DEST} ({quant.stat().st_size / 1e6:.1f} MB model)")
