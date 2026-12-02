import { SWIN_MODEL_RUNTIME_PATH, validateSwinConfig, validateVocabulary } from "./model-assets.js";
import { validateNutritionDatabase, validateNutritionCoverage } from "./nutrition-db.js";
async function fetchJson(url){const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw new Error("Ressource locale introuvable : "+url);return r.json();}
async function fetchBinary(url){const r=await fetch(url,{cache:"no-store"});if(!r.ok)throw new Error("Ressource locale introuvable : "+url);return r.arrayBuffer();}
export async function loadNutriLensModels(ort,baseUrl){
 const root=new URL(baseUrl,new URL("../",self.location.href)),local=p=>new URL(p,root).href;
 const [config,vocabulary,nutritionDb,modelBytes]=await Promise.all([
  fetchJson(local("models/swin-food101/config.json")),fetchJson(local("data/vocabulary.json")),
  fetchJson(local("data/nutrition-db.json")),fetchBinary(local(SWIN_MODEL_RUNTIME_PATH))
 ]);
 const sc=validateSwinConfig(config),vc=validateVocabulary(vocabulary),nc=validateNutritionDatabase(nutritionDb);
 if(!sc.valid)throw new Error("Configuration Swin invalide : "+sc.reason);
 if(!vc.valid)throw new Error("Vocabulaire invalide : "+vc.reason);
 if(!nc.valid)throw new Error("Base nutritionnelle invalide : "+nc.reason);
 const coverage=validateNutritionCoverage(vocabulary,nutritionDb);
 if(!coverage.valid)throw new Error("Couverture nutritionnelle invalide : "+coverage.reason);
 const session=await ort.InferenceSession.create(modelBytes,{executionProviders:["wasm"]});
 return {swinSession:session,labels:sc.labels,vocabulary,nutritionDb,nutritionCoverage:coverage};
}