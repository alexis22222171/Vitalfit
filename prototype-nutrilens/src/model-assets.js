export const SWIN_MODEL_RUNTIME_PATH = "models/swin-food101/onnx/model_int8.onnx";
export const REQUIRED_MODEL_ASSETS = [
  "public/models/swin-food101/config.json",
  "public/" + SWIN_MODEL_RUNTIME_PATH,
  "public/data/vocabulary.json",
  "public/data/nutrition-db.json"
];
export function validateAssetInventory(presentPaths) {
 const present=new Set(presentPaths);
 return {ready:REQUIRED_MODEL_ASSETS.every(p=>present.has(p)),missing:REQUIRED_MODEL_ASSETS.filter(p=>!present.has(p))};
}
export function validateSwinConfig(config,expectedCount=101) {
 const labels=config?.id2label;
 if(!labels||typeof labels!=="object")return {valid:false,reason:"config.json ne contient pas id2label."};
 const keys=Object.keys(labels).sort((a,b)=>Number(a)-Number(b));
 if(keys.length!==expectedCount||keys.some((k,i)=>k!==String(i)))return {valid:false,reason:"Les index id2label sont incomplets."};
 if(keys.some(k=>typeof labels[k]!=="string"||!labels[k].trim()))return {valid:false,reason:"Une étiquette id2label est invalide."};
 return {valid:true,labels:keys.map(k=>labels[k]),reason:null};
}
export function validateVocabulary(vocabulary) {
 if(!Array.isArray(vocabulary)||!vocabulary.length)return {valid:false,reason:"Vocabulaire vide ou invalide."};
 const ids=new Set();
 for(const e of vocabulary){if(!e||typeof e.id!=="string"||!e.id.trim()||typeof e.name!=="string"||!e.name.trim()||typeof e.nonFood!=="boolean"||(e.f101!=null&&(!Number.isInteger(e.f101)||e.f101<0||e.f101>=101)))return {valid:false,reason:"Entrée de vocabulaire invalide."};if(ids.has(e.id))return {valid:false,reason:"Identifiant dupliqué : "+e.id};ids.add(e.id);}
 return {valid:true,reason:null,count:vocabulary.length};
}