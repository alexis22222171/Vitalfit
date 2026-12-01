/**
 * Génère localement les embeddings MobileCLIP-S2 pour le vocabulaire.
 * Le modèle texte et le tokenizer restent dans tools/data et ne sont pas publiés.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import * as ort from "onnxruntime-node";
import { AutoTokenizer } from "@huggingface/transformers";
import { VOCABULARY, promptsFor } from "../tools/vocabulary.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const textDir = join(root, "tools/data/mobileclip-s2");
const dataDir = join(root, "public/data");
mkdirSync(dataDir, { recursive: true });

const vocabJson = JSON.parse(readFileSync(join(dataDir, "vocabulary.json"), "utf8"));
const byId = new Map(VOCABULARY.map((entry) => [entry.id, entry]));
if (!Array.isArray(vocabJson) || vocabJson.length === 0) throw new Error("Vocabulaire généré absent ou vide.");

const tokenizer = await AutoTokenizer.from_pretrained(textDir, { local_files_only: true });
const session = await ort.InferenceSession.create(join(textDir, "onnx/text_model.onnx"));

async function embedPrompts(prompts) {
  const enc = tokenizer(prompts, { padding: "max_length", truncation: true, max_length: 77 });
  const ids = enc.input_ids;
  const input = new ort.Tensor("int64", BigInt64Array.from(ids.data), ids.dims);
  const output = await session.run({ input_ids: input });
  const tensor = output.text_embeds;
  if (!tensor?.dims || tensor.dims.length !== 2 || !tensor.data) throw new Error("Sortie text_embeds MobileCLIP invalide.");
  const [count, dim] = tensor.dims;
  const rows = [];
  for (let i = 0; i < count; i++) {
    const row = Float32Array.from(tensor.data.subarray(i * dim, (i + 1) * dim));
    let norm = 0;
    for (const value of row) norm += value * value;
    norm = Math.sqrt(norm);
    if (!Number.isFinite(norm) || norm === 0) throw new Error("Embedding textuel nul ou non fini.");
    for (let j = 0; j < dim; j++) row[j] /= norm;
    rows.push(row);
  }
  return rows;
}

let dim = 0;
const rows = [];
for (const item of vocabJson) {
  const entry = byId.get(item.id);
  if (!entry) throw new Error("Identifiant inconnu dans vocabulary.json : " + item.id);
  const embeddings = await embedPrompts(promptsFor(entry));
  if (!embeddings.length) throw new Error("Aucun prompt pour " + item.id);
  dim = embeddings[0].length;
  if (embeddings.some((row) => row.length !== dim)) throw new Error("Dimensions d'embeddings incohérentes.");
  const avg = new Float32Array(dim);
  for (const row of embeddings) for (let j = 0; j < dim; j++) avg[j] += row[j];
  let norm = 0;
  for (const value of avg) norm += value * value;
  norm = Math.sqrt(norm);
  if (!Number.isFinite(norm) || norm === 0) throw new Error("Moyenne d'embeddings invalide pour " + item.id);
  for (let j = 0; j < dim; j++) avg[j] /= norm;
  rows.push(avg);
  process.stdout.write("\r" + rows.length + "/" + vocabJson.length + " " + item.id.padEnd(30));
}
console.log();

const matrix = new Float32Array(rows.length * dim);
rows.forEach((row, index) => matrix.set(row, index * dim));
const buffer = Buffer.from(matrix.buffer, matrix.byteOffset, matrix.byteLength);
writeFileSync(join(dataDir, "label-embeddings.bin"), buffer);
writeFileSync(join(dataDir, "label-embeddings.json"), JSON.stringify({
  dim,
  count: rows.length,
  logitScale: 100,
  model: "Xenova/mobileclip_s2 text tower, prompt-ensembled",
  sha256: createHash("sha256").update(buffer).digest("hex")
}));
console.log(`Embeddings créés : ${rows.length} × ${dim} (${(buffer.length / 1024).toFixed(0)} Ko).`);
await session.release();
