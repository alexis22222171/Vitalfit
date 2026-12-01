/**
 * Worker d'analyse : photo et pixels restent sur l'appareil.
 * Le chargement ONNX est local ; la prédiction sera branchée après validation
 * des poids et des prétraitements propres à chaque modèle.
 */
import { ort } from "./ort-runtime.js";
import { loadNutriLensModels } from "./model-loader.js";
import { createFoodInference } from "./model-inference.js";

const ANALYSIS_SIDE = 1280;
let modelLoadPromise = null;
let recognizePromise = null;

async function prepareImage(blob) {
  if (!(blob instanceof Blob)) throw new Error("Image invalide.");
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, ANALYSIS_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas local indisponible.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    return { width, height, data };
  } finally { bitmap.close(); }
}

function loadModelsOnce() {
  if (!modelLoadPromise) {
    const basePath = import.meta.env?.BASE_URL || "/";
    modelLoadPromise = loadNutriLensModels(ort, basePath).catch((error) => {
      modelLoadPromise = null;
      throw error;
    });
  }
  return modelLoadPromise;
}

self.onmessage = async ({ data }) => {
  if (data?.type !== "analyze" || !data.image) return;
  const id = data.id;
  try {
    self.postMessage({ id, type: "status", stage: "preparing", message: "Préparation locale de l'image…" });
    const prepared = await prepareImage(data.image);
    self.postMessage({ id, type: "prepared", width: prepared.width, height: prepared.height, pixelCount: prepared.width * prepared.height, channels: 4, format: "RGBA" });
    self.postMessage({ id, type: "status", stage: "loading", message: "Vérification et chargement des modèles locaux…" });
    const models = await loadModelsOnce();
    if (!recognizePromise) recognizePromise = Promise.resolve(createFoodInference(ort, models));
    const recognize = await recognizePromise;
    self.postMessage({ id, type: "status", stage: "inference", message: "Reconnaissance locale en cours…" });
    const result = await recognize(prepared);
    self.postMessage({ id, type: "candidates", foods: result.foods, isFood: result.isFood, uncertain: result.uncertain, nonFoodMass: result.nonFoodMass, imageWidth: prepared.width, imageHeight: prepared.height });
  } catch (err) {
    const message = err?.message || "Erreur de préparation ou de chargement local.";
    self.postMessage({ id, type: "model-unavailable", message: "Analyse locale indisponible : " + message + " Aucune photo n'a été transmise.", modelReady: false });
  }
};
