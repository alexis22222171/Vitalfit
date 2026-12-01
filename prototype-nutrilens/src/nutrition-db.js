/** Chargement et validation de la base nutritionnelle locale FNDDS. */
export function validateNutritionDatabase(db){
 if(!db||typeof db.foods!=="object"||!db.foods||typeof db.nutrients!=="object"||!db.nutrients)return {valid:false,reason:"Base nutritionnelle absente ou invalide."};
 const required=["kcal","protein","carbs","fat","fiber"];
 const missing=required.filter(k=>!db.nutrients[k]);
 if(missing.length)return {valid:false,reason:"Nutriments essentiels absents : "+missing.join(", ")};
 for(const [id,food] of Object.entries(db.foods)){
  if(!id||!food||typeof food.name!=="string"||!food.per100g||required.some(k=>!Number.isFinite(food.per100g[k])||food.per100g[k]<0))return {valid:false,reason:"Fiche nutritionnelle invalide : "+id};
 }
 return {valid:true,reason:null};
}
export function nutrientsForDetectedFood(vocabEntry,db){
 if(!vocabEntry||!db?.foods)return null;
 const food=db.foods[vocabEntry.id];
 if(!food)return null;
 const p=food.per100g;
 return {id:vocabEntry.id,name:food.name,per100g:{kcal:p.kcal,protein:p.protein,carbs:p.carbs,fat:p.fat,fiber:p.fiber},grams:food.prior?.serve||100};
}
