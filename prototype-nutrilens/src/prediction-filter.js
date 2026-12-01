/** Centralise le filtre de fiabilité appliqué aux plats et aux zones candidates. */
export function isReliableFoodPrediction(prediction) {
  const candidate = prediction?.foods?.[0];
  return Boolean(
    prediction &&
    prediction.isFood === true &&
    prediction.uncertain !== true &&
    typeof candidate?.id === "string" &&
    Number.isFinite(candidate.confidence) &&
    candidate.confidence >= 0.1 &&
    candidate.confidence <= 1
  );
}
