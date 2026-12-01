/**
 * Real ONNX smoke test: opens the downloaded browser models in ONNX Runtime Node
 * and executes one synthetic RGB tensor through each graph.
 * This verifies model-file integrity, runtime compatibility, input signatures,
 * and output tensor production. It is not a food-accuracy benchmark.
 */
import { stat } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as ort from "onnxruntime-node";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const models = [
  {
    label: "Swin Food-101 INT8",
    path: "public/models/swin-food101/onnx/model_int8.onnx",
    shape: [1, 3, 224, 224],
    expectedFeatures: 101
  },
  {
    label: "MobileCLIP-S2 vision INT8",
    path: "public/models/mobileclip-s2/onnx/vision_model_int8.onnx",
    shape: [1, 3, 256, 256],
    expectedFeatures: 1
  }
];

for (const model of models) {
  const modelPath = join(root, model.path);
  const info = await stat(modelPath);
  if (!info.isFile() || info.size < 1024) {
    throw new Error(model.label + ": modèle absent ou anormalement petit (" + info.size + " octets).");
  }
  console.log(model.label + ": ouverture (" + (info.size / 1024 / 1024).toFixed(1) + " Mo)");
  const session = await ort.InferenceSession.create(modelPath, { executionProviders: ["cpu"] });
  try {
    if (session.inputNames.length !== 1) {
      throw new Error(model.label + ": signature inattendue, entrées=" + session.inputNames.join(", "));
    }
    if (!session.outputNames.length) throw new Error(model.label + ": aucune sortie ONNX.");
    const inputName = session.inputNames[0];
    const input = new ort.Tensor("float32", new Float32Array(model.shape.reduce((a, b) => a * b, 1)), model.shape);
    const outputs = await session.run({ [inputName]: input });
    const outputName = session.outputNames[0];
    const output = outputs[outputName];
    if (!output?.data || !output.dims?.length) {
      throw new Error(model.label + ": sortie vide (" + outputName + ").");
    }
    const values = output.data;
    let finite = 0;
    let magnitude = 0;
    for (const value of values) {
      if (Number.isFinite(Number(value))) finite++;
      magnitude += Math.abs(Number(value));
    }
    if (finite !== values.length || !Number.isFinite(magnitude) || magnitude === 0) {
      throw new Error(model.label + ": sortie non finie ou entièrement nulle.");
    }
    if (model.expectedFeatures > 1 && values.length !== model.expectedFeatures) {
      throw new Error(model.label + ": " + values.length + " sorties, " + model.expectedFeatures + " attendues.");
    }
    console.log("OK " + model.label + " — entrée " + inputName + " " + model.shape.join("×")
      + ", sortie " + outputName + " " + output.dims.join("×"));
  } finally {
    await session.release();
  }
}
console.log("Smoke test ONNX réel terminé. Les sorties synthétiques ne mesurent pas la précision alimentaire.");
