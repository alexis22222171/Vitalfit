/** Copy the ONNX Runtime Web WASM binaries to Vite's public directory. */
import { mkdir, readdir, copyFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const packageJson = require.resolve('onnxruntime-web/package.json');
const source = join(dirname(packageJson), 'dist');
const target = join(root, 'public', 'ort');
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
const names = await readdir(source);
const selected = names.filter((name) => /^ort-wasm.*\\.wasm$/.test(name) && !/training|node/.test(name));
if (!selected.length) throw new Error('Aucun binaire WASM ONNX Runtime trouvé dans '+source);
for (const name of selected) await copyFile(join(source, name), join(target, name));
console.log(`Préparé ${selected.length} fichier(s) ONNX Runtime dans public/ort.`);
