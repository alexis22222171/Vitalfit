/** Validation tolérante : une fiche FNDDS incomplète ne bloque pas toute la base. */
const REQUIRED=["kcal","protein","carbs","fat","fiber"];
export function validateNutritionDatabase(db){
 if(!db||typeof db.foods!=="object"||!db.foods||typeof db.nutrients!=="object"||!db.nutrients)return {valid:false,reason:"Base nutritionnelle absente ou invalide.",usableFoods:0,invalidFoods:[]};
 const missing=REQUIRED.filter(k=>!db.nutrients[k]);
 if(missing.length)return {valid:false,reason:"Métadonnées nutritionnelles absentes : "+missing.join(", "),usableFoods:0,invalidFoods:[]};
 const invalidFoods=[];
 for(const [id,food] of Object.entries(db.foods)){
  if(!id||!food||typeof food.name!=="string"||!food.per100g||REQUIRED.some(k=>!Number.isFinite(food.per100g[k])||food.per100g[k]<0))invalidFoods.push(id);
 }
 const usableFoods=Object.keys(db.foods).length-invalidFoods.length;
 return {valid:usableFoods>0,reason:usableFoods?null:"Aucune fiche ne contient les cinq nutriments requis.",usableFoods,invalidFoods};
}
export function nutrientsForDetectedFood(vocabEntry,db){
 if(!vocabEntry||!db?.foods)return null;
 const food=db.foods[vocabEntry.id];
 if(!food)return null;
 const p=food.per100g;
 if(REQUIRED.some(k=>!Number.isFinite(p?.[k])||p[k]<0))return null;
 const serving = food.prior?.serve;
 const grams = Number.isFinite(serving) && serving > 0 && serving <= 2000 ? serving : 100;
 return {id:vocabEntry.id,name:food.name,per100g:{kcal:p.kcal,protein:p.protein,carbs:p.carbs,fat:p.fat,fiber:p.fiber},grams};
}

/** Vérifie l'alignement entre les aliments détectables et les fiches nutritionnelles. */
export function validateNutritionCoverage(vocabulary, db) {
 if (!Array.isArray(vocabulary) || !db?.foods || typeof db.foods !== "object") {
  return { valid: false, matched: 0, missing: [], reason: "Vocabulaire ou base nutritionnelle indisponible." };
 }
 const detectable = vocabulary.filter((entry) => entry && !entry.nonFood);
 const missing = detectable.filter((entry) => !nutrientsForDetectedFood(entry, db)).map((entry) => entry.id);
 const matched = detectable.length - missing.length;
 return { valid: matched > 0, matched, missing, reason: matched ? null : "Aucun aliment détectable ne possède de fiche nutritionnelle complète." };
}
