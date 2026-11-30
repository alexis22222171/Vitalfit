/**
 * Format commun entre l'interface et le worker IA.
 * NutriLens doit fournir label, score optionnel, grammes estimés et nutriments.
 */
export const REQUIRED_NUTRIENTS=["kcal","protein","carbs","fat","fiber"];
export function validateFoodResult(food){
 if(!food||typeof food.label!=="string"||!food.label.trim())return false;
 if(!Number.isFinite(food.grams)||food.grams<0||food.grams>2000)return false;
 if(food.confidence!=null&&(!Number.isFinite(food.confidence)||food.confidence<0||food.confidence>1))return false;
 return REQUIRED_NUTRIENTS.every(k=>Number.isFinite(food[k])&&food[k]>=0);
}
export function normalizeFoodResult(food){
 if(!validateFoodResult(food))return null;
 return {label:food.label.trim(),grams:Math.round(food.grams),confidence:food.confidence??null,kcal:food.kcal,protein:food.protein,carbs:food.carbs,fat:food.fat,fiber:food.fiber,source:food.source??"local-model"};
}
