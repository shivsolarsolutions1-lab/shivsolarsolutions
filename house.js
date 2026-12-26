(()=>{
'use strict';
const canvas=document.getElementById('houseCanvas'),stage=document.getElementById('houseStage');
if(!canvas||!stage)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const steps=[...document.querySelectorAll('[data-energy]')],status=document.getElementById('houseStatus'),section=document.getElementById('energy');
const labels={en:['Sunlight reaches the panels','DC electricity reaches the inverter','AC electricity powers the home'],gu:['સૂર્યપ્રકાશ પેનલ સુધી પહોંચે છે','DC વીજળી ઇન્વર્ટર સુધી પહોંચે છે','AC વીજળી ઘરને ઊર્જા આપે છે']};
let active=0,lang=document.documentElement.lang==='gu'?'gu':'en',yaw=-.60,pitch=.50,targetYaw=yaw,targetPitch=pitch,drag=null,visible=true,dirty=true,manualAt=null;
const faces=[];let roofPart=0;
const v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const len=Math.hypot(...a)||1;return a.map(n=>n/len)},avg=pts=>pts.reduce((a,p)=>add(a,p),[0,0,0]).map(n=>n/pts.length);
function poly(pts,col,opt={}){const normal=opt.normal||unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));faces.push({pts,col,normal,sort:opt.sort||null,bias:opt.bias||0,stroke:opt.stroke||null,unlit:opt.unlit||false,double:opt.double||false,roofPart})}
function box(x,y,z,w,h,d,col,opts={}){const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;poly([v(l,b,f),v(r,b,f),v(r,t,f),v(l,t,f)],opts.front||col,{normal:v(0,0,1),stroke:opts.stroke});poly([v(r,b,k),v(l,b,k),v(l,t,k),v(r,t,k)],opts.back||col,{normal:v(0,0,-1)});poly([v(r,b,f),v(r,b,k),v(r,t,k),v(r,t,f)],opts.right||col,{normal:v(1,0,0),stroke:opts.stroke});poly([v(l,b,k),v(l,b,f),v(l,t,f),v(l,t,k)],opts.left||col,{normal:v(-1,0,0)});poly([v(l,t,f),v(r,t,f),v(r,t,k),v(l,t,k)],opts.top||col,{normal:v(0,1,0),stroke:opts.stroke});poly([v(l,b,k),v(r,b,k),v(r,b,f),v(l,b,f)],col,{normal:v(0,-1,0)})}
const frontCenter=v(0,1.58,1.50),rightCenter=v(2.05,1.58,0),backCenter=v(0,1.58,-1.50),leftCenter=v(-2.05,1.58,0);
function front(x,y,w,h,c,bias=.015,z=1.515){poly([v(x-w/2,y-h/2,z),v(x+w/2,y-h/2,z),v(x+w/2,y+h/2,z),v(x-w/2,y+h/2,z)],c,{normal:v(0,0,1),sort:frontCenter,bias})}
function side(z,y,w,h,c,bias=.015,x=2.065){poly([v(x,y-h/2,z+w/2),v(x,y-h/2,z-w/2),v(x,y+h/2,z-w/2),v(x,y+h/2,z+w/2)],c,{normal:v(1,0,0),sort:rightCenter,bias})}
function back(x,y,w,h,c,bias=.015,z=-1.515){poly([v(x+w/2,y-h/2,z),v(x-w/2,y-h/2,z),v(x-w/2,y+h/2,z),v(x+w/2,y+h/2,z)],c,{normal:v(0,0,-1),sort:backCenter,bias})}
function left(z,y,w,h,c,bias=.015,x=-2.065){poly([v(x,y-h/2,z-w/2),v(x,y-h/2,z+w/2),v(x,y+h/2,z+w/2),v(x,y+h/2,z-w/2)],c,{normal:v(-1,0,0),sort:leftCenter,bias})}
box(0,.06,0,5.9,.12,4.5,'#a6bed4',{top:'#e4edf5',front:'#91a7c2'});
box(0,.18,0,5.55,.12,4.16,'#d7e4ed',{top:'#dae7f1'});
box(0,.26,0,4.48,.13,3.4,'#f2f6fb',{top:'#edf4f8'});
box(.83,.22,1.99,1.23,.05,.6,'#c1d4e3',{top:'#ecf1f4'});
box(.83,.30,1.75,1.23,.11,.32,'#aabed0',{top:'#dee6ec'});
box(0,1.47,0,4.1,2.31,3.0,'#e4eaf0',{front:'#f8f8f7',right:'#cedbec',back:'#e8edf4',left:'#dce7f1'});
box(0,2.67,0,4.45,.25,3.34,'#d9e4ee',{front:'#f7faff',top:'#f8fbfe',right:'#b5c9de'});
box(0,2.826,0,4.2,.063,3.09,'#b9ccdc',{top:'#d6e4ef'});
front(-1.23,1.48,.89,1.34,'#dde6ec');front(-1.23,1.49,.78,1.22,'#304d72',.023);
front(-1.23,1.49,.69,1.13,'#80a5c0',.028);front(-1.23,1.49,.026,1.13,'#dceaf2',.034);front(-1.23,1.46,.68,.029,'#dceaf2',.034);
front(-.18,1.49,.82,1.34,'#dce7ef');front(-.18,1.49,.71,1.19,'#1e436c',.025);front(-.18,1.49,.63,1.10,'#759fbd',.033);front(-.18,1.49,.025,1.1,'#dceaf2',.039);
front(.94,1.35,1.0,1.83,'#c5d1df',.021);front(.94,1.32,.82,1.75,'#1a3656',.028);front(.94,1.32,.67,1.59,'#315377',.035);front(1.19,1.31,.026,.24,'#d5ba77',.045);
front(1.67,1.40,.36,2.02,'#d6dfe7',.012);
for(let i=0;i<5;i++)front(1.50+i*.07,1.40,.023,1.96,'#b6c9db',.020);
front(0,2.24,3.99,.035,'#c8d5e2',.016);
side(-.56,1.58,1.03,.98,'#c9d7e7');side(-.56,1.58,.88,.84,'#305271',.025);side(-.56,1.58,.80,.75,'#82a7c5',.03);side(-.56,1.58,.025,.75,'#e1edf7',.037);
back(-.8,1.55,1.3,1.05,'#386086');back(-.8,1.55,1.13,.88,'#8fb1cb',.025);back(-.8,1.55,.028,.88,'#dceaf2',.03);left(0,1.5,1.16,1.1,'#3b5b7b');left(0,1.5,.99,.94,'#8baecb',.025);
const roofY=z=>2.96+(1.03-z)*.32;roofPart=1;
for(const x of [-1.7,-.58,.58,1.7]){for(const z of [-1.02,.85]){let top=roofY(z)-.03;box(x,(top+2.86)/2,z,.08,top-2.86,.08,'#758ea8',{top:'#b9ccd9'})}}
roofPart=2;const panelPlane=(x0,x1,z0,z1,offset=0)=>[v(x0,roofY(z0)+offset,z0),v(x1,roofY(z0)+offset,z0),v(x1,roofY(z1)+offset,z1),v(x0,roofY(z1)+offset,z1)];
const panelNormal=unit([0,1,.32]);
const xStart=-1.72,zStart=-1.20,cols=3,rows=2,ww=1.12,dd=1.02;
for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
 const x=xStart+col*1.16,z=zStart+row*1.08,x1=x+ww,z1=z+dd,sort=avg(panelPlane(x,x1,z,z1));
 poly(panelPlane(x,x1,z,z1),'#9cafc4',{normal:panelNormal,sort,bias:.010});
 poly(panelPlane(x+.033,x1-.033,z+.033,z1-.033,.012),'#203d66',{normal:panelNormal,sort,bias:.022});
 let cw=(ww-.075)/6,cd=(dd-.075)/6;
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  let xx=x+.038+i*cw,zz=z+.038+j*cd;
  poly(panelPlane(xx+.004,xx+cw-.009,zz+.004,zz+cd-.009,.017),['#153969','#1c4776','#204a76','#244d77'][(i+j+row+col)%4],{normal:panelNormal,sort,bias:.032});
 }
 for(let i=1;i<6;i++){let xx=x+.038+cw*i;poly(panelPlane(xx-.003,xx+.003,z+.04,z1-.04,.022),'#7995b3',{normal:panelNormal,sort,bias:.04})}
 for(let j=1;j<6;j++){let zz=z+.038+cd*j;poly(panelPlane(x+.04,x1-.04,zz-.003,zz+.003,.022),'#819fbc',{normal:panelNormal,sort,bias:.04})}
}
roofPart=0;
side(.75,1.39,.53,.68,'#a7bbd0',.07,2.077);
side(.75,1.41,.46,.59,'#f7fbff',.082,2.081);
side(.75,1.5,.29,.12,'#1d446f',.091,2.09);
side(.75,1.5,.16,.044,'#a3d1ff',.12,2.095);
side(.75,1.16,.26,.045,'#768ca7',.10,2.1);
side(.75,1.05,.026,.19,'#657b92',.09,2.08);
side(.75,.91,.05,.13,'#7c91a5',.09,2.08);
box(-2.01,.49,1.52,.43,.36,.42,'#bacddc',{top:'#f8fafb'});
box(-2.01,.75,1.52,.26,.20,.27,'#7599ae',{top:'#a2bac9'});
box(-2.01,.91,1.52,.36,.18,.36,'#4e8a79',{top:'#73a592'});
function shade(hex,k){const c=parseInt(hex.slice(1),16);return 'rgb('+[c>>16&255,c>>8&255,c&255].map(n=>Math.round(Math.max(0,Math.min(255,n*k)))).join(',')+')'}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let w=1,h=1,scale=1,cs=1,sn=0,cp=1,sp=0,lastFrame=0;
function rotate(p){const a=cs*p[0]+sn*p[2],z=-sn*p[0]+cs*p[2];return [a,cp*(p[1]-1.55)-sp*z,sp*(p[1]-1.55)+cp*z]}
function normalCamera(n){const x=cs*n[0]+sn*n[2],z=-sn*n[0]+cs*n[2];return [x,cp*n[1]-sp*z,sp*n[1]+cp*z]}
function project(p){const q=rotate(p);return [w/2+q[0]*scale,h*.52-q[1]*scale,q[2]]}
function drawFace(f){const n=normalCamera(f.normal);if(n[2]<.001&&!f.double)return;const pts=f.pts.map(project),light=unit([-.48,.92,.68]),illum=f.unlit?1:.82+Math.max(0,dot(f.normal,light))*.18;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=shade(f.col,illum);ctx.fill();if(f.stroke){ctx.strokeStyle=f.stroke;ctx.lineWidth=.65;ctx.stroke()}}
function line(path,col,width,dashes=[]){ctx.beginPath();path.forEach((v,i)=>{let p=project(v);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dashes);ctx.stroke();ctx.setLineDash([])}
function pulse(path,t,color){const ps=path.map(project),dist=[];let full=0;for(let i=1;i<ps.length;i++){let d=Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);full+=d;dist.push(d)}
 for(let k=0;k<2;k++){let s=full*((t*.0005+k*.5)%1),i=0;while(s>dist[i]&&i<dist.length-1){s-=dist[i];i++}let r=dist[i]?s/dist[i]:0,x=ps[i][0]+(ps[i+1][0]-ps[i][0])*r,y=ps[i][1]+(ps[i+1][1]-ps[i][1])*r;ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillStyle='#fff6ca';ctx.fill();ctx.shadowBlur=0}
}
function tag(p,text,dx,dy,color){const [x,y]=project(p);ctx.font='bold 11px Arial';const tw=ctx.measureText(text).width;const X=clamp(x+dx,10,w-tw-28),Y=clamp(y+dy,12,h-27);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X+6,Y+11);ctx.strokeStyle=color+'88';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#ffffff';ctx.strokeStyle='#c0d3eb';ctx.lineWidth=1;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(X,Y,tw+18,24,5);else ctx.rect(X,Y,tw+18,24);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.fillText(text,X+9,Y+16);}
const sun=v(-2.65,4.13,-.65),panel=v(-.1,roofY(-.24)+.08,-.24),inverter=v(2.11,1.50,.75);
const dc=[v(1.63,roofY(.83)+.06,.83),v(2.04,2.81,.83),v(2.12,2.26,.83),v(2.12,1.62,.75),inverter];
const ac=[inverter,v(2.13,.96,.75),v(2.13,.81,1.39),v(1.96,.81,1.59),v(.94,.81,1.60),v(.94,1.52,1.60)];
function render(t){requestAnimationFrame(render);if(!visible)return;
 const moving=Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.0005;if(!dirty&&!moving&&reduced)return;if(!dirty&&!moving&&t-lastFrame<32)return;lastFrame=t;
 yaw+=(targetYaw-yaw)*(reduced?1:.12);pitch+=(targetPitch-pitch)*(reduced?1:.12);dirty=false;
 const rect=stage.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);const ww=Math.max(1,Math.round(rect.width*dpr)),hh=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh}w=rect.width;h=rect.height;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 cs=Math.cos(yaw);sn=Math.sin(yaw);cp=Math.cos(pitch);sp=Math.sin(pitch);scale=Math.min(w/8.3,h/6.75);
 const ground=project([0,0,0]);ctx.save();ctx.translate(ground[0],ground[1]+scale*.22);ctx.scale(1,.27);const g=ctx.createRadialGradient(0,0,scale*.3,0,0,scale*3.75);g.addColorStop(0,'#294a764d');g.addColorStop(.65,'#42668c17');g.addColorStop(1,'#456f9b00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,scale*3.75,0,Math.PI*2);ctx.fill();ctx.restore();
 const sorted=faces.map(f=>({f,depth:rotate(f.sort||avg(f.pts))[2]+f.bias})).sort((a,b)=>a.depth-b.depth);sorted.filter(a=>a.f.roofPart===0).forEach(a=>drawFace(a.f));sorted.filter(a=>a.f.roofPart===1).forEach(a=>drawFace(a.f));sorted.filter(a=>a.f.roofPart===2).forEach(a=>drawFace(a.f));
 const [sx,sy]=project(sun);let r=scale*.22;let halo=ctx.createRadialGradient(sx,sy,r*.5,sx,sy,r*3.4);halo.addColorStop(0,'#ffc54ebb');halo.addColorStop(1,'#ffc54e00');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(sx,sy,r*3.4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffc043';ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f4ad30';ctx.lineWidth=1.5;for(let i=0;i<8;i++){let a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(sx+Math.cos(a)*r*1.44,sy+Math.sin(a)*r*1.44);ctx.lineTo(sx+Math.cos(a)*r*1.91,sy+Math.sin(a)*r*1.91);ctx.stroke()}
 const paths=[[sun,panel],[sun,v(-1.3,roofY(-.5)+.05,-.5)],[sun,v(1.2,roofY(-.6)+.05,-.6)]];
 paths.forEach(p=>{line(p,active===0?'#dd9b18':'#dfb66c66',active===0?1.8:1.1,[5,5]);if(active===0&&!reduced)pulse(p,t,'#f2ab18')});
 line(dc,active===1?'#f3a51c':'#7397c688',active===1?3:1.6,active===1?[]:[4,4]);line(ac,active===2?'#f3a51c':'#7397c688',active===2?3:1.6,active===2?[]:[4,4]);
 if(active===1&&!reduced)pulse(dc,t,'#f2ab18');if(active===2&&!reduced)pulse(ac,t,'#f2ab18');
 if(active===0)tag(panel,lang==='gu'?'સોલાર પેનલ':'PV panels',18,-30,'#1e4e8c');else if(active===1)tag(inverter,lang==='gu'?'ઇન્વર્ટર':'DC → AC',18,-35,'#1e4e8c');else tag(ac.at(-1),lang==='gu'?'ઘરમાં વીજળી':'AC to home',-82,20,'#1e4e8c');
}
function select(index,manual=false){if(!Number.isInteger(index)||index<0||index>2)return;active=index;steps.forEach((s,i)=>{s.classList.toggle('selected',i===active);s.setAttribute('aria-pressed',String(i===active))});status.textContent=labels[lang][active];dirty=true;if(manual)manualAt=scrollY}
steps.forEach((s,i)=>s.addEventListener('click',()=>select(i,true)));
document.getElementById('houseLeft').addEventListener('click',()=>{targetYaw-=.58;manualAt=scrollY;dirty=true});
document.getElementById('houseRight').addEventListener('click',()=>{targetYaw+=.58;manualAt=scrollY;dirty=true});
document.getElementById('houseReset').addEventListener('click',()=>{targetYaw=-.60;targetPitch=.50;manualAt=scrollY;dirty=true});
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;drag={x:e.clientX,y:e.clientY};manualAt=scrollY;stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;targetYaw+= (e.clientX-drag.x)*.009;targetPitch=clamp(targetPitch+(e.clientY-drag.y)*.005,.20,.86);drag={x:e.clientX,y:e.clientY};dirty=true});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>stage.addEventListener(n,()=>drag=null));
addEventListener('solar-language',e=>{lang=e.detail==='gu'?'gu':'en';select(active)});
let pending=false;function update(){pending=false;const r=section.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0){manualAt=null;return;}if(manualAt!==null)return;const p=clamp((innerHeight*.20-r.top)/Math.max(1,r.height*.60),0,1);select(p>.66?2:p>.32?1:0)}
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(update)}},{passive:true});
if('ResizeObserver'in window)new ResizeObserver(()=>dirty=true).observe(stage);if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;dirty=true}).observe(stage);
select(0);requestAnimationFrame(render);
const photo=document.querySelector('.roof-photo');if(photo&&!reduced&&matchMedia('(pointer:fine)').matches){photo.addEventListener('pointermove',e=>{const r=photo.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;photo.style.transform='perspective(1000px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg)'});photo.addEventListener('pointerleave',()=>photo.style.transform='')}
})();
