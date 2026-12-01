import { access, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { validateEmbeddingMetadata } from '../src/model-assets.js';
import { validateNutritionDatabase } from '../src/nutrition-db.js';

const root = process.cwd();
const paths = [
  'models/swin-food101/config.json',
  'models/swin-food101/onnx/model_int8.onnx',
  'models/mobileclip-s2/onnx/vision_model_fp16.onnx',
  'data/vocabulary.json',
  'data/label-embeddings.json',
  'data/label-embeddings.bin',
  'data/nutrition-db.json'
];
const missing = [];
for (const path of paths) {
  try { await access(join(root, path)); }
  catch { missing.push(path); }
}
if (missing.length) {
  console.error('Ressources locales requises manquantes :');
  missing.forEach((p) => console.error(' - ' + p));
  process.exitCode = 1;
} else {
  const vocab = JSON.parse(await readFile(join(root, 'data/vocabulary.json'), 'utf8'));
  const metadata = JSON.parse(await readFile(join(root, 'data/label-embeddings.json'), 'utf8'));
  const bytes = (await stat(join(root, 'data/label-embeddings.bin'))).size;
  const embeddingCheck = validateEmbeddingMetadata(vocab, metadata, bytes);
  const nutrition = JSON.parse(await readFile(join(root, 'data/nutrition-db.json'), 'utf8'));
  const nutritionCheck = validateNutritionDatabase(nutrition);
  if (!embeddingCheck.valid) {
    console.error('Embeddings invalides : ' + embeddingCheck.reason);
    process.exitCode = 1;
  }
  if (!nutritionCheck.valid) {
    console.error('Base nutritionnelle invalide : ' + nutritionCheck.reason);
    process.exitCode = 1;
  }
  if (embeddingCheck.valid && nutritionCheck.valid) {
    console.log('Inventaire local, embeddings et base nutritionnelle : OK.');
    console.log(nutritionCheck.usableFoods + ' fiches nutritionnelles exploitables.');
  }
}
