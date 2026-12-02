import {stat} from "node:fs/promises";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import * as ort from "onnxruntime-node";
const root=join(dirname(fileURLToPath(import.meta.url)),"..");
const path=join(root,"public/models/swin-food101/onnx/model_int8.onnx");
const info=await stat(path);if(!info.isFile()||info.size<1024)throw new Error("Modèle Swin absent ou trop petit.");
console.log("Ouverture Swin Food-101 INT8 ("+(info.size/1048576).toFixed(1)+" Mo)");
const session=await ort.InferenceSession.create(path,{executionProviders:["cpu"]});
try{if(session.inputNames.length!==1||!session.outputNames.length)throw new Error("Signature ONNX inattendue.");const shape=[1,3,224,224],input=new ort.Tensor("float32",new Float32Array(shape.reduce((a,b)=>a*b,1)),shape);const out=await session.run({[session.inputNames[0]]:input});const tensor=out[session.outputNames[0]];if(!tensor?.data||tensor.data.length!==101||![...tensor.data].every(Number.isFinite))throw new Error("Sortie ONNX invalide : 101 scores finis attendus.");console.log("OK Swin Food-101 —",session.inputNames[0],shape.join("×"),"→",tensor.dims.join("×"));}finally{await session.release();}
console.log("Smoke test ONNX réel terminé. Il ne mesure pas la précision sur photo.");