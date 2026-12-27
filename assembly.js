(()=>{
'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let items=[],frame=0,layoutDirty=true,enabled=false;
const groups=[
 ['.energy-intro > *',-1,'heading'],
 ['.house-view',-1,'machine'],
 ['.energy-steps .energy-step',1,'panel'],
 ['.energy-steps > .primary',1,'action'],
 ['.section-top > *',-1,'heading'],
 ['.roof-photo',-1,'machine'],
 ['.service-list > .service',1,'panel'],
 ['.saving-copy > *',-1,'heading'],
 ['.calculator',1,'machine'],
 ['.process-grid > article',0,'tile'],
 ['.local-intro > *',-1,'heading'],
 ['.local-card',-1,'machine'],
 ['.faq-list > h3',1,'heading'],
 ['.faq-list > details',1,'panel'],
 ['.seo-library .container > h2',-1,'heading'],
 ['.seo-library .seo-library-intro',1,'heading'],
 ['.seo-guide-card',0,'tile'],
 ['.contact-grid > div > *',-1,'heading'],
 ['.contact-grid .enquiry',1,'machine'],
 ['.founder-portrait',-1,'machine'],
 ['.founder-copy > *',1,'heading'],
 ['.footer-inner > *',0,'action']
];
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=p=>p*p*(3-2*p);
function collect(){
 const set=new Set();items=[];
 groups.forEach(([sel,direction,type])=>Array.from(document.querySelectorAll(sel)).forEach((el,i)=>{
  if(set.has(el))return;set.add(el);
  const side=direction||((i%2===0)?-1:1);
  const strength={heading:.75,machine:1.20,panel:1.0,tile:1.05,action:.65}[type]||1;
  const delay=(type==='tile'||type==='panel')?Math.min(i,3)*.055:(type==='heading'?Math.min(i,3)*.022:0);
  el.classList.add('assembly-item');
  items.push({el,side,strength,delay,top:0,height:0,last:null});
 }));
 layoutDirty=true;
}
function offset(el){let n=el,sum=0;while(n){sum+=n.offsetTop||0;n=n.offsetParent}return sum}
function layout(){
 for(const it of items){it.top=offset(it.el);it.height=it.el.offsetHeight;it.last=null}
 layoutDirty=false;
}
function render(){
 frame=0;
 const y=scrollY||0,h=innerHeight||700,docHeight=Math.max(root.scrollHeight,document.body.scrollHeight),bottom=Math.max(0,docHeight-(y+h));
 root.style.setProperty('--page-progress',String(clamp(y/Math.max(1,docHeight-h))));
 if(!enabled||reduced.matches)return;
 if(layoutDirty)layout();
 const compact=innerWidth<760,travel=compact?.58:1;
 for(const it of items){
   const distance=it.top-y;
   const start=h+Math.min(64,h*.1);
   const end=h*.48+Math.min(it.height,260)*.035;
   let q=clamp((start-distance)/Math.max(1,start-end));
   q=clamp((q-it.delay)/(1-it.delay));
   if(bottom<130&&distance<h+50&&distance+it.height>0)q=Math.max(q,1-bottom/130);
   if(it.el.contains(document.activeElement))q=1;
   const e=smooth(q),remaining=1-e;
   const rounded=Math.round(e*1000);
   if(rounded===it.last)continue;it.last=rounded;
   const s=it.el.style,side=it.side,str=it.strength;
   s.setProperty('--fly-x',(side*remaining*154*str*travel).toFixed(1)+'px');
   s.setProperty('--fly-y',(remaining*92*str*travel).toFixed(1)+'px');
   s.setProperty('--fly-z',(-remaining*180*str).toFixed(1)+'px');
   s.setProperty('--fly-angle',(side*remaining*20*str*travel).toFixed(2)+'deg');
   s.setProperty('--fly-scale',(1-remaining*.12*str).toFixed(4));
   s.setProperty('--fly-opacity',(0.14+e*.86).toFixed(3));
   it.el.classList.toggle('in-flight',q>.01&&q<.995);
 }
}
function schedule(remeasure=false){if(remeasure)layoutDirty=true;if(!frame)frame=requestAnimationFrame(render)}
function sync(){
 enabled=!reduced.matches;
 if(enabled){collect();layout();render();root.classList.add('motion-ready')}
 else{root.classList.remove('motion-ready');for(const it of items)it.el.classList.remove('in-flight')}
}
sync();
addEventListener('scroll',()=>schedule(),{passive:true});
addEventListener('resize',()=>schedule(true),{passive:true});
addEventListener('solar-language',()=>schedule(true));
document.addEventListener('toggle',()=>schedule(true),true);
document.addEventListener('focusin',()=>schedule());
if('ResizeObserver'in window)new ResizeObserver(()=>schedule(true)).observe(document.body);
if(reduced.addEventListener)reduced.addEventListener('change',()=>{sync();schedule(true)});
else reduced.addListener(()=>{sync();schedule(true)});
})();
