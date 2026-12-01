import { MOBILECLIP_VISION_MODEL_RUNTIME_PATH, SWIN_MODEL_RUNTIME_PATH, validateEmbeddingMetadata, validateSwinConfig, validateVocabulary } from "./model-assets.js";
import { validateNutritionDatabase, validateNutritionCoverage } from "./nutrition-db.js";

async function fetchJson(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Ressource locale introuvable : " + url);
  return response.json();
}
async function fetchBinary(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Ressource locale introuvable : " + url);
  return response.arrayBuffer();
}

/**
 * Charge uniquement des ressources servies par la même origine.
 * Les sessions sont créées dans le worker ; aucune image n'est envoyée ailleurs.
 */
export async function loadNutriLensModels(ort, baseUrl) {
  const appBase = new URL("../", self.location.href);
  const root = new URL(baseUrl, appBase);
  const local = (path) => new URL(path, root).href;
  const [config, vocabulary, embeddingMeta, embeddingBytes, nutritionDb] = await Promise.all([
    fetchJson(local("models/swin-food101/config.json")),
    fetchJson(local("data/vocabulary.json")),
    fetchJson(local("data/label-embeddings.json")),
    fetchBinary(local("data/label-embeddings.bin")),
    fetchJson(local("data/nutrition-db.json"))
  ]);
  const vocabularyCheck = validateVocabulary(vocabulary);
  if (!vocabularyCheck.valid) throw new Error("Vocabulaire invalide : " + vocabularyCheck.reason);
  const swinCheck = validateSwinConfig(config);
  if (!swinCheck.valid) throw new Error("Configuration Swin invalide : " + swinCheck.reason);
  const embeddingCheck = validateEmbeddingMetadata(vocabulary, embeddingMeta, embeddingBytes.byteLength);
  if (!embeddingCheck.valid) throw new Error("Embeddings MobileCLIP invalides : " + embeddingCheck.reason);
  const nutritionCheck = validateNutritionDatabase(nutritionDb);
  if (!nutritionCheck.valid) throw new Error("Base nutritionnelle invalide : " + nutritionCheck.reason);
  const coverageCheck = validateNutritionCoverage(vocabulary, nutritionDb);
  if (!coverageCheck.valid) throw new Error("Aucun aliment reconnu ne possède de fiche nutritionnelle : " + coverageCheck.reason);
  const [swinBytes, clipBytes] = await Promise.all([
    fetchBinary(local(SWIN_MODEL_RUNTIME_PATH)),
    fetchBinary(local(MOBILECLIP_VISION_MODEL_RUNTIME_PATH))
  ]);
  const options = { executionProviders: ["wasm"] };
  const [swinSession, clipSession] = await Promise.all([
    ort.InferenceSession.create(swinBytes, options),
    ort.InferenceSession.create(clipBytes, options)
  ]);
  return { swinSession, clipSession, labels: swinCheck.labels, vocabulary, embeddingMeta, embeddingBytes, nutritionDb, nutritionCoverage: coverageCheck };
}
