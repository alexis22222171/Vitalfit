import test from "node:test";
import assert from "node:assert/strict";
import { frenchFoodName, frenchFoodAliases } from "./food-fr.js";
import { searchLocalFoods } from "./food-search.js";

test("French food labels translate common catalogue entries",()=>{
 assert.equal(frenchFoodName("Chicken breast"),"Blanc de poulet");
 assert.equal(frenchFoodName("French fries"),"frites");
 assert.equal(frenchFoodName("Banana"),"Banane");
});

test("French labels and synonyms are searchable without accents",()=>{
 const foods=[{id:"chicken",name:"Blanc de poulet",aliases:frenchFoodAliases("Chicken breast")}];
 assert.equal(searchLocalFoods(foods,"escalope").length,1);
 assert.equal(searchLocalFoods(foods,"poulet").length,1);
});

test("search includes English source aliases but displays French names",()=>{
 const foods=[{id:"rice",name:frenchFoodName("Plain rice"),aliases:frenchFoodAliases("Plain rice")}];
 assert.equal(foods[0].name,"Riz nature");
 assert.equal(searchLocalFoods(foods,"plain").length,1);
});
