/// <reference lib="webworker" />
/* The small DECA judge, in a worker so scoring never freezes the page. A cross-encoder
   fine-tuned on DECA BLTDM examples (judge-model/ in the repo's parent folder): it reads
   "what's being judged" and "what the students said" together and returns a 0–1 score. */

import { AutoModelForSequenceClassification, AutoTokenizer, env, type PreTrainedModel, type PreTrainedTokenizer } from "@huggingface/transformers";

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = "/models/";

let ready: Promise<{ tok: PreTrainedTokenizer; model: PreTrainedModel }> | null = null;
const load = () =>
  (ready ??= (async () => {
    const tok = await AutoTokenizer.from_pretrained("deca-judge");
    const model = await AutoModelForSequenceClassification.from_pretrained("deca-judge", { dtype: "q8", device: "wasm" });
    return { tok, model };
  })());

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

self.onmessage = async (e: MessageEvent<{ id: number; type: "warm" | "score"; pairs?: [string, string][] }>) => {
  const { id, type, pairs = [] } = e.data;
  try {
    const { tok, model } = await load();
    if (type === "warm") return self.postMessage({ id, ok: true, scores: [] });
    const out: number[] = [];
    for (let i = 0; i < pairs.length; i += 16) {
      const batch = pairs.slice(i, i + 16);
      const inputs = tok(
        batch.map((p) => p[0]),
        { text_pair: batch.map((p) => p[1]), padding: true, truncation: true, max_length: 320 },
      );
      const { logits } = await model(inputs);
      const data = logits.data as Float32Array;
      for (let k = 0; k < batch.length; k++) out.push(sigmoid(data[k]));
    }
    self.postMessage({ id, ok: true, scores: out });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
