import { mkdir, stat, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  ["tools/vocabulary.mjs", "https://raw.githubusercontent.com/thejusdutt/nutrilens/main/tools/vocabulary.mjs"],
  ["tools/nutrient-map.mjs", "https://raw.githubusercontent.com/thejusdutt/nutrilens/main/tools/nutrient-map.mjs"],
  ["tools/data/fndds.zip", "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip"],
  ["tools/data/mobileclip-s2/onnx/text_model_int8.onnx", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/onnx/text_model_int8.onnx"],
  ["tools/data/mobileclip-s2/tokenizer.json", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/tokenizer.json"],
  ["tools/data/mobileclip-s2/tokenizer_config.json", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/tokenizer_config.json"],
  ["tools/data/mobileclip-s2/config.json", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/config.json"],
  ["tools/data/mobileclip-s2/preprocessor_config.json", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/preprocessor_config.json"]
];

async function download(path, url) {
  const destination = join(root, path);
  const partial = destination + ".part";
  await mkdir(dirname(destination), { recursive: true });
  try {
    const existing = await stat(destination);
    if (existing.isFile() && existing.size > 0) {
      console.log("Déjà présent :", path);
      return;
    }
  } catch {}
  console.log("Téléchargement :", path);
  const response = await fetch(url, { redirect: "follow" });
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status} : ${url}`);
  try {
    await pipeline(Readable.fromWeb(response.body), createWriteStream(partial));
    const info = await stat(partial);
    if (!info.size) throw new Error("Fichier vide : " + path);
    await rename(partial, destination);
    console.log("OK :", path, `(${(info.size / 1024 / 1024).toFixed(1)} Mo)`);
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }
}
for (const [path, url] of files) await download(path, url);
console.log("Sources de préparation téléchargées. Décompresser FNDDS et générer ensuite la base et les embeddings.");
