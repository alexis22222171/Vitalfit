/**
 * Worker d'analyse : photo et pixels restent sur l'appareil.
 * Le chargement ONNX est local ; la prédiction sera branchée après validation
 * des poids et des prétraitements propres à chaque modèle.
 */
import { ort } from "./ort-runtime.js";
import { loadNutriLensModels } from "./model-loader.js";
import { createFoodInference } from "./model-inference.js";
import { findAutomaticCompanions } from "./companions.js";
import { nutrientsForDetectedFood } from "./nutrition-db.js";

const ANALYSIS_SIDE = 1280;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const MIN_IMAGE_SIDE = 64;
let modelLoadPromise = null;
let recognizePromise = null;

async function prepareImage(blob) {
  if (!(blob instanceof Blob)) throw new Error("Image invalide.");
  if (!blob.type.startsWith("image/")) throw new Error("Le fichier choisi n'est pas une image.");
  if (blob.size <= 0 || blob.size > MAX_IMAGE_BYTES) throw new Error("Image trop volumineuse (maximum 20 Mo).");
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    if (bitmap.width < MIN_IMAGE_SIDE || bitmap.height < MIN_IMAGE_SIDE) throw new Error("Image trop petite pour être analysée (64 px minimum).");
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
    let foods = result.isFood && result.foods[0] ? [result.foods[0]] : [];
    const byId = new Map(models.vocabulary.map((entry) => [entry.id, entry]));
    if (result.isFood && foods[0]) {
      const companions = await findAutomaticCompanions({
        image: prepared,
        mainId: foods[0].id,
        classify: async (region) => {
          const prediction = await recognize(region);
          return { top: prediction.foods.map((food) => ({ id: food.id, prob: food.confidence })) };
        },
        foodById: (id) => { const food = models.nutritionDb.foods[id]; return food ? { ...food, grams: food.prior?.serve || 100 } : null; }
      });
      const known = new Set(foods.map((food) => food.id));
      for (const companion of companions) {
        if (known.has(companion.id)) continue;
        const entry = byId.get(companion.id);
        if (!entry) continue;
        foods.push({ id: entry.id, label: entry.name, confidence: companion.prob, grams: companion.grams, source: "local-companion", uncertain: companion.prob < .25 });
        known.add(companion.id);
      }
    }
    foods = foods.map((candidate) => {
      const entry = byId.get(candidate.id);
      const nutrition = nutrientsForDetectedFood(entry, models.nutritionDb);
      return nutrition ? { ...candidate, grams: nutrition.grams, per100g: nutrition.per100g, nutritionAvailable: true } : { ...candidate, nutritionAvailable: false };
    });
    self.postMessage({ id, type: "candidates", foods, isFood: result.isFood, uncertain: result.uncertain, nonFoodMass: result.nonFoodMass, imageWidth: prepared.width, imageHeight: prepared.height });
  } catch (err) {
    const message = err?.message || "Erreur de préparation ou de chargement local.";
    self.postMessage({ id, type: "model-unavailable", message: "Analyse locale indisponible : " + message + " Aucune photo n'a été transmise.", modelReady: false });
  }
};
