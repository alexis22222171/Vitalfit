/**
 * Worker d'analyse locale : photo et pixels restent sur l'appareil.
 * Charge les sessions ONNX, exécute la reconnaissance et recherche
 * automatiquement les accompagnements configurés.
 * Les ressources de modèles doivent être installées avant une analyse réelle.
 */
import { ort } from "./ort-runtime.js";
import { loadNutriLensModels } from "./model-loader.js";
import { createFoodInference } from "./model-inference.js";
import { findAutomaticCompanions } from "./companions.js";
import { nutrientsForDetectedFood } from "./nutrition-db.js";
import { validateImageBlob, validateImageDimensions } from "./image-validation.js";
import { isReliableFoodPrediction } from "./prediction-filter.js";

const ANALYSIS_SIDE = 1280;
let modelLoadPromise = null;
let recognizePromise = null;
let latestRequestId = 0;
const isCurrent = (id) => id === latestRequestId;
const postIfCurrent = (id, message) => { if (isCurrent(id)) self.postMessage({ id, ...message }); };

async function prepareImage(blob) {
  const blobCheck = validateImageBlob(blob);
  if (!blobCheck.valid) throw new Error(blobCheck.reason);
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    const dimensionCheck = validateImageDimensions(bitmap.width, bitmap.height);
    if (!dimensionCheck.valid) throw new Error(dimensionCheck.reason);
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
  if (data?.type === "cancel") { latestRequestId = data.id; return; }
  if (data?.type !== "analyze" || !data.image) return;
  const id = data.id;
  latestRequestId = id;
  try {
    postIfCurrent(id, { type: "status", stage: "preparing", message: "Préparation locale de l'image…" });
    const prepared = await prepareImage(data.image);
    if (!isCurrent(id)) return;
    postIfCurrent(id, { type: "prepared", width: prepared.width, height: prepared.height, pixelCount: prepared.width * prepared.height, channels: 4, format: "RGBA" });
    postIfCurrent(id, { type: "status", stage: "loading", message: "Vérification et chargement des modèles locaux…" });
    const models = await loadModelsOnce();
    if (!isCurrent(id)) return;
    if (!recognizePromise) recognizePromise = Promise.resolve(createFoodInference(ort, models));
    const recognize = await recognizePromise;
    postIfCurrent(id, { type: "status", stage: "inference", message: "Reconnaissance locale en cours…" });
    const result = await recognize(prepared);
    if (!isCurrent(id)) return;
    let foods = isReliableFoodPrediction(result) ? [result.foods[0]] : [];
    const byId = new Map(models.vocabulary.map((entry) => [entry.id, entry]));
    if (isReliableFoodPrediction(result) && foods[0]) {
      const companions = await findAutomaticCompanions({
        image: prepared,
        mainId: foods[0].id,
        classify: async (region) => {
          const prediction = await recognize(region);
          return { top: isReliableFoodPrediction(prediction) ? prediction.foods.map((food) => ({ id: food.id, prob: food.confidence })) : [] };
        },
        foodById: (id) => { const food = models.nutritionDb.foods[id]; return food ? { ...food, grams: food.prior?.serve || 100 } : null; },
        shouldCancel: () => !isCurrent(id)
      });
      if (!isCurrent(id)) return;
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
    postIfCurrent(id, { type: "candidates", foods, isFood: result.isFood, uncertain: result.uncertain, nonFoodMass: result.nonFoodMass, imageWidth: prepared.width, imageHeight: prepared.height });
  } catch (err) {
    const message = err?.message || "Erreur de préparation ou de chargement local.";
    postIfCurrent(id, { type: "model-unavailable", message: "Analyse locale indisponible : " + message + " Aucune photo n'a été transmise.", modelReady: false });
  }
};
