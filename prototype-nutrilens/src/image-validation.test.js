import test from "node:test";
import assert from "node:assert/strict";
import { validateImageBlob, validateImageDimensions, MAX_IMAGE_BYTES } from "./image-validation.js";

test("accepts a supported image blob", () => {
  const result = validateImageBlob(new Blob([new Uint8Array([1, 2, 3])], { type: "image/jpeg" }));
  assert.equal(result.valid, true);
});
test("rejects non-image and empty blobs", () => {
  assert.equal(validateImageBlob(new Blob(["x"], { type: "text/plain" })).valid, false);
  assert.equal(validateImageBlob(new Blob([], { type: "image/png" })).valid, false);
});
test("rejects files larger than 20 MiB", () => {
  const oversized = { [Symbol.hasInstance]: () => true, type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 };
  assert.equal(validateImageBlob(oversized).valid, false);
});
test("requires at least 64 pixels in both dimensions", () => {
  assert.equal(validateImageDimensions(64, 64).valid, true);
  assert.equal(validateImageDimensions(63, 400).valid, false);
  assert.equal(validateImageDimensions(400, 0).valid, false);
});
