/**
 * Prétraitements image utilisés par les deux têtes NutriLens.
 * Swin : carré 224, bicubique + normalisation ImageNet.
 * MobileCLIP : côté court 256, recadrage central 256², valeurs RGB 0..1.
 * Données RGBA et calculs restent dans le worker local.
 */
export function resizeBilinear(img,dstW,dstH){
 const {data:src,width:sw,height:sh}=img;
 const dst=new Uint8ClampedArray(dstW*dstH*4),xr=sw/dstW,yr=sh/dstH;
 for(let y=0;y<dstH;y++){const sy=Math.max(0,Math.min(sh-1,(y+.5)*yr-.5)),y0=Math.floor(sy),y1=Math.min(y0+1,sh-1),fy=sy-y0;
  for(let x=0;x<dstW;x++){const sx=Math.max(0,Math.min(sw-1,(x+.5)*xr-.5)),x0=Math.floor(sx),x1=Math.min(x0+1,sw-1),fx=sx-x0,o=(y*dstW+x)*4;
   for(let c=0;c<4;c++){const a=src[(y0*sw+x0)*4+c]*(1-fx)+src[(y0*sw+x1)*4+c]*fx,b=src[(y1*sw+x0)*4+c]*(1-fx)+src[(y1*sw+x1)*4+c]*fx;dst[o+c]=a*(1-fy)+b*fy;}
  }
 }
 return {data:dst,width:dstW,height:dstH};
}
export function resizeBicubic(img,dstW,dstH){
 const {data:src,width:sw,height:sh}=img;
 const dst=new Uint8ClampedArray(dstW*dstH*4),xr=sw/dstW,yr=sh/dstH;
 const cubic=t=>{const a=-.5,v=Math.abs(t);if(v<=1)return(a+2)*v*v*v-(a+3)*v*v+1;if(v<2)return a*v*v*v-5*a*v*v+8*a*v-4*a*v;return 0;};
 for(let y=0;y<dstH;y++){const sy=(y+.5)*yr-.5,y0=Math.floor(sy),fy=sy-y0,wy=[0,1,2,3].map(k=>cubic(fy-(k-1)));
  for(let x=0;x<dstW;x++){const sx=(x+.5)*xr-.5,x0=Math.floor(sx),fx=sx-x0,wx=[0,1,2,3].map(k=>cubic(fx-(k-1))),o=(y*dstW+x)*4;
   for(let c=0;c<4;c++){let sum=0,ws=0;for(let j=0;j<4;j++){const yy=Math.max(0,Math.min(sh-1,y0+j-1));for(let i=0;i<4;i++){const xx=Math.max(0,Math.min(sw-1,x0+i-1)),w=wy[j]*wx[i];sum+=src[(yy*sw+xx)*4+c]*w;ws+=w;}}dst[o+c]=sum/ws;}
  }
 }
 return {data:dst,width:dstW,height:dstH};
}
export function crop(img,x0,y0,w,h){
 x0=Math.max(0,Math.min(img.width-1,Math.trunc(x0)));y0=Math.max(0,Math.min(img.height-1,Math.trunc(y0)));
 w=Math.max(1,Math.min(img.width-x0,Math.trunc(w)));h=Math.max(1,Math.min(img.height-y0,Math.trunc(h)));
 const data=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)data.set(img.data.subarray(((y0+y)*img.width+x0)*4,((y0+y)*img.width+x0+w)*4),y*w*4);
 return {data,width:w,height:h};
}
export function resizeShortestSide(img,size){const s=size/Math.min(img.width,img.height);return resizeBilinear(img,Math.round(img.width*s),Math.round(img.height*s));}
export function centerCrop(img,w,h){return crop(img,Math.floor((img.width-w)/2),Math.floor((img.height-h)/2),w,h);}
export function toTensor(img,{mean=[0,0,0],std=[1,1,1]}={}){
 const {data,width,height}=img,out=new Float32Array(3*width*height),plane=width*height;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=(y*width+x)*4,i=y*width+x;for(let c=0;c<3;c++)out[c*plane+i]=(data[p+c]/255-mean[c])/std[c];}
 return {data:out,dims:[1,3,height,width]};
}
export function prepareSwin(img,size=224){return toTensor(resizeBicubic(img,size,size),{mean:[.485,.456,.406],std:[.229,.224,.225]});}
export function prepareMobileClip(img,size=256){const resized=resizeShortestSide(img,size);return toTensor(centerCrop(resized,size,size),{mean:[0,0,0],std:[1,1,1]});}
