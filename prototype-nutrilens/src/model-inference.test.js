import test from "node:test";
import assert from "node:assert/strict";
import { softmax, topIndices, createFoodInference } from "./model-inference.js";

test("softmax produit une distribution normalisée",()=>{const p=softmax([1,2,3]);assert.equal(p.length,3);assert.ok(Math.abs([...p].reduce((a,b)=>a+b,0)-1)<1e-6);assert.ok(p[2]>p[1]&&p[1]>p[0]);});
test("softmax reste stable avec de grands logits",()=>{const p=softmax([10000,10001]);assert.ok([...p].every(Number.isFinite));assert.ok(Math.abs(p[0]+p[1]-1)<1e-6);});
test("softmax refuse les sorties vides ou non finies",()=>{assert.throws(()=>softmax([]));assert.throws(()=>softmax([1,NaN]));assert.throws(()=>softmax([Infinity]));});
test("topIndices retourne les meilleurs indices dans l'ordre",()=>{assert.deepEqual(topIndices([.1,.7,.2],2),[1,2]);});

function mockModels(clipVector) {
 const vocabulary=[
  {id:"rice",name:"Riz",f101:0,nonFood:false},
  {id:"bread",name:"Pain",f101:1,nonFood:false},
  {id:"not-food",name:"Objet non alimentaire",f101:null,nonFood:true}
 ];
 const matrix=new Float32Array([1,0, 0,1, -1,0]);
 return {
  swinSession:{inputNames:["pixel_values"],outputNames:["logits"],run:async()=>({logits:{data:Float32Array.from([4,0])}})},
  clipSession:{inputNames:["pixel_values"],outputNames:["image_embeds"],run:async()=>({image_embeds:{data:Float32Array.from(clipVector)}})},
  labels:["rice","bread"],vocabulary,
  embeddingMeta:{dim:2,count:3,logitScale:100},
  embeddingBytes:matrix.buffer
 };
}
const fakeOrt={Tensor:class {constructor(type,data,dims){this.type=type;this.data=data;this.dims=dims;}}};
const image={width:224,height:224,data:new Uint8ClampedArray(224*224*4)};

test("fusionne Swin et MobileCLIP et renvoie un aliment classé",async()=>{
 const recognize=createFoodInference(fakeOrt,mockModels([1,0]));
 const result=await recognize(image);
 assert.equal(result.isFood,true);
 assert.equal(result.foods[0].id,"rice");
 assert.ok(result.foods[0].confidence>.99);
 assert.equal(result.foods[0].grams,100);
});
test("rejette une image dominée par les classes non alimentaires",async()=>{
 const recognize=createFoodInference(fakeOrt,mockModels([-1,0]));
 const result=await recognize(image);
 assert.equal(result.isFood,false);
 assert.ok(result.nonFoodMass>.99);
});
test("refuse des embeddings dont la taille ne correspond pas au vocabulaire",()=>{
 const models=mockModels([1,0]);
 models.embeddingBytes=new Float32Array([1,0]).buffer;
 assert.throws(()=>createFoodInference(fakeOrt,models),/Taille des embeddings invalide/);
});
