import { searchLocalFoods } from "./food-search.js";
import { frenchFoodName, frenchFoodAliases } from "./food-fr.js";

const button=document.getElementById("analyzeFoodPhoto"), status=document.getElementById("aiPhotoStatus");
const results=document.getElementById("aiPhotoResults"), photoInput=document.getElementById("mealPhoto");
let worker=null,workerInitError=null;
try{worker=new Worker(new URL("./food-worker.js",import.meta.url),{type:"module"});}
catch(error){workerInitError=error;}
let requestId=0,localFoods=[],running=false;
setStatus("Moteur NutriLens chargé. Choisis une ou plusieurs photos puis lance l’analyse.");
function setStatus(message){status.textContent=message;}
function addRecognizedFood(food,index){
 const card=document.createElement("div");card.className="meal-item";
 const title=document.createElement("strong");title.textContent=food.label+" — photo "+(index+1);
 const detail=document.createElement("p");detail.className="small";
 detail.textContent="Reconnaissance : "+Math.round((food.confidence||0)*100)+" % · Portion indicative : "+food.grams+" g. Vérifie le résultat avant de l’ajouter.";
 const add=document.createElement("button");add.type="button";add.className="secondary";add.textContent="Ajouter au repas";
 add.addEventListener("click",()=>{window.dispatchEvent(new CustomEvent("vitalfit-nutrilens-food",{detail:{food}}));add.disabled=true;add.textContent="Ajouté au repas";});
 card.append(title,detail,add);results.append(card);
}
function showFrenchSearch(){
 const wrap=document.createElement("div");wrap.style.cssText="margin-top:12px;padding:12px;background:#fff;border-radius:12px";
 const label=document.createElement("label");label.htmlFor="nutrilensFrenchSearch";label.textContent="Rechercher un aliment dans la liste française";
 const input=document.createElement("input");input.id="nutrilensFrenchSearch";input.className="field";input.placeholder="Ex. poulet, pommes de terre, yaourt…";input.autocomplete="off";
 const select=document.createElement("select");select.className="field";select.size=4;select.setAttribute("aria-label","Aliments trouvés");
 const grams=document.createElement("input");grams.className="field";grams.type="number";grams.min="1";grams.max="2000";grams.value="100";grams.setAttribute("aria-label","Quantité en grammes");
 const add=document.createElement("button");add.type="button";add.className="secondary";add.textContent="Ajouter l’aliment sélectionné";
 const count=document.createElement("p");count.className="small";count.setAttribute("aria-live","polite");
 function refresh(){const matches=searchLocalFoods(localFoods,input.value,100);select.replaceChildren();for(const f of matches){const o=document.createElement("option");o.value=f.id;o.textContent=f.name+" — portion type "+f.grams+" g";select.append(o);}count.textContent=matches.length+" aliment(s) trouvé(s) dans le catalogue français.";if(matches.length){select.value=matches[0].id;grams.value=matches[0].grams;}}
 input.addEventListener("input",refresh);select.addEventListener("change",()=>{const f=localFoods.find(x=>x.id===select.value);if(f)grams.value=f.grams;});
 add.addEventListener("click",()=>{const f=localFoods.find(x=>x.id===select.value),amount=Number(grams.value);if(!f||!Number.isFinite(amount)||amount<1||amount>2000){count.textContent="Choisis un aliment et une quantité valide (1 à 2000 g).";return;}window.dispatchEvent(new CustomEvent("vitalfit-nutrilens-food",{detail:{food:{id:f.id,label:f.name,grams:amount,per100g:f.per100g,confidence:1,manual:true}}}));count.textContent=f.name+" ajouté au repas ("+amount+" g).";});
 wrap.append(label,input,select,grams,add,count);results.append(wrap);
}
async function loadFoods(){try{const r=await fetch(new URL("../data/nutrition-db.json",import.meta.url));if(!r.ok)throw new Error("Catalogue nutritionnel indisponible.");const db=await r.json();localFoods=Object.entries(db.foods||{}).filter(([,f])=>f&&f.per100g).map(([id,f])=>({id,name:frenchFoodName(f.name),aliases:[...(f.aliases||[]),f.name,...frenchFoodAliases(f.name)],grams:Number.isFinite(f.prior?.serve)&&f.prior.serve>0?f.prior.serve:100,per100g:f.per100g})).sort((a,b)=>a.name.localeCompare(b.name,"fr"));showFrenchSearch();}catch(e){setStatus("Catalogue français non chargé : "+e.message);}}
if(worker)worker.onmessage=({data})=>{if(data?.id!==requestId)return;if(data.type==="status"){setStatus(data.message);return;}if(data.type==="model-unavailable"||data.type==="error"){running=false;button.disabled=false;setStatus(data.message||data.error||"Reconnaissance locale indisponible.");return;}if(data.type==="candidates"){const f=(data.foods||[]).find(x=>x.nutritionAvailable&&x.per100g);if(f)addRecognizedFood({...f,label:frenchFoodName(f.label),grams:f.grams||100},window.currentNutriLensPhotoIndex||0);else setStatus(data.isFood?"Aliment détecté, mais sans fiche nutritionnelle locale.":"Aucun aliment reconnu avec assez de fiabilité.");}};
if(worker)worker.onerror=()=>{running=false;button.disabled=false;setStatus("Erreur du moteur de reconnaissance local. Recharge la page puis réessaie.");};
button.addEventListener("click",async()=>{if(!worker){setStatus("Le moteur de reconnaissance ne démarre pas : "+(workerInitError?.message||"worker indisponible")+". Recharge la page puis réessaie.");return;}const photos=Array.from(window.vitalfitSelectedMealPhotos||photoInput.files||[]).filter(f=>f.type.startsWith("image/"));if(!photos.length){setStatus("Choisis au moins une photo de ton repas.");return;}if(running)return;results.replaceChildren();running=true;button.disabled=true;const id=++requestId;
 for(let i=0;i<photos.length;i++){if(id!==requestId)return;window.currentNutriLensPhotoIndex=i;setStatus("Analyse locale de la photo "+(i+1)+" sur "+photos.length+"…");await new Promise(resolve=>{const done=({data})=>{if(data?.id===id&&(data.type==="candidates"||data.type==="model-unavailable"||data.type==="error")){worker.removeEventListener("message",done);resolve();}};worker.addEventListener("message",done);try{worker.postMessage({id,type:"analyze",image:photos[i]});}catch(error){worker.removeEventListener("message",done);setStatus("Impossible de démarrer l’analyse : "+error.message);resolve();}});if(status.textContent.startsWith("Analyse locale indisponible"))break;}
 running=false;button.disabled=false;setStatus("Analyse terminée. Vérifie les propositions, ajoute-les au repas et complète les ingrédients avec la liste française.");});
loadFoods();
