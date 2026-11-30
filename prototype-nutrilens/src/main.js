import { validateFoodResult } from "./inference-contract.js";

const status=document.querySelector("#status"), photo=document.querySelector("#photo"), preview=document.querySelector("#preview"), analyze=document.querySelector("#analyze"), foodsHost=document.querySelector("#foods"), totalsHost=document.querySelector("#totals"), addBtn=document.querySelector("#add");
let selectedFile=null, requestId=0;
const worker=new Worker(new URL("./food-worker.js",import.meta.url),{type:"module"});
const foods=[
{name:"Poulet",grams:120,kcal:165,protein:31,carbs:0,fat:3.6,fiber:0},
{name:"Riz",grams:150,kcal:130,protein:2.7,carbs:28,fat:.3,fiber:.4},
{name:"Tomate",grams:60,kcal:18,protein:.9,carbs:3.9,fat:.2,fiber:1.2}
];
const fmt=n=>Number(n.toFixed(1)).toLocaleString("fr-FR");
function calculate(){return foods.reduce((t,f)=>{for(const k of ["kcal","protein","carbs","fat","fiber"])t[k]+=f[k]*f.grams/100;return t;},{kcal:0,protein:0,carbs:0,fat:0,fiber:0});}
function render(){
 foodsHost.replaceChildren();
 foods.forEach((f,i)=>{
 const article=document.createElement("article");article.className="food";
 const title=document.createElement("strong");title.textContent=f.name;
 const input=document.createElement("input");input.type="number";input.min="0";input.max="2000";input.value=f.grams;input.setAttribute("aria-label","Quantité en grammes");
 input.addEventListener("input",()=>{f.grams=Math.max(0,Math.min(2000,Number(input.value)||0));renderTotals()});
 const small=document.createElement("small");small.textContent="Pour 100 g : "+fmt(f.kcal)+" kcal · P "+fmt(f.protein)+" g · G "+fmt(f.carbs)+" g · L "+fmt(f.fat)+" g · Fibres "+fmt(f.fiber)+" g";
 article.append(title,input,small);foodsHost.append(article);
 });renderTotals();
}
function renderTotals(){const t=calculate();totalsHost.replaceChildren();for(const [k,l,u] of [["kcal","Calories","kcal"],["protein","Protéines","g"],["carbs","Glucides","g"],["fat","Lipides","g"],["fiber","Fibres","g"]]){const d=document.createElement("div"),b=document.createElement("b");b.textContent=fmt(t[k])+" "+u;d.append(b,document.createTextNode(l));totalsHost.append(d);}}
worker.onmessage=({data})=>{
 if(data?.id!==requestId)return;
 analyze.disabled=false;
 if(data.type==="error"){status.textContent=data.error;return;}
 if(data.type==="results"){const valid=(data.foods||[]).filter(validateFoodResult);status.textContent=valid.length?"Résultats normalisés reçus, affichage à connecter.":"Aucun résultat valide retourné.";}
};
worker.onerror=()=>{analyze.disabled=false;status.textContent="Erreur du worker IA local.";};
photo.addEventListener("change",()=>{selectedFile=photo.files?.[0]||null;if(!selectedFile)return;preview.src=URL.createObjectURL(selectedFile);preview.hidden=false;status.textContent="Photo affichée localement — aucune transmission.";});
analyze.addEventListener("click",()=>{if(!selectedFile){status.textContent="Choisis une photo d'abord.";return;}requestId++;analyze.disabled=true;status.textContent="Worker prêt : intégration du modèle encore nécessaire.";worker.postMessage({id:requestId,type:"analyze",image:selectedFile});});
addBtn.addEventListener("click",()=>{foods.push({name:"Aliment exemple",grams:100,kcal:100,protein:5,carbs:10,fat:3,fiber:2});render();});
render();
