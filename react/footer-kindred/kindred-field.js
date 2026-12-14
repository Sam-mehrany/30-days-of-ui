/* Kindred particle field: grains hold the shape of the scene, a breeze peels them off and they re-form.
   startKindredField(canvas) starts it and returns a cleanup function. */
import { KINDRED_POINTS as DATA } from './kindred-points.js';

export function startKindredField(cv){


const raw=Uint8Array.from(atob(DATA),c=>c.charCodeAt(0));
const u=new Uint16Array(raw.buffer);const N=u.length/3;
const SRC_W=1376,SRC_H=768;
const ctx=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const D=1800,T=N+D;
const hx=new Float32Array(T),hy=new Float32Array(T),x=new Float32Array(T),y=new Float32Array(T),
 vx=new Float32Array(T),vy=new Float32Array(T),br=new Float32Array(T),ph=new Float32Array(T),
 life=new Float32Array(T),maxl=new Float32Array(T),fade=new Float32Array(T),rate=new Float32Array(T),big=new Uint8Array(T);
// state: life>0 = carried by the breeze; fade<1 = re-forming at home
for(let i=0;i<N;i++){const b=u[i*3+2]/65535;br[i]=b;ph[i]=Math.random()*6.283;fade[i]=1;
 rate[i]=(b>.75?.0011:b>.45?.0007:.0004);big[i]=Math.random()<(b>.7?.28:.08)?1:0}
for(let i=N;i<T;i++){br[i]=.3+Math.random()*.6;ph[i]=Math.random()*6.283;fade[i]=1;big[i]=Math.random()<.1?1:0}
let W=0,H=0,dpr=1,S=1,BW=0,BH=0,img,buf,acc;
function size(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();W=r.width;H=r.height;
 BW=Math.round(W*dpr);BH=Math.round(H*dpr);cv.width=BW;cv.height=BH;S=W/SRC_W;
 img=ctx.createImageData(BW,BH);buf=new Uint32Array(img.data.buffer);acc=new Float32Array(BW*BH);
 for(let i=0;i<N;i++){const nx=u[i*3]/65535*SRC_W*S,ny=u[i*3+1]/65535*SRC_H*S;const first=!hx[i]&&!hy[i];hx[i]=nx;hy[i]=ny;if(first||reduce){x[i]=nx;y[i]=ny}}
 for(let i=N;i<T;i++){if(!x[i]){x[i]=Math.random()*W;y[i]=H*(.15+Math.random()*.7)}}}
const m={x:-1e4,y:-1e4,px:-1e4,py:-1e4,vx:0,vy:0,v:0};
const onMove=e=>{const r=cv.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top};cv.addEventListener('pointermove',onMove);
const onLeave=()=>{m.x=m.y=-1e4};cv.addEventListener('pointerleave',onLeave);
addEventListener('resize',size);size();let raf=0,alive=true;
// breeze: a soft flow field blowing right and slightly up, with eddies
function wind(px,py,t,o){const k=S||1;
 const a=Math.sin(py*.011/k+t*.3)+.6*Math.sin((px*.006+py*.004)/k-t*.45)+.4*Math.sin(px*.017/k+t*.85);
 const b=Math.cos(px*.009/k-t*.35)+.5*Math.sin((py*.013-px*.005)/k+t*.55);
 o[0]=(1.15+.45*a)*k*.6;o[1]=(-.32+.42*b)*k*.6}
const w=[0,0];
function plot(px,py,v,bg){let ix=(px*dpr)|0,iy=(py*dpr)|0;if(ix<0||iy<0||ix>=BW-1||iy>=BH-1)return;const k=iy*BW+ix;acc[k]+=v;
 if(bg||dpr>1){acc[k+1]+=v*(bg?.9:.45);acc[k+BW]+=v*(bg?.9:.45);if(bg)acc[k+BW+1]+=v*.8}}
function frame(t){t*=.001;
 const dx0=m.x-m.px,dy0=m.y-m.py;const sp=Math.min(Math.hypot(dx0,dy0),80);m.v=m.v*.85+sp*.15;
 if(sp>.5){m.vx=m.vx*.7+dx0*.3;m.vy=m.vy*.7+dy0*.3}m.px=m.x;m.py=m.y;
 const R=60+m.v*1.8,R2=R*R;
 // gusts swell and ease
 const gust=.75+.45*Math.max(0,Math.sin(t*.25))**3+.15*Math.sin(t*1);
 acc.fill(0);
 for(let i=0;i<T;i++){
  let a;
  if(i<N){
   if(life[i]<=0){
    // anchored: tiny tremble in the breeze, chance to be lifted off
    const tx=hx[i]+Math.cos(t*.9+ph[i])*.7+gust*.6,ty=hy[i]+Math.sin(t*1.2+ph[i])*.7;
    vx[i]=(vx[i]+(tx-x[i])*.05)*.85;vy[i]=(vy[i]+(ty-y[i])*.05)*.85;
    if(!reduce&&Math.random()<rate[i]*gust){maxl[i]=life[i]=4+Math.random()*7;}
   }else{
    wind(x[i],y[i],t,w);const g=gust*(.55+.8*((ph[i]*7)%1));
    vx[i]+=(w[0]*g-vx[i])*.025;vy[i]+=(w[1]*g-vy[i])*.025;
    life[i]-=1/60;if(life[i]<=0){x[i]=hx[i];y[i]=hy[i];vx[i]=vy[i]=0;fade[i]=0}
   }
   if(fade[i]<1)fade[i]=Math.min(1,fade[i]+.008);
  }else{
   wind(x[i],y[i],t,w);vx[i]+=(w[0]*gust*.8-vx[i])*.02;vy[i]+=(w[1]*gust*.8-vy[i])*.02;
   if(x[i]>W+4){x[i]=-4;y[i]=H*(.1+Math.random()*.75)}if(y[i]<-4)y[i]=H*.85;if(y[i]>H+4)y[i]=0;
  }
  // cursor gust: blows grains along the swipe and lifts them off
  const dx=x[i]-m.x,dy=y[i]-m.y,d2=dx*dx+dy*dy;
  if(d2<R2){const d=Math.sqrt(d2)||1,f=1-d/R;vx[i]+=dx/d*f*1.6+m.vx*f*.12;vy[i]+=dy/d*f*1.6+m.vy*f*.12;
   if(i<N&&life[i]<=0&&Math.random()<f*.25){maxl[i]=life[i]=1.5+Math.random()*3}}
  x[i]+=vx[i];y[i]+=vy[i];
  let v=br[i]*fade[i];
  if(i<N&&life[i]>0){const p=life[i]/maxl[i];v*=p<.35?p/.35:1;v*=.95}
  else if(i>=N)v*=.35+.4*(.5+.5*Math.sin(t*1.5+ph[i]*5));
  if(v>.02)plot(x[i],y[i],v,big[i])}
 for(let k=0;k<acc.length;k++){const a2=acc[k];if(a2===0){buf[k]=0xff0e0e0e;continue}
  const c=Math.min(255,14+241*(a2>1?1:a2))|0;buf[k]=0xff000000|(c<<16)|(c<<8)|c}
 ctx.putImageData(img,0,0);
 if(!reduce&&alive)raf=requestAnimationFrame(frame)}
raf=requestAnimationFrame(frame);
return()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('resize',size);cv.removeEventListener('pointermove',onMove);cv.removeEventListener('pointerleave',onLeave)};

}
