import { mkdir, stat, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  ["public/models/swin-food101/config.json", "https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX/resolve/main/config.json"],
  ["public/models/swin-food101/onnx/model_int8.onnx", "https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX/resolve/main/onnx/model_int8.onnx"],
  ["public/models/mobileclip-s2/onnx/vision_model_int8.onnx", "https://huggingface.co/Xenova/mobileclip_s2/resolve/main/onnx/vision_model_int8.onnx"]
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
  if (!response.ok || !response.body) {
    throw new Error(`Téléchargement impossible (${response.status}) : ${url}`);
  }
  try {
    const file = await import("node:fs").then(({ createWriteStream }) => createWriteStream(partial));
    const { Readable } = await import("node:stream");
    const { pipeline } = await import("node:stream/promises");
    await pipeline(Readable.fromWeb(response.body), file);
    const info = await stat(partial);
    if (!info.size) throw new Error("Fichier téléchargé vide : " + path);
    await rename(partial, destination);
    console.log("OK :", path, `(${(info.size / 1024 / 1024).toFixed(1)} Mo)`);
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }
}

for (const [path, url] of files) await download(path, url);
console.log("Modèles de reconnaissance téléchargés. Les embeddings et la base nutritionnelle restent à préparer.");
