/** Centralise le filtre de fiabilité appliqué aux plats et aux zones candidates. */
export function isReliableFoodPrediction(prediction) {
  return Boolean(
    prediction &&
    prediction.isFood === true &&
    prediction.uncertain !== true &&
    Array.isArray(prediction.foods) &&
    prediction.foods.length > 0 &&
    typeof prediction.foods[0].id === "string" &&
    Number.isFinite(prediction.foods[0].confidence)
  );
}
