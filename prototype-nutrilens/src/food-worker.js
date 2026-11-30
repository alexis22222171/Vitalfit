/**
 * Worker d'inférence local.
 * Les images sont transmises sous forme de Blob et restent dans le navigateur.
 * TODO : adapter le runtime et les poids NutriLens audités.
 */
self.onmessage=async({data})=>{
 if(data?.type!=="analyze"||!data.image)return;
 try {
  // Le Blob est prêt pour le preprocessing local (canvas/ImageBitmap) à venir.
  if(!(data.image instanceof Blob))throw new Error("Format image non reconnu.");
  self.postMessage({id:data.id,type:"error",error:"Le modèle NutriLens n'est pas encore connecté. Aucun traitement externe n'a été effectué."});
 }catch(err){
  self.postMessage({id:data.id,type:"error",error:err?.message||"Erreur d'analyse locale."});
 }
};
