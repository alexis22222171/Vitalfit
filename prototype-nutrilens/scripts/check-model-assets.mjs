import { access, stat, readFile } from "node:fs/promises";
import { join } from "node:path";
import { REQUIRED_MODEL_ASSETS, validateEmbeddingMetadata, validateSwinConfig, validateVocabulary } from "../src/model-assets.js";
import { validateNutritionDatabase, validateNutritionCoverage } from "../src/nutrition-db.js";

const root = process.cwd();
const missing = [];
const empty = [];
for (const path of REQUIRED_MODEL_ASSETS) {
  try {
    await access(join(root, path));
    const info = await stat(join(root, path));
    if (!info.isFile() || info.size === 0) empty.push(path);
  } catch { missing.push(path); }
}
let failed = false;
if (missing.length) {
  console.error("Ressources locales requises manquantes :");
  missing.forEach((p) => console.error(" - " + p));
  failed = true;
}
if (empty.length) {
  console.error("Ressources vides ou non-fichiers :");
  empty.forEach((p) => console.error(" - " + p));
  failed = true;
}
if (failed) process.exitCode = 1;
else {
  const readJson = async (path) => JSON.parse(await readFile(join(root, path), "utf8"));
  const [config, vocab, metadata, nutritionDb] = await Promise.all([
    readJson("public/models/swin-food101/config.json"),
    readJson("public/data/vocabulary.json"),
    readJson("public/data/label-embeddings.json"),
    readJson("public/data/nutrition-db.json")
  ]);
  const binaryBytes = (await stat(join(root, "public/data/label-embeddings.bin"))).size;
  const checks = [
    ["Configuration Swin", validateSwinConfig(config)],
    ["Vocabulaire", validateVocabulary(vocab)],
    ["Embeddings", validateEmbeddingMetadata(vocab, metadata, binaryBytes)],
    ["Base nutritionnelle", validateNutritionDatabase(nutritionDb)]
  ];
  for (const [label, result] of checks) {
    if (!result.valid) { console.error(label + " : " + result.reason); failed = true; }
    else console.log(label + " : OK");
  }
  const coverage = validateNutritionCoverage(vocab, nutritionDb);
  if (!coverage.valid) { console.error("Couverture nutritionnelle : " + coverage.reason); failed = true; }
  else {
    console.log("Couverture nutritionnelle : " + coverage.matched + " aliments reconnus avec fiche complète.");
    if (coverage.missing.length) console.warn("Sans fiche nutritionnelle (" + coverage.missing.length + ") : " + coverage.missing.join(", "));
  }
  console.log("Poids Swin : " + (await stat(join(root, REQUIRED_MODEL_ASSETS[1]))).size + " octets.");
  console.log("Poids MobileCLIP : " + (await stat(join(root, REQUIRED_MODEL_ASSETS[2]))).size + " octets.");
  if (failed) process.exitCode = 1;
  else console.log("Contrôle des ressources terminé : OK.");
}
