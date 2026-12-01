/** Shared ONNX Runtime Web configuration for local worker inference. */
import * as ort from 'onnxruntime-web';

// Keep the WASM binaries beside the app so the prototype can run from a
// subdirectory (for example GitHub Pages) without hard-coding the domain.
const basePath = import.meta.env?.BASE_URL || '/';
const normalizedBase = basePath.endsWith('/') ? basePath : basePath + '/';
const appBase = new URL("../", self.location.href);
const assetPath = new URL(normalizedBase + 'ort/', appBase).href;
ort.env.wasm.wasmPaths = assetPath;
// GitHub Pages may not provide cross-origin isolation: fall back to one thread.
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.max(1, Math.min(4, self.navigator?.hardwareConcurrency || 2))
  : 1;

export { ort };
