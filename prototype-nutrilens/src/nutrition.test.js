import test from "node:test";import assert from "node:assert/strict";
import {scaleNutrients,sumNutrients} from "./nutrition.js";
const per={kcal:100,protein:10,carbs:20,fat:4,fiber:5};
test("scale nutrients proportionally for 50g",()=>{const r=scaleNutrients(per,50);assert.equal(r.kcal,50);assert.equal(r.protein,5);assert.equal(r.fiber,2.5);});
test("reject invalid weight and incomplete nutrient values",()=>{assert.equal(scaleNutrients(per,-1),null);assert.equal(scaleNutrients(per,2001),null);assert.equal(scaleNutrients({...per,fat:NaN},100),null);});
test("sum several portions",()=>{const r=sumNutrients([{...per,grams:50},{...per,grams:100}]);assert.equal(r.kcal,150);assert.equal(r.carbs,30);});
test("ignore invalid items in sum",()=>{const r=sumNutrients([{...per,grams:50},{...per,grams:-5}]);assert.equal(r.kcal,50);});
