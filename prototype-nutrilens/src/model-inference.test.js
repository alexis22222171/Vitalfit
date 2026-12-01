import test from "node:test";
import assert from "node:assert/strict";
import { softmax, topIndices } from "./model-inference.js";

test("softmax produit une distribution normalisée",()=>{const p=softmax([1,2,3]);assert.equal(p.length,3);assert.ok(Math.abs([...p].reduce((a,b)=>a+b,0)-1)<1e-6);assert.ok(p[2]>p[1]&&p[1]>p[0]);});
test("softmax reste stable avec de grands logits",()=>{const p=softmax([10000,10001]);assert.ok([...p].every(Number.isFinite));assert.ok(Math.abs(p[0]+p[1]-1)<1e-6);});
test("softmax refuse les sorties vides ou non finies",()=>{assert.throws(()=>softmax([]));assert.throws(()=>softmax([1,NaN]));assert.throws(()=>softmax([Infinity]));});
test("topIndices retourne les meilleurs indices dans l'ordre",()=>{assert.deepEqual(topIndices([.1,.7,.2],2),[1,2]);});
