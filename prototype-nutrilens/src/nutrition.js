export const NUTRIENT_KEYS=["kcal","protein","carbs","fat","fiber"];
export function scaleNutrients(per100g, grams){
 if(!per100g||!Number.isFinite(grams)||grams<0||grams>2000)return null;
 if(!NUTRIENT_KEYS.every(k=>Number.isFinite(per100g[k])&&per100g[k]>=0))return null;
 const factor=grams/100;
 return Object.fromEntries(NUTRIENT_KEYS.map(k=>[k,per100g[k]*factor]));
}
export function sumNutrients(items){
 const total=Object.fromEntries(NUTRIENT_KEYS.map(k=>[k,0]));
 for(const item of items||[]){
  const scaled=scaleNutrients(item, item.grams);
  if(!scaled)continue;
  for(const k of NUTRIENT_KEYS)total[k]+=scaled[k];
 }
 return total;
}
