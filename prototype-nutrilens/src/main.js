import { validateFoodResult } from "./inference-contract.js";

const status = document.querySelector("#status");
const photo = document.querySelector("#photo");
const preview = document.querySelector("#preview");
const analyze = document.querySelector("#analyze");

let selectedImage = null;
const worker = new Worker(new URL("./food-worker.js", import.meta.url), { type: "module" });

worker.onmessage = ({ data }) => {
  if (data?.type === "error") status.textContent = data.error;
  if (data?.type === "results") {
    const valid = (data.foods || []).filter(validateFoodResult);
    status.textContent = valid.length ? "Résultats reçus." : "Aucun résultat valide.";
  }
};

photo.addEventListener("change", () => {
  const file = photo.files?.[0];
  if (!file) return;
  if (selectedImage) URL.revokeObjectURL(selectedImage);
  selectedImage = URL.createObjectURL(file);
  preview.src = selectedImage;
  preview.hidden = false;
  status.textContent = "Photo sélectionnée localement. Aucun envoi.";
});

analyze.addEventListener("click", () => {
  if (!photo.files?.[0]) {
    status.textContent = "Choisis une photo d'abord.";
    return;
  }
  status.textContent = "Le modèle local n'est pas encore intégré.";
  // En phase réelle, le worker recevra un bitmap/image local pour l'inférence.
});
