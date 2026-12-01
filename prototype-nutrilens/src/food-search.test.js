import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFoodSearch, searchLocalFoods } from "./food-search.js";

const foods=[
 {id:"oeuf",name:"Œuf dur"},
 {id:"poulet",name:"Poulet rôti"},
 {id:"riz",name:"Riz basmati"},
 {id:"fromage",name:"Fromage frais"},
 {id:"pomme",name:"Pomme"},
];

test("normalise les accents et la casse",()=>{
 assert.equal(normalizeFoodSearch("ÉPICE À TAJÍN"),"epice a tajin");
});
test("recherche tous les mots sans dépendre de leur ordre",()=>{
 assert.deepEqual(searchLocalFoods(foods,"rôti poulet").map(f=>f.id),["poulet"]);
});
test("retourne une liste vide si un mot ne correspond pas",()=>{
 assert.deepEqual(searchLocalFoods(foods,"poulet saumon"),[]);
});
test("une recherche vide retourne les premiers aliments",()=>{
 assert.deepEqual(searchLocalFoods(foods,"").map(f=>f.id),foods.map(f=>f.id));
});
test("respecte la limite de résultats",()=>{
 assert.equal(searchLocalFoods(foods,"",2).length,2);
});
