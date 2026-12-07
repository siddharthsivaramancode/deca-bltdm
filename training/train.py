"""Train Verdict's small DECA judge.

A cross-encoder reads two texts together:
  A: what is being judged  (a performance indicator + the case, or a judge question + the case)
  B: what the students said
and outputs a 0-1 score (x10 = points on the 2026 BLTDM form).

Data: data/gen/*.jsonl written to data/WRITING_GUIDE.md. Two cases and a slice of the extra
indicators are held out so the reported accuracy is on things the model never saw.

Usage: .venv/Scripts/python train.py  [--epochs 4]
"""

import argparse
import glob
import json
import math
import random
from pathlib import Path

import numpy as np
from scipy.stats import spearmanr
from sentence_transformers.cross_encoder import CrossEncoder
from sentence_transformers import InputExample
from torch.utils.data import DataLoader

ROOT = Path(__file__).parent
BASE = "cross-encoder/ms-marco-MiniLM-L6-v2"
OUT = ROOT / "out" / "deca-judge"
HOLD_CASES = {"happy-tails", "corner-slice"}  # never trained on

random.seed(7)


def side_a_pi(r):
    return f"Indicator: {r['pi_title']}. Case: {r['context']}"


def side_a_q(r):
    return f"Judge question: {r['question']} Case: {r['context']}"


def load():
    pi_rows, qa_rows, bad = [], [], 0
    for f in sorted(glob.glob(str(ROOT / "data" / "gen" / "*.jsonl"))):
        for line in open(f, encoding="utf-8"):
            line = line.strip()
            if not line:
                continue
            try:
                r = json.loads(line)
                s = float(r["score"])
                if not (0 <= s <= 10) or not r.get("text"):
                    raise ValueError
                (qa_rows if "question" in r else pi_rows).append(r)
            except Exception:
                bad += 1
    return pi_rows, qa_rows, bad


def split(pi_rows, qa_rows):
    extra_codes = sorted({r["pi"] for r in pi_rows if r["case"] == "mini"})
    random.shuffle(extra_codes)
    hold_codes = set(extra_codes[: max(1, len(extra_codes) // 10)])
    held = lambda r: r["case"] in HOLD_CASES or (r["case"] == "mini" and r.get("pi") in hold_codes)
    train = [r for r in pi_rows + qa_rows if not held(r)]
    test = [r for r in pi_rows + qa_rows if held(r)]
    return train, test


def examples(rows, augment):
    ex = []
    by_case = {}
    for r in rows:
        if "question" in r:
            ex.append(InputExample(texts=[side_a_q(r), r["text"]], label=float(r["score"]) / 10))
        else:
            ex.append(InputExample(texts=[side_a_pi(r), r["text"]], label=float(r["score"]) / 10))
            by_case.setdefault((r["case"], r["context"]), []).append(r)
    if augment:
        for (case, ctx), rs in by_case.items():
            titles = sorted({r["pi_title"] for r in rs})
            if len(titles) < 2:
                continue
            for r in rs:
                # strong talk about one indicator is not credit for a different one
                if r["score"] >= 5:
                    for other in random.sample([t for t in titles if t != r["pi_title"]], k=1):
                        ex.append(InputExample(texts=[f"Indicator: {other}. Case: {ctx}", r["text"]], label=0.05))
            # real presentations run topics together: a stretch mixing two indicators earns each
            # of them its own credit, and nothing for a third one it never touched
            for _ in range(len(rs) // 2):
                a, b = random.sample(rs, 2)
                if a["pi_title"] == b["pi_title"]:
                    continue
                mix = f"{a['text']} {b['text']}"
                ex.append(InputExample(texts=[side_a_pi(a), mix], label=float(a["score"]) / 10))
                ex.append(InputExample(texts=[side_a_pi(b), mix], label=float(b["score"]) / 10))
                third = [t for t in titles if t not in (a["pi_title"], b["pi_title"])]
                if third:
                    ex.append(InputExample(texts=[f"Indicator: {random.choice(third)}. Case: {ctx}", mix], label=0.05))
        # an answer to a different question is not an answer
        qa = [r for r in rows if "question" in r and r["score"] >= 6]
        for r in qa:
            others = [o for o in qa if o["case"] == r["case"] and o["question"] != r["question"]]
            if others:
                o = random.choice(others)
                ex.append(InputExample(texts=[side_a_q(o), r["text"]], label=0.1))
    random.shuffle(ex)
    return ex


def evaluate(model, rows, label):
    if not rows:
        return
    pairs = [[side_a_q(r) if "question" in r else side_a_pi(r), r["text"]] for r in rows]
    pred = 10 / (1 + np.exp(-np.array(model.predict(pairs, show_progress_bar=False))))
    gold = np.array([float(r["score"]) for r in rows])
    mae = float(np.mean(np.abs(pred - gold)))
    rho = float(spearmanr(pred, gold).statistic)
    within2 = float(np.mean(np.abs(pred - gold) <= 2))
    print(f"{label}: n={len(rows)}  MAE={mae:.2f} pts  Spearman={rho:.3f}  within 2 pts={within2:.0%}")
    return {"n": len(rows), "mae": mae, "spearman": rho, "within2": within2}


def leak(model, rows):
    """Strong talk about indicator X, scored against the case's OTHER indicators: should be low."""
    by = {}
    for r in rows:
        by.setdefault(r["context"], []).append(r)
    pairs = []
    for ctx, rs in by.items():
        titles = sorted({r["pi_title"] for r in rs})
        for r in rs:
            if r["score"] >= 8:
                pairs += [[f"Indicator: {t}. Case: {ctx}", r["text"]] for t in titles if t != r["pi_title"]]
    if pairs:
        p = 10 / (1 + np.exp(-np.array(model.predict(pairs, show_progress_bar=False))))
        print(f"  cross-indicator leak: mean {p.mean():.2f}/10, share >= 6: {np.mean(p >= 6):.0%}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--epochs", type=int, default=4)
    args = ap.parse_args()

    pi_rows, qa_rows, bad = load()
    print(f"loaded {len(pi_rows)} indicator examples, {len(qa_rows)} answer examples ({bad} bad lines skipped)")
    train, test = split(pi_rows, qa_rows)
    ex = examples(train, augment=True)
    print(f"train {len(ex)} pairs (with augmentation), test {len(test)} held-out rows")

    model = CrossEncoder(BASE, num_labels=1, max_length=320)
    print("before training:")
    before = evaluate(model, test, "  held-out")

    dl = DataLoader(ex, shuffle=True, batch_size=16)
    model.fit(train_dataloader=dl, epochs=args.epochs, warmup_steps=math.ceil(len(dl) * args.epochs * 0.1), show_progress_bar=True)

    print("after training:")
    after = evaluate(model, test, "  held-out (all)")
    evaluate(model, [r for r in test if "question" not in r], "  held-out indicators")
    evaluate(model, [r for r in test if "question" in r], "  held-out answers")
    leak(model, [r for r in test if "question" not in r])
    OUT.mkdir(parents=True, exist_ok=True)
    model.save(str(OUT))
    json.dump({"before": before, "after": after, "base": BASE, "hold_cases": sorted(HOLD_CASES)}, open(ROOT / "out" / "metrics.json", "w"), indent=1)
    json.dump(test, open(ROOT / "out" / "heldout.json", "w"))
    print("saved", OUT)


if __name__ == "__main__":
    main()
