(() => {
'use strict';
const canvas=document.getElementById('solarCanvas'),stage=document.getElementById('stage'),fall=document.getElementById('fallback');
let gl=null; try {gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});}catch(e){}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={explode:0,manualYaw:0,manualPitch:0};
let dirty=true;
window.solarScene={setExplode(v){state.explode=Math.max(0,Math.min(1,v));dirty=true},reset(){state.manualYaw=0;state.manualPitch=0;dirty=true}};
let pointer=null;
stage.addEventListener('pointerdown',e=>{if(e.isPrimary){pointer={x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId)}});
stage.addEventListener('pointermove',e=>{if(!pointer)return;state.manualYaw+= (e.clientX-pointer.x)*.008;state.manualPitch=Math.max(-1.15,Math.min(1.15,state.manualPitch+(e.clientY-pointer.y)*.007));pointer={x:e.clientX,y:e.clientY};dirty=true});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>stage.addEventListener(n,()=>pointer=null));
stage.addEventListener('touchstart',e=>{if(e.touches.length===2)pointer={x:(e.touches[0].clientX+e.touches[1].clientX)/2,y:(e.touches[0].clientY+e.touches[1].clientY)/2}}, {passive:true});
stage.addEventListener('touchmove',e=>{if(pointer&&e.touches.length===2){const x=(e.touches[0].clientX+e.touches[1].clientX)/2,y=(e.touches[0].clientY+e.touches[1].clientY)/2;state.manualYaw+=(x-pointer.x)*.01;state.manualPitch=Math.max(-1.15,Math.min(1.15,state.manualPitch+(y-pointer.y)*.01));pointer={x,y};dirty=true}}, {passive:true});
stage.addEventListener('touchend',()=>pointer=null,{passive:true});
if(!gl){
 canvas.hidden=true;fall.hidden=false;fall.innerHTML='<div class="css-model"><i class="css-layer css-glass"></i><i class="css-layer css-eva"></i><div class="css-layer css-cells"><div class="cell-array">'+Array.from({length:72},(_,i)=>'<i style="--cell:'+((i*7)%5)+'"></i>').join('')+'</div></div><i class="css-layer css-eva"></i><i class="css-layer css-back"><b></b></i></div>';
 const style=document.createElement('style');style.textContent='.fallback{height:78%;width:52%;perspective:900px}.css-model{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .12s}.css-layer{position:absolute;inset:0;border-radius:2px;border:2px solid #c9dcd8;box-shadow:0 4px 8px #0006;transition:transform .12s;display:block}.css-glass{background:linear-gradient(128deg,#baf5f20b 12%,#dff9ff16 32%,#e8fcff03 52%,#dff9ff11 75%,#d5fff512);border:1px solid #bad9d7;box-shadow:inset 0 0 8px #dff9ff18,0 2px 1px #dcebea38}.css-eva{background:#b2d3cc17;border:1px solid #b6d7c7bf}.css-cells{background:#182e3a;border:5px ridge #ccd6d7;padding:4px;box-shadow:1px 2px 0 #83989d,2px 4px 0 #526770,3px 6px 0 #283c43,4px 8px 4px #0005}.cell-array{display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(12,1fr);height:100%;gap:2px;background:#8794a1;border:1px solid #92aab7;isolation:isolate}.cell-array i{position:relative;overflow:hidden;display:block;clip-path:polygon(6% 0,94% 0,100% 8%,100% 92%,94% 100%,6% 100%,0 92%,0 8%);background:repeating-linear-gradient(0deg,transparent 0,transparent 6px,#a9c4d42d 6.2px,#a9c4d42d 7px),repeating-linear-gradient(90deg,transparent 0,transparent 22%,#c4d6e444 23%,transparent 24%,transparent 47%,#c4d6e477 49%,transparent 50%),linear-gradient(145deg,hsl(210 55% calc(15% + var(--cell)*1%)),#203851 65%,#153247)}.cell-array i:after{content:"";position:absolute;inset:0;background:linear-gradient(120deg,#ecf5ff0b,transparent 45%,#070d1a54)}.css-back{background:linear-gradient(135deg,#b6c5c7,#7d9094);border:4px ridge #d3ded9;box-shadow:3px 6px 0 #677b7c,4px 8px 3px #0005}.css-back b{position:absolute;left:43%;right:43%;top:37%;height:12%;background:#23383e;border:1px solid #82989c;border-radius:3px;box-shadow:0 2px 5px #0008}';document.head.append(style);
 const model=fall.firstElementChild,layers=[...model.children];
 function renderFallback(){if(dirty){model.style.transform='rotateX('+(-10+state.manualPitch*50)+'deg) rotateY('+(-28-state.explode*23+state.manualYaw*50)+'deg) rotateZ(-12deg)';layers.forEach((el,i)=>{let n=2-i,delay=Math.abs(n)*.10,p=Math.max(0,Math.min(1,(state.explode-delay)/(1-delay)));p=p*p*(3-2*p);el.style.transform='translate3d('+(n*12*p)+'px,'+(-n*5*p)+'px,'+(n*(5+65*p))+'px)'});dirty=false}requestAnimationFrame(renderFallback)}renderFallback();return;
}
const vs=`attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;
uniform mat4 uMVP;uniform mat4 uModel;varying vec3 vNormal;varying vec3 vColor;varying vec3 vPos;
void main(){vec4 p=uModel*vec4(aPosition,1.0);vPos=p.xyz;vNormal=normalize(mat3(uModel)*aNormal);vColor=aColor;gl_Position=uMVP*vec4(aPosition,1.0);}`;
const fs=`precision mediump float;varying vec3 vNormal;varying vec3 vColor;varying vec3 vPos;uniform float uAlpha;uniform float uShine;
void main(){vec3 n=normalize(vNormal);vec3 light=normalize(vec3(-.65,.85,1.5));vec3 fill=normalize(vec3(.9,-.4,.55));vec3 view=normalize(vec3(0.,0.,9.)-vPos);float d=max(dot(n,light),0.0);float f=max(dot(n,fill),0.0);float shine=pow(max(dot(n,normalize(light+view)),0.0),uShine);float rim=pow(1.0-abs(dot(n,view)),3.0);float band=pow(max(0.0,1.0-abs(vPos.x*.19+vPos.y*.22+.22)),5.0)*.12;vec3 base=vColor*(.48+d*.67+f*.22)+vec3(.37,.62,.55)*rim*.10+vec3(.85,.95,1.)*(shine*.33+band*.45);gl_FragColor=vec4(base,uAlpha);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc={};['aPosition','aNormal','aColor'].forEach(n=>loc[n]=gl.getAttribLocation(program,n));['uMVP','uModel','uAlpha','uShine'].forEach(n=>loc[n]=gl.getUniformLocation(program,n));
const ident=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){const c=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)c[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return c}
function tr(x,y,z){const m=ident();m[12]=x;m[13]=y;m[14]=z;return m}
function rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}
function ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])}
function rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])}
function persp(f,a,n,fz){const t=1/Math.tan(f/2),r=1/(n-fz);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(fz+n)*r,-1,0,0,2*fz*n*r,0])}
function color(hex){let v=parseInt(hex,16);return[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]}
function vertex(a,p,n,c){a.push(...p,...n,...c)}
function quad(a,p,q,r,s,n,c){[p,q,r,p,r,s].forEach(v=>vertex(a,v,n,c))}
function box(a,x,y,z,w,h,d,col){const c=color(col),l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,k=z-d/2,f=z+d/2;
quad(a,[l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1],c);
quad(a,[r,b,k],[l,b,k],[l,t,k],[r,t,k],[0,0,-1],c);
quad(a,[r,b,f],[r,b,k],[r,t,k],[r,t,f],[1,0,0],c);
quad(a,[l,b,k],[l,b,f],[l,t,f],[l,t,k],[-1,0,0],c);
quad(a,[l,t,f],[r,t,f],[r,t,k],[l,t,k],[0,1,0],c);
quad(a,[l,b,k],[r,b,k],[r,b,f],[l,b,f],[0,-1,0],c)}
function plane(a,x,y,z,w,h,col){let c=color(col),l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;quad(a,[l,b,z],[r,b,z],[r,t,z],[l,t,z],[0,0,1],c)}
function chamferCell(a,x,y,z,w,h,ch,col){const c=color(col),l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;const pts=[[l+ch,b],[r-ch,b],[r,b+ch],[r,t-ch],[r-ch,t],[l+ch,t],[l,t-ch],[l,b+ch]];for(let i=0;i<8;i++){vertex(a,[x,y,z],[0,0,1],c);vertex(a,[...pts[i],z],[0,0,1],c);vertex(a,[...pts[(i+1)%8],z],[0,0,1],c)}}
function mesh(a,z,offset,alpha=1,shine=40){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return {buffer:b,count:a.length/9,z,offset,alpha,shine}}
const meshes=[];const W=3.05,H=4.72;
let a=[];
box(a,0,0,0,W-.09,H-.09,.065,'a4b5b4');
for(let i=0;i<7;i++)box(a,-1.2+i*.4,0,-.035,.008,H-.16,.004,'8a9e9d');
box(a,0,.38,-.075,.63,.36,.11,'19272b');box(a,0,.38,-.138,.56,.29,.018,'25383c');
box(a,-.22,.15,-.09,.085,.19,.085,'182528');box(a,.22,.15,-.09,.085,.19,.085,'182528');
meshes.push(mesh(a,-.15,-1.55,1,40));
a=[];const rail=.09;
for(const x of [-W/2+rail/2,W/2-rail/2]){box(a,x,0,0,rail,H,.245,'b8c7c9');box(a,x,0,.132,rail+.012,H,.024,'e1e9e8');box(a,x+(x>0?-.037:.037),0,-.108,.035,H,.04,'7f9397');}
for(const y of [-H/2+rail/2,H/2-rail/2]){box(a,0,y,0,W-.15,rail,.245,'b8c7c9');box(a,0,y,.132,W-.13,rail+.012,.024,'e1e9e8');}
for(const x of [-W/2+.06,W/2-.06])for(const y of [-H/2+.25,H/2-.25])box(a,x,y,.147,.045,.028,.008,'687e81');
meshes.push(mesh(a,0,-1.55,1,72));
a=[];box(a,0,0,0,W-.145,H-.145,.022,'b1d3c8');meshes.push(mesh(a,-.079,-.68,.52,55));
a=[];box(a,0,0,0,W-.17,H-.17,.035,'142d39');const nx=6,ny=12,iw=W-.26,ih=H-.26,cw=iw/nx,ch=ih/ny;
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=-iw/2+cw*(i+.5),y=-ih/2+ch*(j+.5);const cn=['123251','15395c','163752','183854','123450','15354e'][(i*3+j*5)%6];let w=cw-.019,h=ch-.021;chamferCell(a,x,y,.024,w,h,.024,cn);for(let k=1;k<=7;k++)plane(a,x,y-h/2+h*k/8,.025,w-.023,.0023,'5d7e95');for(let k=1;k<=4;k++)plane(a,x-w/2+w*k/5,y,.026,.0032,h-.020,'94a7b6');plane(a,x,y+h*.34,.026,w-.02,.0026,'718fa4');}
for(let i=0;i<=nx;i++)plane(a,-iw/2+cw*i,0,.027,.007,ih,'536f86');
for(let j=0;j<=ny;j++)plane(a,0,-ih/2+ch*j,.027,iw,.004,'7891a0');
meshes.push(mesh(a,.001,0,1,80));
a=[];box(a,0,0,0,W-.15,H-.15,.026,'d7f0e9');meshes.push(mesh(a,.064,.83,.22,75));
a=[];box(a,0,0,0,W-.118,H-.118,.044,'9acaca');meshes.push(mesh(a,.105,1.68,.13,100));
a=[];for(const x of [-W/2+.064,W/2-.064])box(a,x,0,0,.012,H-.13,.045,'c4e4df');for(const y of [-H/2+.064,H/2-.064])box(a,0,y,0,W-.13,.012,.045,'b6ddd6');meshes.push(mesh(a,.105,1.68,.7,90));
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
let e=0,yaw=-.56,pitch=.24,roll=-.19,visible=true;
if('IntersectionObserver' in window)new IntersectionObserver(v=>{visible=v[0].isIntersecting;if(visible)dirty=true},{threshold:0}).observe(stage);
new ResizeObserver(()=>dirty=true).observe(stage);
function spread(m){const delay=Math.min(.25,Math.abs(m.offset)*.12);let p=Math.max(0,Math.min(1,(e-delay)/(1-delay)));return p*p*(3-2*p)}
function draw(m,base,pv){const p=spread(m),model=mul(base,tr(m.offset*.16*p,-m.offset*.07*p,m.z+m.offset*p));gl.uniformMatrix4fv(loc.uModel,false,model);gl.uniformMatrix4fv(loc.uMVP,false,mul(pv,model));gl.uniform1f(loc.uAlpha,m.alpha);gl.uniform1f(loc.uShine,m.shine);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(const [i,n] of ['aPosition','aNormal','aColor'].entries()){gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],3,gl.FLOAT,false,36,i*12)}gl.drawArrays(gl.TRIANGLES,0,m.count)}
function render(){requestAnimationFrame(render);if(!visible)return;const aimE=state.explode,aimY=-.56-.34*aimE+state.manualYaw,aimP=.24+.10*aimE+state.manualPitch;const smooth=reduced?1:.10;let moving=Math.abs(aimE-e)+Math.abs(aimY-yaw)+Math.abs(aimP-pitch)>.0005;if(!dirty&&!moving)return;e+=(aimE-e)*smooth;yaw+=(aimY-yaw)*smooth;pitch+=(aimP-pitch)*smooth;dirty=false;
 const rect=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);const w=Math.max(1,Math.floor(rect.width*dpr)),h=Math.max(1,Math.floor(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const aspect=w/h,dist=(aspect<.88?9.1+(1/aspect-1.13)*2:8.7)+e*.40;const pv=mul(persp(.72,aspect,.1,50),tr(0,0,-dist));const base=mul(mul(ry(yaw),rx(pitch)),rz(roll+e*.07));
 gl.depthMask(true);meshes.filter(m=>m.alpha===1).forEach(m=>draw(m,base,pv));gl.depthMask(false);let trans=meshes.filter(m=>m.alpha<1).sort((a,b)=>(a.z+a.offset*spread(a)-b.z-b.offset*spread(b))*Math.sign(Math.cos(yaw)));trans.forEach(m=>draw(m,base,pv));gl.depthMask(true);
}
render();
})();
