import {mkdir,stat,rename,rm} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const root=join(dirname(fileURLToPath(import.meta.url)),"..");
const files=[
 ["public/models/swin-food101/config.json","https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX/resolve/main/config.json"],
 ["public/models/swin-food101/onnx/model_int8.onnx","https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX/resolve/main/onnx/model_int8.onnx"]
];
async function download(path,url){const dest=join(root,path),part=dest+".part";await mkdir(dirname(dest),{recursive:true});try{const s=await stat(dest);if(s.size){console.log("Déjà présent :",path);return;}}catch{}console.log("Téléchargement :",path);const r=await fetch(url,{redirect:"follow"});if(!r.ok||!r.body)throw new Error("Téléchargement impossible "+r.status+" : "+url);try{const {createWriteStream}=await import("node:fs"),{Readable}=await import("node:stream"),{pipeline}=await import("node:stream/promises");await pipeline(Readable.fromWeb(r.body),createWriteStream(part));const s=await stat(part);if(!s.size)throw new Error("Fichier vide : "+path);await rename(part,dest);console.log("OK",path,(s.size/1048576).toFixed(1)+" Mo");}catch(e){await rm(part,{force:true});throw e;}}
for(const f of files)await download(...f);
console.log("Modèle Food-101 téléchargé (Apache-2.0, vérifier les avis de licence des autres données avant publication).");