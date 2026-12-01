import test from "node:test";
import assert from "node:assert/strict";
import { isReliableFoodPrediction } from "./prediction-filter.js";

test("accepts a confident food prediction",()=>assert.equal(isReliableFoodPrediction({isFood:true,uncertain:false,foods:[{id:"rice",confidence:.91}]}),true));
test("rejects non-food and uncertain predictions",()=>{
 assert.equal(isReliableFoodPrediction({isFood:false,uncertain:false,foods:[{id:"rice",confidence:.9}]}),false);
 assert.equal(isReliableFoodPrediction({isFood:true,uncertain:true,foods:[{id:"rice",confidence:.9}]}),false);
});
test("rejects missing or malformed candidates",()=>{
 assert.equal(isReliableFoodPrediction({isFood:true,uncertain:false,foods:[]}),false);
 assert.equal(isReliableFoodPrediction({isFood:true,uncertain:false,foods:[{confidence:.9}]}),false);
 assert.equal(isReliableFoodPrediction(null),false);
});

test("rejects confidence below the inference threshold or outside probability bounds",()=>{
 assert.equal(isReliableFoodPrediction({isFood:true,uncertain:false,foods:[{id:"rice",confidence:.09}]}),false);
 assert.equal(isReliableFoodPrediction({isFood:true,uncertain:false,foods:[{id:"rice",confidence:1.01}]}),false);
});
