/**
 * Worker réservé à l'inférence locale.
 * TODO: adapter et intégrer le runtime et les poids NutriLens audités.
 * Pas de réseau ni d'envoi d'image dans cette version.
 */
self.onmessage=async({data})=>{
 if(data?.type==="analyze"){
  self.postMessage({id:data.id,type:"error",error:"Le modèle NutriLens n'est pas encore connecté."});
 }
};