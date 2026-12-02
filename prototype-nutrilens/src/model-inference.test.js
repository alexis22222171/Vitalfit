import test from "node:test";
import assert from "node:assert/strict";
import {softmax,topIndices,createFoodInference} from "./model-inference.js";
test("softmax normalise les scores",()=>{const p=softmax([1,2,3]);assert.ok(Math.abs([...p].reduce((a,b)=>a+b,0)-1)<1e-6);assert.ok(p[2]>p[1]);});
test("softmax stable et refuse les sorties invalides",()=>{assert.ok([...softmax([10000,10001])].every(Number.isFinite));assert.throws(()=>softmax([]));assert.throws(()=>softmax([NaN]));});
test("topIndices classe les scores",()=>assert.deepEqual(topIndices([.1,.7,.2],2),[1,2]));
test("Swin renvoie un seul plat prioritaire",async()=>{const models={swinSession:{inputNames:["pixels"],outputNames:["logits"],run:async()=>({logits:{data:Float32Array.from([4,0,1])}})},labels:["pizza","sushi","salad"],vocabulary:[{id:"pizza",name:"Pizza",f101:0,nonFood:false},{id:"sushi",name:"Sushi",f101:1,nonFood:false},{id:"salad",name:"Salade",f101:2,nonFood:false}]};const ort={Tensor:class{constructor(type,data,dims){this.data=data;this.dims=dims;}}};const recognize=createFoodInference(ort,models);const result=await recognize({width:224,height:224,data:new Uint8ClampedArray(224*224*4)});assert.equal(result.foods[0].id,"pizza");assert.equal(result.isFood,true);assert.ok(result.foods[0].confidence>.9);});
test("refuse un modèle manquant",()=>assert.throws(()=>createFoodInference({},{})));