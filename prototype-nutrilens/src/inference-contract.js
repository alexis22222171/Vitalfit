/**
 * Contrat d'inférence local pour VitalFit.
 * Aucun modèle n'est chargé ici : ce module fixe uniquement le format
 * des messages entre la page et le worker avant intégration réelle.
 */
export const RESULT_SCHEMA = {
  foods: [
    // { label, confidence, grams, source }
  ],
  status: "unimplemented"
};

export function validateFoodResult(food) {
  if (!food || typeof food.label !== "string" || !food.label.trim()) return false;
  if (!Number.isFinite(food.grams) || food.grams < 0) return false;
  if (food.confidence != null && (!Number.isFinite(food.confidence) || food.confidence < 0 || food.confidence > 1)) return false;
  return true;
}
