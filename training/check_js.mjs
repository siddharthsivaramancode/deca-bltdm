// Load the exported judge with transformers.js (same library the browser uses) and score a few pairs.
// Usage (from web/): node ../judge-model/check_js.mjs
import { AutoModelForSequenceClassification, AutoTokenizer, env } from "@huggingface/transformers";

env.allowRemoteModels = false;
env.localModelPath = (await import("url")).fileURLToPath(new URL("../public/models/", import.meta.url));

const tok = await AutoTokenizer.from_pretrained("deca-judge");
const model = await AutoModelForSequenceClassification.from_pretrained("deca-judge", { dtype: "q8" });
const A = "Indicator: Explain the nature of independent contractors and employees. Case: CORNER SLICE PIZZA: Should every delivery driver become an independent contractor?";
const B = [
  "so the big issue is the control test. corner slice sets the schedule, makes drivers wear the shirt and trains them, so legally they're employees no matter what the contract says. if we reclassify the 22 drivers we risk back taxes and penalties, so we recommend keeping them as employees and cutting costs by batching deliveries instead.",
  "um contractors are like workers and stuff, it's really important for the business.",
  "for marketing we'd post on instagram three times a week to bring in more orders.",
];
const t0 = Date.now();
const inputs = tok(B.map(() => A), { text_pair: B, padding: true, truncation: true, max_length: 320 });
const { logits } = await model(inputs);
console.log([...logits.data].map((x) => ((1 / (1 + Math.exp(-x))) * 10).toFixed(1)), `${Date.now() - t0} ms`);
