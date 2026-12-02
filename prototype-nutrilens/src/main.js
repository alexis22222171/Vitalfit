import { normalizeFoodResult } from "./inference-contract.js";
import { searchLocalFoods } from "./food-search.js";
import { createManualFoodEntry } from "./manual-food.js";
import { sumNutrients } from "./nutrition.js";
import { frenchFoodName, frenchFoodAliases } from "./food-fr.js";
import { validateImageBlob } from "./image-validation.js";
const status=document.querySelector("#status"), photo=document.querySelector("#photo"), preview=document.querySelector("#preview"), analyze=document.querySelector("#analyze"), clearMeal=document.querySelector("#clear-meal"), foodsHost=document.querySelector("#foods"), totalsHost=document.querySelector("#totals"), foodSearch=document.querySelector("#food-search"), foodOptions=document.querySelector("#food-options"), addFood=document.querySelector("#add-food"), foodGrams=document.querySelector("#food-grams"), foodMatchCount=document.querySelector("#food-match-count");
const exportMeal=document.querySelector("#export-meal");

let selectedFile=null, requestId=0, previewUrl=null;
const worker=new Worker(new URL("./food-worker.js",import.meta.url),{type:"module"});
const foods=[];
let localFoods=[];
const fmt=n=>Number(n.toFixed(1)).toLocaleString("fr-FR");
function calculate(){return sumNutrients(foods);}
function render(){if(exportMeal)exportMeal.disabled=foods.length===0;foodsHost.replaceChildren();if(!foods.length){const empty=document.createElement("p");empty.textContent="Aucun plat principal reconnu pour le moment. Choisis une photo et lance l’analyse locale.";foodsHost.append(empty);}foods.forEach((f,i)=>{const a=document.createElement("article");a.className="food";const name=document.createElement("input");name.type="text";name.value=f.name;name.setAttribute("aria-label","Nom de l'aliment");name.addEventListener("change",()=>{f.name=name.value.trim()||"Aliment";name.value=f.name;});const grams=document.createElement("input");grams.type="number";grams.min="0";grams.max="2000";grams.value=f.grams;grams.setAttribute("aria-label","Quantité en grammes");grams.addEventListener("input",()=>{f.grams=Math.max(1,Math.min(2000,Number(grams.value)||1));grams.value=f.grams;renderTotals();});const small=document.createElement("small");small.textContent="Pour 100 g : "+fmt(f.kcal)+" kcal · P "+fmt(f.protein)+" g · G "+fmt(f.carbs)+" g · L "+fmt(f.fat)+" g · Fibres "+fmt(f.fiber)+" g";const confidence=document.createElement("small");confidence.className="confidence";confidence.textContent=f.uncertain?"Détection incertaine — vérifie cet aliment":Number.isFinite(f.confidence)?"Confiance du modèle : "+Math.round(f.confidence*100)+" %":"À vérifier";const remove=document.createElement("button");remove.textContent="Supprimer";remove.type="button";remove.style.gridColumn="1/-1";remove.style.background="#a33";remove.addEventListener("click",()=>{foods.splice(i,1);render();});a.append(name,grams,small,confidence,remove);foodsHost.append(a);});renderTotals();}
function renderTotals(){const t=calculate();totalsHost.replaceChildren();for(const [k,l,u] of [["kcal","Calories","kcal"],["protein","Protéines","g"],["carbs","Glucides","g"],["fat","Lipides","g"],["fiber","Fibres","g"]]){const d=document.createElement("div"),b=document.createElement("b");b.textContent=fmt(t[k])+" "+u;d.append(b,document.createTextNode(l));totalsHost.append(d);}}

