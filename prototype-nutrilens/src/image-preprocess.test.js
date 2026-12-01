import test from "node:test";
import assert from "node:assert/strict";
import {
  prepareSwin, prepareMobileClip, resizeShortestSide, centerCrop,
  resizeBilinear, resizeBicubic, crop, toTensor
} from "./image-preprocess.js";

const image = {
  width: 4,
  height: 2,
  data: new Uint8ClampedArray(
    Array.from({ length: 8 }, (_, i) => [i * 20, i * 10, 255 - i * 10, 255]).flat()
  )
};
const constantImage = (width, height, rgba = [128, 64, 255, 255]) => ({
  width, height,
  data: new Uint8ClampedArray(Array.from({ length: width * height }, () => rgba).flat())
});

test("Swin returns normalized NCHW tensor at 224", () => {
  const tensor = prepareSwin(image);
  assert.deepEqual(tensor.dims, [1, 3, 224, 224]);
  assert.equal(tensor.data.length, 3 * 224 * 224);
});

test("MobileCLIP resizes the shortest side then center-crops to 256 square", () => {
  const resized = resizeShortestSide(image, 4);
  assert.equal(resized.width, 8);
  assert.equal(resized.height, 4);
  const square = centerCrop(resized, 4, 4);
  assert.equal(square.width, 4);
  assert.equal(square.height, 4);
  const tensor = prepareMobileClip(image);
  assert.deepEqual(tensor.dims, [1, 3, 256, 256]);
});

test("shortest-side resize preserves aspect ratio for portrait and landscape images", () => {
  const landscape = resizeShortestSide(constantImage(8, 4), 16);
  assert.deepEqual([landscape.width, landscape.height], [32, 16]);
  const portrait = resizeShortestSide(constantImage(4, 8), 16);
  assert.deepEqual([portrait.width, portrait.height], [16, 32]);
});

test("bilinear and bicubic resizing preserve a constant RGB image", () => {
  const source = constantImage(3, 2);
  for (const resized of [resizeBilinear(source, 7, 5), resizeBicubic(source, 7, 5)]) {
    assert.deepEqual([resized.width, resized.height], [7, 5]);
    for (let i = 0; i < resized.data.length; i += 4) {
      assert.deepEqual([...resized.data.subarray(i, i + 4)], [128, 64, 255, 255]);
    }
  }
});

test("crop extracts the requested rectangle without mixing adjacent rows", () => {
  const source = {
    width: 3, height: 2,
    data: new Uint8ClampedArray([
      1, 0, 0, 255, 2, 0, 0, 255, 3, 0, 0, 255,
      4, 0, 0, 255, 5, 0, 0, 255, 6, 0, 0, 255
    ])
  };
  const result = crop(source, 1, 0, 2, 2);
  assert.deepEqual([result.width, result.height], [2, 2]);
  assert.deepEqual([...result.data.filter((_, i) => i % 4 === 0)], [2, 3, 5, 6]);
});

test("NCHW tensor stores RGB planes and applies the requested normalization", () => {
  const tensor = toTensor(constantImage(2, 1), {
    mean: [0.5, 0.25, 1], std: [0.5, 0.5, 0.25]
  });
  assert.deepEqual(tensor.dims, [1, 3, 1, 2]);
  const expected = [
    (128 / 255 - 0.5) / 0.5,
    (128 / 255 - 0.5) / 0.5,
    (64 / 255 - 0.25) / 0.5,
    (64 / 255 - 0.25) / 0.5,
    0,
    0
  ];
  tensor.data.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 1e-6));
});

test("MobileCLIP uses RGB values in the 0..1 range without extra normalization", () => {
  const tensor = prepareMobileClip(constantImage(2, 2));
  const plane = 256 * 256;
  assert.ok(Math.abs(tensor.data[0] - 128 / 255) < 1e-6);
  assert.ok(Math.abs(tensor.data[plane] - 64 / 255) < 1e-6);
  assert.equal(tensor.data[plane * 2], 1);
});
