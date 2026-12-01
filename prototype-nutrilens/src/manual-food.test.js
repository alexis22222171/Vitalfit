import test from "node:test";
import assert from "node:assert/strict";
import { createManualFoodEntry } from "./manual-food.js";
import { sumNutrients } from "./nutrition.js";

const food={id:"brie-01",name:"Brie",grams:30,per100g:{kcal:334,protein:20.8,carbs:0.5,fat:27.7,fiber:0}};

test("creates a manual food with the selected gram amount",()=>{
 const result=createManualFoodEntry([],food,70);
 assert.equal(result.ok,true);
 assert.equal(result.food.id,"brie-01");
 assert.equal(result.food.grams,70);
 assert.equal(result.food.kcal,334);
 assert.equal(result.food.confidence,null);
});

test("rejects an already present food id",()=>{
 const result=createManualFoodEntry([{id:"brie-01"}],food,70);
 assert.deepEqual(result,{ok:false,reason:"duplicate"});
});

test("rejects non-numeric, zero, negative and excessive grams",()=>{
 for(const grams of ["abc",0,-1,2001,NaN]) {
  assert.equal(createManualFoodEntry([],food,grams).reason,"invalid-grams");
 }
});

test("rejects missing food identity and invalid nutrient data",()=>{
 assert.equal(createManualFoodEntry([],{...food,id:""},70).reason,"invalid-food");
 assert.equal(createManualFoodEntry([],{...food,per100g:{...food.per100g,fat:-1}},70).reason,"invalid-nutrients");
});

test("manual entry contributes nutrients scaled to its gram amount",()=>{
 const result=createManualFoodEntry([],food,50);
 assert.equal(result.ok,true);
 const totals=sumNutrients([result.food]);
 assert.equal(totals.kcal,167);
 assert.equal(totals.protein,10.4);
 assert.equal(totals.fat,13.85);
});
