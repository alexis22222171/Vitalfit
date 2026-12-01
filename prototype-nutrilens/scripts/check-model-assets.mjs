import { access, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { validateEmbeddingMetadata } from '../src/model-assets.js';

const root = process.cwd();
const paths = [
  'models/swin-food101/config.json',
  'models/swin-food101/onnx/model_int8.onnx',
  'models/mobileclip-s2/onnx/vision_model_fp16.onnx',
  'data/vocabulary.json',
  'data/label-embeddings.json',
  'data/label-embeddings.bin'
];
const missing = [];
for (const path of paths) {
  try { await access(join(root, path)); }
  catch { missing.push(path); }
}
if (missing.length) {
  console.error('Ressources de modèles manquantes :');
  missing.forEach((p) => console.error(' - ' + p));
  process.exitCode = 1;
} else {
  const vocab = JSON.parse(await readFile(join(root, 'data/vocabulary.json'), 'utf8'));
  const metadata = JSON.parse(await readFile(join(root, 'data/label-embeddings.json'), 'utf8'));
  const bytes = (await stat(join(root, 'data/label-embeddings.bin'))).size;
  const result = validateEmbeddingMetadata(vocab, metadata, bytes);
  if (!result.valid) {
    console.error(result.reason);
    process.exitCode = 1;
  } else {
    console.log('Inventaire des modèles et taille des embeddings : OK.');
  }
}
