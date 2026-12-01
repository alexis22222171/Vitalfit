import test from "node:test";
import assert from "node:assert/strict";
import { loadNutriLensModels } from "./model-loader.js";

test("loads every inference asset from the app origin and creates both WASM sessions", async () => {
  const previousSelf = globalThis.self;
  const previousFetch = globalThis.fetch;
  const requested = [];
  const sessionCalls = [];
  const vocabulary = [
    { id: "salmon", name: "Saumon", f101: 0, nonFood: false },
    { id: "not-food", name: "Non alimentaire", f101: null, nonFood: true }
  ];
  const nutritionDb = {
    nutrients: { kcal: {}, protein: {}, carbs: {}, fat: {}, fiber: {} },
    foods: {
      salmon: {
        name: "Saumon",
        per100g: { kcal: 200, protein: 20, carbs: 0, fat: 12, fiber: 0 }
      }
    }
  };
  const config = {
    id2label: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [String(i), "label-" + i]))
  };
  const jsonAssets = new Map([
    ["models/swin-food101/config.json", config],
    ["data/vocabulary.json", vocabulary],
    ["data/label-embeddings.json", { count: 2, dim: 2, logitScale: 100 }],
    ["data/nutrition-db.json", nutritionDb]
  ]);
  const binaryAssets = new Map([
    ["data/label-embeddings.bin", new Float32Array([1, 0, 0, 1]).buffer],
    ["models/swin-food101/onnx/model_int8.onnx", new Uint8Array([1, 2, 3]).buffer],
    ["models/mobileclip-s2/onnx/vision_model_int8.onnx", new Uint8Array([4, 5, 6]).buffer]
  ]);

  globalThis.self = { location: { href: "https://example.test/prototype/assets/food-worker.js" } };
  globalThis.fetch = async (url) => {
    requested.push(String(url));
    const pathname = new URL(url).pathname.replace("/prototype/", "");
    if (jsonAssets.has(pathname)) {
      return { ok: true, json: async () => jsonAssets.get(pathname) };
    }
    if (binaryAssets.has(pathname)) {
      return { ok: true, arrayBuffer: async () => binaryAssets.get(pathname) };
    }
    throw new Error("Unexpected asset request: " + url);
  };

  const ort = {
    InferenceSession: {
      create: async (bytes, options) => {
        sessionCalls.push({ byteLength: bytes.byteLength, options });
        return { run: async () => ({}) };
      }
    }
  };

  try {
    const models = await loadNutriLensModels(ort, "./");
    assert.equal(models.swinSession !== undefined, true);
    assert.equal(models.clipSession !== undefined, true);
    assert.equal(models.nutritionCoverage.matched, 1);
    assert.equal(requested.length, 7);
    assert.ok(requested.every((url) => url.startsWith("https://example.test/prototype/")));
    assert.ok(requested.some((url) => url.endsWith("/models/mobileclip-s2/onnx/vision_model_int8.onnx")));
    assert.equal(sessionCalls.length, 2);
    assert.deepEqual(sessionCalls.map((call) => call.options), [
      { executionProviders: ["wasm"] },
      { executionProviders: ["wasm"] }
    ]);
  } finally {
    globalThis.self = previousSelf;
    globalThis.fetch = previousFetch;
  }
});
