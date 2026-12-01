/** Analyse automatique des accompagnements, sans interaction sur la photo.
 * Ne teste que les accompagnements plausibles du plat principal.
 */
export const GOES_WITH={
 hamburger:["french-fries","onion-rings"],omelette:["french-fries","green-salad"],
 "chicken-curry":["plain-rice","naan","chapati"],dumplings:["chutney"],
 "fish-and-chips":["french-fries"],"grilled-salmon":["green-salad"],
 "beef-tartare":["french-fries","green-salad"],"falafel":["hummus","tabbouleh"],
 "fried-rice":["dumplings"],"chicken-wings":["french-fries"],
};
export function quadrantWindows(width,height){
 const w=Math.round(width/2),h=Math.round(height/2);
 return [[0,0],[width-w,0],[0,height-h],[width-w,height-h]].map(([x,y])=>({x,y,w,h}));
}
export function edgeWindows(width,height){
 const w=Math.round(width/3),h=Math.round(height/3),out=[];
 for(let row=0;row<3;row++)for(let col=0;col<3;col++)if(row!==1||col!==1)out.push({x:Math.min(col*w,width-w),y:Math.min(row*h,height-h),w,h});
 return out;
}
export async function findAutomaticCompanions({image,mainId,classify,foodById,minProb=.2,shouldCancel=()=>false}){
 const wanted=(GOES_WITH[mainId]||[]).filter(id=>id!==mainId&&foodById(id));
 if(!wanted.length)return [];
 const best=new Map();
 for(const win of quadrantWindows(image.width,image.height)){
  if(shouldCancel())return [];
  const {top=[]}=await classify(cropImage(image,win));
  if(shouldCancel())return [];
  for(const id of wanted){const p=top.find(x=>x.id===id)?.prob??0;best.set(id,Math.max(best.get(id)||0,p));}
 }
 const first=[...best].filter(([,p])=>p>=minProb).map(([id,prob])=>({id,prob,grams:foodById(id).grams||100}));
 const found=new Set(first.map(x=>x.id));
 const remaining=wanted.filter(id=>!found.has(id));
 for(const win of edgeWindows(image.width,image.height)){
  if(shouldCancel()||!remaining.length)break;
  const {top=[]}=await classify(cropImage(image,win));
  if(shouldCancel())return [];
  for(let i=remaining.length-1;i>=0;i--){const id=remaining[i],p=top.find(x=>x.id===id)?.prob??0;if(p>=.25){first.push({id,prob:p,grams:foodById(id).grams||100});remaining.splice(i,1);}}
 }
 return first.sort((a,b)=>b.prob-a.prob);
}
function cropImage(image,{x,y,w,h}){
 const data=new Uint8ClampedArray(w*h*4);
 for(let row=0;row<h;row++)data.set(image.data.subarray(((y+row)*image.width+x)*4,((y+row)*image.width+x+w)*4),row*w*4);
 return {data,width:w,height:h};
}
