/**
 * Prétraitement local compatible avec le format RawImage de NutriLens.
 * L'image reste dans le worker ; aucune requête réseau ni transfert photo.
 * Le moteur ONNX et ses poids ne sont pas encore raccordés.
 */
const ANALYSIS_SIDE = 1280;

async function prepareImage(blob) {
  if (!(blob instanceof Blob)) throw new Error("Image invalide.");
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
  try {
    // NutriLens analyse à une résolution normalisée, en agrandissant aussi
    // les petites images pour éviter que le résultat dépende de la caméra.
    const scale = ANALYSIS_SIDE / Math.max(bitmap.width, bitmap.height);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas local indisponible.");
    ctx.drawImage(bitmap, 0, 0, width, height);
    // NutriLens RawImage attend du RGBA, pas un buffer RGB aplati.
    const { data } = ctx.getImageData(0, 0, width, height);
    return { width, height, data };
  } finally {
    bitmap.close();
  }
}

self.onmessage = async ({ data }) => {
  if (data?.type !== "analyze" || !data.image) return;
  try {
    const prepared = await prepareImage(data.image);
    self.postMessage({
      id: data.id,
      type: "prepared",
      width: prepared.width,
      height: prepared.height,
      pixelCount: prepared.width * prepared.height,
      channels: 4,
      format: "RGBA",
    });
    self.postMessage({
      id: data.id,
      type: "error",
      error: "Image préparée au format NutriLens. Le chargement des modèles et l'inférence locale restent à intégrer.",
    });
  } catch (err) {
    self.postMessage({
      id: data.id,
      type: "error",
      error: err?.message || "Erreur de prétraitement local.",
    });
  }
};
