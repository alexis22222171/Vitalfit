/**
 * Prétraitement local compatible RawImage NutriLens.
 * Aucune photo ni pixel ne quitte ce worker.
 */
const ANALYSIS_SIDE = 1280;
async function prepareImage(blob) {
  if (!(blob instanceof Blob)) throw new Error("Image invalide.");
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    const scale = ANALYSIS_SIDE / Math.max(bitmap.width, bitmap.height);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas local indisponible.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    return { width, height, data };
  } finally { bitmap.close(); }
}
self.onmessage = async ({ data }) => {
  if (data?.type !== "analyze" || !data.image) return;
  const id=data.id;
  try {
    self.postMessage({id,type:"status",stage:"preparing",message:"Préparation locale de l'image…"});
    const prepared=await prepareImage(data.image);
    self.postMessage({id,type:"prepared",width:prepared.width,height:prepared.height,pixelCount:prepared.width*prepared.height,channels:4,format:"RGBA"});
    self.postMessage({id,type:"model-unavailable",message:"Image prête. Les modèles NutriLens ne sont pas encore installés : aucune reconnaissance n'a été effectuée."});
  } catch(err) {
    self.postMessage({id,type:"error",error:err?.message||"Erreur de prétraitement local."});
  }
};
