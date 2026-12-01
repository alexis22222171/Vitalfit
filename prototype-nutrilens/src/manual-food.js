import { scaleNutrients } from "./nutrition.js";

export function createManualFoodEntry(foods, match, gramsInput) {
 if (!match || typeof match.id !== "string" || !match.id.trim()) {
  return { ok:false, reason:"invalid-food" };
 }
 if ((foods || []).some(food => food?.id === match.id)) {
  return { ok:false, reason:"duplicate" };
 }
 const grams = Number(gramsInput);
 if (!Number.isFinite(grams) || grams < 1 || grams > 2000) {
  return { ok:false, reason:"invalid-grams" };
 }
 if (!scaleNutrients(match.per100g, grams)) {
  return { ok:false, reason:"invalid-nutrients" };
 }
 const p = match.per100g;
 return {
  ok:true,
  food:{
   id:match.id,name:match.name,grams,
   kcal:p.kcal,protein:p.protein,carbs:p.carbs,fat:p.fat,fiber:p.fiber,
   confidence:null,uncertain:false
  }
 };
}
