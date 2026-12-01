export const SWIN_MODEL_RUNTIME_PATH = 'models/swin-food101/onnx/model_int8.onnx';
export const MOBILECLIP_VISION_MODEL_RUNTIME_PATH = 'models/mobileclip-s2/onnx/vision_model_int8.onnx';

export const REQUIRED_MODEL_ASSETS = [
  'public/models/swin-food101/config.json',
  'public/' + SWIN_MODEL_RUNTIME_PATH,
  'public/' + MOBILECLIP_VISION_MODEL_RUNTIME_PATH,
  'public/data/vocabulary.json',
  'public/data/label-embeddings.json',
  'public/data/label-embeddings.bin',
  'public/data/nutrition-db.json'
];

export function validateAssetInventory(presentPaths) {
  const present = new Set(presentPaths);
  return {
    ready: REQUIRED_MODEL_ASSETS.every((path) => present.has(path)),
    missing: REQUIRED_MODEL_ASSETS.filter((path) => !present.has(path))
  };
}

export function validateEmbeddingMetadata(vocabulary, metadata, binaryByteLength) {
  if (!Array.isArray(vocabulary) || vocabulary.length === 0) {
    return { valid: false, reason: 'Vocabulaire vide ou invalide.' };
  }
  const count = metadata?.count;
  const dim = metadata?.dim;
  if (!Number.isInteger(count) || count !== vocabulary.length) {
    return { valid: false, reason: 'Le nombre d embeddings ne correspond pas au vocabulaire.' };
  }
  if (!Number.isInteger(dim) || dim <= 0) {
    return { valid: false, reason: 'Dimension d embeddings invalide.' };
  }
  if (!Number.isInteger(binaryByteLength) || binaryByteLength !== count * dim * 4) {
    return { valid: false, reason: 'Taille du fichier binaire incompatible avec count × dim × Float32.' };
  }
  return { valid: true, reason: null };
}

export function validateSwinConfig(config, expectedCount = 101) {
  const labels = config?.id2label;
  if (!labels || typeof labels !== 'object') {
    return { valid: false, reason: 'config.json ne contient pas id2label.' };
  }
  const keys = Object.keys(labels).sort((a, b) => Number(a) - Number(b));
  if (keys.length !== expectedCount || keys.some((key, index) => key !== String(index))) {
    return { valid: false, reason: 'Les index id2label ne sont pas complets ou ne correspondent pas au nombre attendu.' };
  }
  if (keys.some((key) => typeof labels[key] !== 'string' || !labels[key].trim())) {
    return { valid: false, reason: 'Une étiquette id2label est vide ou invalide.' };
  }
  return { valid: true, labels: keys.map((key) => labels[key]), reason: null };
}

export function validateVocabulary(vocabulary) {
  if (!Array.isArray(vocabulary) || vocabulary.length === 0) {
    return { valid: false, reason: "Vocabulaire vide ou invalide." };
  }
  const ids = new Set();
  for (const entry of vocabulary) {
    if (!entry || typeof entry.id !== "string" || !entry.id.trim() ||
        typeof entry.name !== "string" || !entry.name.trim() ||
        typeof entry.nonFood !== "boolean" ||
        (entry.f101 != null && (!Number.isInteger(entry.f101) || entry.f101 < 0 || entry.f101 >= 101))) {
      return { valid: false, reason: "Entrée de vocabulaire invalide." };
    }
    if (ids.has(entry.id)) return { valid: false, reason: "Identifiant de vocabulaire dupliqué : " + entry.id };
    ids.add(entry.id);
  }
  return { valid: true, reason: null, count: vocabulary.length };
}
