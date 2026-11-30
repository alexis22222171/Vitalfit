/**
 * Worker isolé pour l'inférence locale.
 * TODO: intégrer les modules/poids audités de NutriLens.
 * Ne jamais transférer, téléverser ou envoyer l'image vers un service distant.
 */
self.onmessage = async (event) => {
  const { id, type } = event.data || {};
  if (type === "analyze") {
    self.postMessage({
      id,
      type: "error",
      error: "Reconnaissance non intégrée : worker de préparation uniquement."
    });
  }
};
