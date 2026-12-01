import test from "node:test";
import assert from "node:assert/strict";
import { validateNutritionDatabase, nutrientsForDetectedFood } from "./nutrition-db.js";

const db={nutrients:{kcal:{},protein:{},carbs:{},fat:{},fiber:{}},foods:{
 "grilled-salmon":{name:"Grilled salmon",per100g:{kcal:206,protein:22,carbs:0,fat:12,fiber:0},prior:{serve:170}}
}};
test("accepts a complete local nutrition database",()=>assert.equal(validateNutritionDatabase(db).valid,true));
test("rejects a food with missing core nutrients",()=>{const bad=structuredClone(db);delete bad.foods["grilled-salmon"].per100g.fiber;assert.equal(validateNutritionDatabase(bad).valid,false);});
test("maps detected vocabulary id to FNDDS values and serving prior",()=>{const result=nutrientsForDetectedFood({id:"grilled-salmon"},db);assert.equal(result.grams,170);assert.equal(result.per100g.kcal,206);assert.equal(result.per100g.protein,22);});
test("returns null when no local food mapping exists",()=>assert.equal(nutrientsForDetectedFood({id:"unknown"},db),null));

test("keeps usable foods when another FNDDS row is incomplete",()=>{const mixed=structuredClone(db);mixed.foods.incomplete={name:"Incomplete",per100g:{kcal:10,protein:1,carbs:1,fat:1}};const check=validateNutritionDatabase(mixed);assert.equal(check.valid,true);assert.deepEqual(check.invalidFoods,["incomplete"]);});
