import test from "node:test";import assert from "node:assert/strict";
import {prepareSwin,prepareMobileClip,resizeShortestSide,centerCrop} from "./image-preprocess.js";
const image={width:4,height:2,data:new Uint8ClampedArray(Array.from({length:8},(_,i)=>[i*20,i*10,255-i*10,255]).flat())};
test("Swin returns normalized NCHW tensor at 224",()=>{const t=prepareSwin(image);assert.deepEqual(t.dims,[1,3,224,224]);assert.equal(t.data.length,3*224*224);});
test("MobileCLIP shortest side and center crop produce 256 square",()=>{const resized=resizeShortestSide(image,4);assert.equal(resized.width,8);assert.equal(resized.height,4);const square=centerCrop(resized,4,4);assert.equal(square.width,4);assert.equal(square.height,4);const t=prepareMobileClip(image);assert.deepEqual(t.dims,[1,3,256,256]);});