function renderFoodMatches(){
 const matches=searchLocalFoods(localFoods,foodSearch.value,100);
 foodOptions.replaceChildren();
 for(const f of matches){const option=document.createElement("option");option.value=f.id;option.textContent=f.name+" — portion type "+f.grams+" g";foodOptions.append(option);}
 foodMatchCount.textContent=matches.length+" aliment(s) correspondant(s)"+(localFoods.length?" sur "+localFoods.length+" disponibles":"");
 if(matches.length){foodOptions.value=matches[0].id;foodGrams.value=matches[0].grams;}
}
async function loadLocalFoods(){
 try{
  const base=import.meta.env?.BASE_URL||"./";
  const response=await fetch(base+"data/nutrition-db.json");
  if(!response.ok)throw new Error("Base locale indisponible");
  const db=await response.json();
  localFoods=Object.entries(db.foods||{}).filter(([,f])=>f&&typeof f.name==="string"&&f.per100g&&["kcal","protein","carbs","fat","fiber"].every(k=>Number.isFinite(f.per100g[k]))).map(([id,f])=>({id,name:frenchFoodName(f.name),aliases:[...(f.aliases||[]),f.name,...frenchFoodAliases(f.name)],grams:Number.isFinite(f.prior?.serve)&&f.prior.serve>0?f.prior.serve:100,per100g:f.per100g})).sort((a,b)=>a.name.localeCompare(b.name,"fr"));
  if(!localFoods.length)throw new Error("Aucun aliment exploitable dans la base locale");
  addFood.disabled=false;renderFoodMatches();
 }catch(error){addFood.disabled=true;foodMatchCount.textContent="Base nutritionnelle locale non disponible : "+error.message;}
}
foodSearch.addEventListener("input",renderFoodMatches);
foodOptions.addEventListener("change",()=>{const f=localFoods.find(x=>x.id===foodOptions.value);if(f)foodGrams.value=f.grams;});
addFood.addEventListener("click",()=>{
 const match=localFoods.find(f=>f.id===foodOptions.value);
 if(!match){status.textContent="Sélectionne un aliment dans les résultats.";return;}
 const result=createManualFoodEntry(foods,match,foodGrams.value);
 if(!result.ok){
  status.textContent=result.reason==="duplicate"?"Cet aliment est déjà présent dans la liste.":"Quantité ou fiche nutritionnelle invalide : vérifie la sélection et les grammes.";
  return;
 }
 foods.push(result.food);
 render();status.textContent=match.name+" ajouté à "+result.food.grams+" g. Les totaux ont été recalculés.";
});
worker.onmessage=({data})=>{if(data?.id!==requestId)return;if(data.type==="status"){status.textContent=data.message;return;}if(data.type==="prepared"){status.textContent="Prétraitement local terminé ("+data.width+" × "+data.height+" px).";return;}analyze.disabled=false;if(data.type==="model-unavailable"){foods.splice(0,foods.length);render();status.textContent=data.message;return;}if(data.type==="candidates"){const candidates=(data.foods||[]).filter(f=>f.nutritionAvailable&&f.per100g).slice(0,1);if(candidates.length){foods.splice(0,foods.length,...candidates.map(f=>({id:f.id,name:f.label,grams:f.grams||100,kcal:f.per100g.kcal,protein:f.per100g.protein,carbs:f.per100g.carbs,fat:f.per100g.fat,fiber:f.per100g.fiber,confidence:f.confidence,uncertain:f.uncertain})));render();status.textContent="Plat principal proposé. Les autres ingrédients peuvent être ajoutés manuellement ci-dessous. La portion affichée est indicative : ajuste les grammes avant validation."}else{foods.splice(0,foods.length);render();const names=(data.foods||[]).map(f=>f.label+" ("+Math.round(f.confidence*100)+" %)");status.textContent=data.isFood?"Candidats détectés, mais aucune fiche nutritionnelle locale correspondante. "+names.join(" · "):"Photo probablement non alimentaire ou reconnaissance incertaine. "+names.join(" · ");}return;}if(data.type==="error"){foods.splice(0,foods.length);render();status.textContent=data.error;return;}if(data.type==="results"){const valid=(data.foods||[]).map(normalizeFoodResult).filter(Boolean);if(valid.length){foods.splice(0,foods.length,...valid.map(x=>({name:x.label,grams:x.grams,kcal:x.kcal,protein:x.protein,carbs:x.carbs,fat:x.fat,fiber:x.fiber})));render();status.textContent="Résultats affichés : vérifie les aliments et quantités."; }else status.textContent="Aucun résultat nutritionnel valide.";}};worker.onerror=()=>{analyze.disabled=false;foods.splice(0,foods.length);render();status.textContent="Erreur du worker IA local.";};
photo.addEventListener("change",()=>{requestId++;worker.postMessage({id:requestId,type:"cancel"});analyze.disabled=false;foods.splice(0,foods.length);render();selectedFile=photo.files?.[0]||null;if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}preview.removeAttribute("src");preview.hidden=true;analyze.disabled=false;if(!selectedFile){status.textContent="En attente d'une photo.";return;}const check=validateImageBlob(selectedFile);if(!check.valid){selectedFile=null;photo.value="";status.textContent=check.reason;return;}previewUrl=URL.createObjectURL(selectedFile);preview.src=previewUrl;preview.hidden=false;status.textContent="Photo affichée localement — aucune transmission.";});
clearMeal.addEventListener("click",()=>{foods.splice(0,foods.length);render();status.textContent="Repas vidé. Tu peux recommencer une analyse ou ajouter des aliments manuellement.";});
analyze.addEventListener("click",()=>{if(!selectedFile){status.textContent="Choisis une photo d'abord.";return;}requestId++;foods.splice(0,foods.length);render();analyze.disabled=true;status.textContent="Préparation de l'analyse locale…";worker.postMessage({id:requestId,type:"analyze",image:selectedFile});});
if(exportMeal)exportMeal.addEventListener("click",()=>{
 if(!foods.length){status.textContent="Ajoute ou reconnais au moins un aliment avant de valider.";return;}
 const t=calculate();
 const payload={version:1,createdAt:new Date().toISOString(),nutrients:t,foods:foods.map(f=>({name:f.name,grams:f.grams}))};
 try{
  if(window.parent!==window){
   window.parent.postMessage({type:"nutrilens-meal-validated",nutrients:t,foods:payload.foods},window.location.origin);
   status.textContent="Repas validé et transmis à VitalFit. Tu peux fermer cette zone.";
  }else{
   localStorage.setItem("vitalfit-nutrilens-pending-v1",JSON.stringify(payload));
   status.textContent="Repas prêt : retour vers VitalFit pour l'ajouter à ton suivi du jour…";
   window.location.href="../VitalFit.html#alimentation";
  }
 }catch(error){status.textContent="Impossible de transmettre le repas à VitalFit sur cet appareil. Vérifie l’espace de stockage du navigateur.";}
});
render();
loadLocalFoods();
