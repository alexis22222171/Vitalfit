import test from "node:test";
import assert from "node:assert/strict";
import { normalizeFoodSearch, searchLocalFoods } from "./food-search.js";

const foods = [
 { id: "oeuf", name: "Œuf dur" },
 { id: "poulet", name: "Poulet rôti" },
 { id: "riz", name: "Riz basmati" },
 { id: "fromage", name: "Fromage frais" },
 { id: "pomme", name: "Pomme" },
 { id: "boeuf", name: "Bœuf bourguignon" },
 { id: "coeur", name: "Cœur de palmier" }
];

test("normalise les accents et la casse", () => {
 assert.equal(normalizeFoodSearch("ÉPICE À TAJÍN"), "epice a tajin");
});

test("normalise les ligatures françaises œ et æ", () => {
 assert.equal(normalizeFoodSearch("ŒUF ÆTHER"), "oeuf aether");
});

test("recherche les mots sans dépendre de leur ordre ni des accents", () => {
 assert.deepEqual(searchLocalFoods(foods, "roti poulet").map(f => f.id), ["poulet"]);
});

test("trouve les mots avec ligatures quand la recherche utilise leur forme développée", () => {
 assert.deepEqual(searchLocalFoods(foods, "oeuf").map(f => f.id), ["oeuf"]);
 assert.deepEqual(searchLocalFoods(foods, "boeuf").map(f => f.id), ["boeuf"]);
 assert.deepEqual(searchLocalFoods(foods, "oeuf").map(f => f.id), ["oeuf"]);
 assert.deepEqual(searchLocalFoods(foods, "coeur").map(f => f.id), ["coeur"]);
});

test("retourne une liste vide si un mot ne correspond pas", () => {
 assert.deepEqual(searchLocalFoods(foods, "poulet saumon"), []);
});

test("une recherche vide retourne les premiers aliments", () => {
 assert.deepEqual(searchLocalFoods(foods, "").map(f => f.id), foods.map(f => f.id));
});

test("respecte la limite de résultats", () => {
 assert.equal(searchLocalFoods(foods, "", 2).length, 2);
});
