import {mkdir,stat,rename,rm} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createWriteStream} from "node:fs";
import {Readable} from "node:stream";
import {pipeline} from "node:stream/promises";
const root=join(dirname(fileURLToPath(import.meta.url)),"..");
const files=[
 ["tools/vocabulary.mjs","https://raw.githubusercontent.com/thejusdutt/nutrilens/main/tools/vocabulary.mjs"],
 ["tools/nutrient-map.mjs","https://raw.githubusercontent.com/thejusdutt/nutrilens/main/tools/nutrient-map.mjs"],
 ["tools/data/fndds.zip","https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip"]
];
async function download(path,url){const dest=join(root,path),part=dest+".part";await mkdir(dirname(dest),{recursive:true});try{const s=await stat(dest);if(s.size){console.log("Déjà présent :",path);return;}}catch{}console.log("Téléchargement :",path);const r=await fetch(url,{redirect:"follow"});if(!r.ok||!r.body)throw new Error("HTTP "+r.status+" : "+url);try{await pipeline(Readable.fromWeb(r.body),createWriteStream(part));const s=await stat(part);if(!s.size)throw new Error("Fichier vide : "+path);await rename(part,dest);console.log("OK",path,(s.size/1048576).toFixed(1)+" Mo");}catch(e){await rm(part,{force:true});throw e;}}
for(const f of files)await download(...f);
console.log("Sources USDA et vocabulaire récupérés. Décompresser FNDDS puis lancer data:build.");