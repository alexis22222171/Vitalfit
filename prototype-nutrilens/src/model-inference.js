import { prepareSwin, prepareMobileClip } from "./image-preprocess.js";

export function softmax(logits) {
 if(!logits?.length)throw new Error("Sortie du modèle vide.");
 const values=Float32Array.from(logits);let max=-Infinity;
 for(const v of values){if(!Number.isFinite(v))throw new Error("Sortie du modèle non finie.");max=Math.max(max,v);}
 let sum=0;for(let i=0;i<values.length;i++){values[i]=Math.exp(values[i]-max);sum+=values[i];}
 if(!Number.isFinite(sum)||sum<=0)throw new Error("Sortie du modèle invalide.");
 for(let i=0;i<values.length;i++)values[i]/=sum;return values;
}
export function topIndices(values,count=8){return [...values.keys()].sort((a,b)=>values[b]-values[a]).slice(0,count);}
function validateVocabulary(vocab,labels,dim){
 if(!Array.isArray(labels)||!labels.length||!Array.isArray(vocab)||vocab.length!==dim)throw new Error("Vocabulaire incompatible avec les embeddings.");
 if(vocab.some(v=>!v||typeof v.id!=="string"||typeof v.name!=="string"||typeof v.nonFood!=="boolean"||(v.f101!==null&&(!Number.isInteger(v.f101)||v.f101<0||v.f101>=labels.length))))throw new Error("Entrée de vocabulaire invalide.");
}
export function createFoodInference(ort,models){
 const {swinSession,clipSession,labels,vocabulary,embeddingMeta,embeddingBytes}=models;
 const dim=embeddingMeta?.dim,count=embeddingMeta?.count,scale=embeddingMeta?.logitScale??100;
 if(!Number.isInteger(dim)||dim<1||!Number.isInteger(count)||count<1||embeddingBytes?.byteLength!==count*dim*4)throw new Error("Taille des embeddings invalide.");
 if(!Number.isFinite(scale)||scale<=0)throw new Error("Échelle des embeddings invalide.");
 const matrix=new Float32Array(embeddingBytes.slice(0));
 if([...matrix].some(v=>!Number.isFinite(v)))throw new Error("Embeddings contenant une valeur non finie.");
 validateVocabulary(vocabulary,labels,count);
 if(!swinSession?.run||!clipSession?.run)throw new Error("Sessions ONNX indisponibles.");
 const inputName=swinSession.inputNames?.[0]||"pixel_values",clipInputName=clipSession.inputNames?.[0]||"pixel_values";
 const outputName=swinSession.outputNames?.[0]||"logits",clipOutputName=clipSession.outputNames?.[0]||"image_embeds";
 return async function recognize(image){
  const [swinTensor,clipTensor]=[prepareSwin(image),prepareMobileClip(image)];
  const [swinOut,clipOut]=await Promise.all([
   swinSession.run({[inputName]:new ort.Tensor("float32",swinTensor.data,swinTensor.dims)}),
   clipSession.run({[clipInputName]:new ort.Tensor("float32",clipTensor.data,clipTensor.dims)})
  ]);
  const swinLogits=swinOut[outputName]?.data,clipEmbedding=clipOut[clipOutputName]?.data;
  if(!swinLogits||swinLogits.length!==labels.length)throw new Error("Sortie Swin inattendue.");
  if(!clipEmbedding||clipEmbedding.length!==dim)throw new Error("Sortie MobileCLIP inattendue.");
  const swinProbs=softmax(swinLogits),e=Float32Array.from(clipEmbedding);let norm=0;
  for(const v of e){if(!Number.isFinite(v))throw new Error("Embedding image non fini.");norm+=v*v;}
  norm=Math.sqrt(norm);if(!Number.isFinite(norm)||norm===0)throw new Error("Embedding image nul ou invalide.");
  for(let i=0;i<e.length;i++)e[i]/=norm;
  const zsLogits=new Float32Array(count);
  for(let r=0;r<count;r++){let dot=0,off=r*dim;for(let c=0;c<dim;c++)dot+=e[c]*matrix[off+c];zsLogits[r]=dot*scale;}
  const zsProbs=softmax(zsLogits);let nonFoodMass=0;
  for(let i=0;i<count;i++)if(vocabulary[i].nonFood)nonFoodMass+=zsProbs[i];
  let swinMax=0;for(const p of swinProbs)swinMax=Math.max(swinMax,p);
  const w=.72*Math.min(1,swinMax/.5),oov=-1*Math.min(1,swinMax/.5),foodIndices=[];
  for(let i=0;i<count;i++)if(!vocabulary[i].nonFood)foodIndices.push(i);
  if(!foodIndices.length)throw new Error("Aucun aliment dans le vocabulaire.");
  const scores=foodIndices.map(i=>{const v=vocabulary[i],z=Math.log(zsProbs[i]+1e-9);return v.f101==null?z+oov:w*Math.log(swinProbs[v.f101]+1e-9)+(1-w)*z;});
  const fused=softmax(scores),ranked=topIndices(fused,8).map(i=>({id:vocabulary[foodIndices[i]].id,label:vocabulary[foodIndices[i]].name,confidence:fused[i],grams:100,source:"local-model",uncertain:nonFoodMass>=.42||fused[i]<.10}));
  return {foods:ranked,isFood:nonFoodMass<.42,uncertain:nonFoodMass>=.42||ranked[0]?.confidence<.10,nonFoodMass};
 };
}
