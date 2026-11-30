/**
 * Worker préparatoire à l'inférence locale.
 * Prépare une image en pixels RGB redimensionnés; aucun réseau utilisé.
 * Le modèle NutriLens réel reste à connecter et auditer.
 */
const MAX_SIDE=512;
async function prepareImage(blob){
 if(!(blob instanceof Blob))throw new Error("Image invalide.");
 const bitmap=await createImageBitmap(blob);
 try{
  const scale=Math.min(1,MAX_SIDE/Math.max(bitmap.width,bitmap.height));
  const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=new OffscreenCanvas(width,height),ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!ctx)throw new Error("Canvas local indisponible.");
  ctx.drawImage(bitmap,0,0,width,height);
  const rgba=ctx.getImageData(0,0,width,height).data, rgb=new Uint8Array(width*height*3);
  for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}
  return {width,height,rgb};
 }finally{bitmap.close();}
}
self.onmessage=async({data})=>{
 if(data?.type!=="analyze"||!data.image)return;
 try{
  const prepared=await prepareImage(data.image);
  // Tensor/model mapping intentionally deferred until weight/runtime compatibility is verified.
  self.postMessage({id:data.id,type:"prepared",width:prepared.width,height:prepared.height,pixelCount:prepared.width*prepared.height});
  self.postMessage({id:data.id,type:"error",error:"Image prétraitée localement. Le modèle NutriLens et ses poids restent à intégrer."});
 }catch(err){self.postMessage({id:data.id,type:"error",error:err?.message||"Erreur de prétraitement local."});}
};
