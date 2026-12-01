import test from "node:test";import assert from "node:assert/strict";
import {quadrantWindows,edgeWindows,findAutomaticCompanions} from "./companions.js";
test("quadrants cover four corners with half-size windows",()=>{const q=quadrantWindows(100,80);assert.equal(q.length,4);assert.deepEqual(q[0],{x:0,y:0,w:50,h:40});});
test("edge scan excludes centre tile",()=>{const e=edgeWindows( ninety=90,90);assert.equal(e.length,8);assert.ok(!e.some(x=>x.x===30&&x.y===30));});
test("no companion scan when main dish has no configured sides",async()=>{const result=await findAutomaticCompanions({image:{width:10,height:10,data:new Uint8ClampedArray(400)},mainId:"unknown",classify:async()=>({top:[]}),foodById:()=>null});assert.deepEqual(result,[]);});
