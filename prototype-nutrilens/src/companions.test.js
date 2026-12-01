import test from "node:test";
import assert from "node:assert/strict";
import {quadrantWindows,edgeWindows,findAutomaticCompanions} from "./companions.js";
test("quadrants cover four corners with half-size windows",()=>{const q=quadrantWindows(100,80);assert.equal(q.length,4);assert.deepEqual(q[0],{x:0,y:0,w:50,h:40});});
test("edge scan excludes centre tile",()=>{const e=edgeWindows(90,90);assert.equal(e.length,8);assert.ok(!e.some(x=>x.x===30&&x.y===30));});
test("no companion scan when main dish has no configured sides",async()=>{const result=await findAutomaticCompanions({image:{width:10,height:10,data:new Uint8ClampedArray(400)},mainId:"unknown",classify:async()=>({top:[]}),foodById:()=>null});assert.deepEqual(result,[]);});
test("keeps a plausible side found in a quadrant",async()=>{let calls=0;const image={width:6,height:6,data:new Uint8ClampedArray(6*6*4)};const result=await findAutomaticCompanions({image,mainId:"hamburger",classify:async()=>{calls++;return {top:[{id:"french-fries",prob:.31}]};},foodById:id=>({id,grams:130})});assert.equal(result.length,1);assert.equal(result[0].id,"french-fries");assert.equal(result[0].grams,130);assert.equal(calls,12);});

test("stops companion scanning immediately when the request is cancelled",async()=>{let calls=0;let cancelled=false;const image={width:6,height:6,data:new Uint8ClampedArray(6*6*4)};const result=await findAutomaticCompanions({image,mainId:"hamburger",classify:async()=>{calls++;cancelled=true;return {top:[{id:"french-fries",prob:.9}]};},foodById:id=>({id,grams:100}),shouldCancel:()=>cancelled});assert.deepEqual(result,[]);assert.equal(calls,1);});

test("does not invent side dishes when every crop is classified as non-food",async()=>{let calls=0;const image={width:6,height:6,data:new Uint8ClampedArray(6*6*4)};const result=await findAutomaticCompanions({image,mainId:"hamburger",classify:async()=>{calls++;return {top:[]};},foodById:id=>({id,grams:100})});assert.deepEqual(result,[]);assert.equal(calls,12);});
