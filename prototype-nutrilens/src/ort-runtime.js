/** Shared ONNX Runtime Web configuration for local worker inference. */
import * as ort from 'onnxruntime-web';

// GitHub Pages does not currently guarantee cross-origin isolation; use one
// WASM thread unless the hosting environment explicitly enables it.
ort.env.wasm.wasmPaths = new URL('/ort/', self.location.origin).href;
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.max(1, Math.min(4, self.navigator?.hardwareConcurrency || 2))
  : 1;

export { ort };
