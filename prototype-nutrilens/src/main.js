import { validateFoodResult } from "./inference-contract.js";

const status = document.querySelector("#status");
const photo = document.querySelector("#photo");
const preview = document.querySelector("#preview");
const analyze = document.querySelector("#analyze");
const foodsHost=document.querySelector("#foods");
const totalsHost=document.querySelector("#totals");
const addBtn=document.querySelector("#add");

let selectedImage=null;
const worker=new Worker(new URL("./food-worker.js",import.meta.url),{type:"module"});
const foods=[
{name:"Poulet",grams:120,kcal:165,protein:31,carbs:0,fat:3.6,fiber:0},
{name:"Riz",grams:150,kcal:130,protein:2.7,carbs:28,fat:.3,fiber:.4},
{name:"Tomate",grams:60,kcal:18,protein:.9,carbs:3.9,fat:.2,fiber:1.2}
];
const fmt=n=>Number(n.toFixed(1)).toLocaleString("fr-FR");
function calculate(){return foods.reduce((t,f)=>{for(const k of ["kcal","protein","carbs","fat","fiber"])t[k]+=f[k]*f.grams/100;return t},{kcal:0,protein:0,carbs:0,fat:0,fiber:0});}
function render(){
 foodsHost.innerHTML="";
 foods.forEach((f,i)=>{
 const article=document.createElement("article");article.className="food";
 article.innerHTML="<strong></strong><input type='number' min='0' max='2000' aria-label='Quantité en grammes'><small></small>";
 article.querySelector("strong").textContent=f.name;
 const input=article.querySelector("input");input.value=f.grams;
 input.addEventListener("input",()=>{f.grams=Math.max(0,Math.min(2000,Number(input.value)||0));renderTotals()});
 article.querySelector("small").textContent="Pour 100 g : "+fmt(f.kcal)+" kcal · P "+fmt(f.protein)+" g · G "+fmt(f.carbs)+" g · L "+fmt(f.fat)+" g · Fibres "+fmt(f.fiber)+" g";
 foodsHost.append(article);
 });
 renderTotals();
}
function renderTotals(){const t=calculate();totalsHost.innerHTML="";for(const [k,l,u] of [["kcal","Calories","kcal"],["protein","Protéines","g"],["carbs","Glucides","g"],["fat","Lipides","g"],["fiber","Fibres","g"]]){const d=document.createElement("div");d.innerHTML="<b></b>";d.querySelector("b").textContent=fmt(t[k])+" "+u;d.append(document.createTextNode(l));totalsHost.append(d);}}
worker.onmessage=({data})=>{if(data?.type==="error")status.textContent=data.error;if(data?.type==="results"){const valid=(data.foods||[]).filter(validateFoodResult);status.textContent=valid.length?"Résultats reçus":"Aucun résultat valide";}};
photo.addEventListener("change",()=>{const file=photo.files?.[0];if(!file)return;if(selectedImage)URL.revokeObjectURL(selectedImage);selectedImage=URL.createObjectURL(file);preview.src=selectedImage;preview.hidden=false;status.textContent="Photo affichée localement — aucune transmission.";});
analyze.addEventListener("click",()=>{if(!photo.files?.[0]){status.textContent="Choisis une photo d'abord.";return;}status.textContent="Reconnaissance IA non intégrée : photo conservée localement.";});
addBtn.addEventListener("click",()=>foods.push({name:"Aliment exemple",grams:100,kcal:100,protein:5,carbs:10,fat:3,fiber:2})&&render());
render();