'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../work/index.html'),'utf8');
function extract(from,to,include=false){const a=src.indexOf(from),b=src.indexOf(to,a+from.length);assert.ok(a>=0&&b>a,'Нет блока: '+from);return src.slice(a,b+(include?to.length:0));}
const G=9.81;
function near(x,y,eps,msg){assert.ok(Math.abs(x-y)<=eps,msg+': '+x+' против '+y);}

// 1. Баллистическое ядро
const core=vm.runInNewContext(extract('// BALLISTICS37>','// <BALLISTICS37')+extract('function dragK36(kg){','}',true)+'\n({body37,advance37,predict37,dragK36});',{G,Math});
const {body37,advance37,predict37,dragK36}=core;
const flat=()=>.5;
function plane(y,speed,fy,sink=0){const fh=Math.sqrt(1-fy*fy);return {pos:{x:0,y,z:0},forward:{x:0,y:fy,z:-fh},speed,sink,grounded:false};}
const h=1000,tA=Math.sqrt(2*h/G);
let a=plane(1002.1,100,0),b=predict37(body37(a),0,flat);
assert.ok(b.landed);near(b.t,tA,.01,'время падения, вакуум');near(-b.pz,100*tA,.5,'дальность, вакуум');
a=plane(1002.1,100,0,25);b=predict37(body37(a),0,flat);
let vy=-25,tV=(vy+Math.sqrt(vy*vy+2*G*h))/G;
near(b.t,tV,.01,'время, проседание 25 м/с');near(-b.pz,100*tV,.5,'дальность, проседание');assert.ok(b.t<tA-1,'вертикальная скорость не учтена');
const sn=Math.sin(.17),cs=Math.cos(.17);
a=plane(1002.1,100,sn);b=predict37(body37(a),0,flat);
vy=100*sn;tV=(vy+Math.sqrt(vy*vy+2*G*h))/G;
near(b.t,tV,.01,'время, набор высоты');near(-b.pz,100*cs*tV,.5,'дальность, набор высоты');

// 2. Сопротивление: сравнение с эталоном мелким шагом 0,1 мс
function ref(p,k){let px=p.pos.x,py=p.pos.y-1.6,pz=p.pos.z,vx=p.forward.x*p.speed,vy=p.forward.y*p.speed-p.sink,vz=p.forward.z*p.speed,t=0;const d=1e-4;
 while(py>.5){const s=Math.hypot(vx,vy,vz);vx-=k*s*vx*d;vy-=(k*s*vy+G)*d;vz-=k*s*vz*d;px+=vx*d;py+=vy*d;pz+=vz*d;t+=d;}return {px,pz,t};}
const k=dragK36(250);a=plane(3002.1,120,-.05,8);b=predict37(body37(a),k,flat);const r=ref(a,k);
near(b.pz,r.pz,1,'дальность с сопротивлением');near(b.t,r.t,.02,'время с сопротивлением');
const vac=predict37(body37(a),0,flat);assert.ok(Math.abs(vac.pz)-Math.abs(b.pz)>5,'сопротивление не уменьшает дальность');

// 3. Прицел и реальный полёт бомбы совпадают при любом FPS и рельефе
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hills=(x,z)=>120+80*Math.sin(x/170)+60*Math.cos(z/230)+.5;
for(const [y,sp,fy,sink] of [[900,90,0,0],[1600,140,-.2,12],[2500,110,.1,3],[400,160,-.35,30]]){
 const p=plane(y,sp,fy,sink),fh=Math.sqrt(1-fy*fy);p.forward.x=.6*fh;p.forward.z=-.8*fh;
 const pr=predict37(body37(p),k,hills),fl=body37(p);let n=0;
 while(!advance37(fl,k,.008+rnd()*.045,hills))assert.ok(++n<20000,'бомба не упала');
 assert.ok(pr.landed,'прицел не нашёл землю');
 near(fl.px,pr.px,1e-6,'X прицел/полёт');near(fl.pz,pr.pz,1e-6,'Z прицел/полёт');near(fl.t,pr.t,1e-9,'время прицел/полёт');
 near(fl.py,hills(fl.px,fl.pz),.3,'точка касания на рельефе');
}

// 4. Игра использует общее ядро
const w=extract('const WEAPONS34=(()=>{','\n})();');
assert.ok(w.includes('b37=body37(a)')&&w.includes('it37.b=b37'),'сброс не использует общую баллистику');
assert.ok(w.includes('advance37(it.b,it.k,dt,gnd37)'),'полёт бомбы не использует общую баллистику');
assert.ok(w.includes('predict37(b,st?st.k:dragK36(100),gnd37)'),'прицел не использует общую баллистику');
assert.ok(!w.includes('multiplyScalar(Math.max(0,1-it.k'),'остался старый интегратор');

// 5. FOV прицела
const vec=()=>({y:0,copy(){return this;},set(){return this;},lengthSq(){return 1;},normalize(){return this;},add(){return this;}});
let updates=0;
const camera={fov:63,position:vec(),up:vec(),lookAt(){},updateMatrixWorld(){},updateProjectionMatrix(){updates++;}};
const env={camera,mode:'battle',st:{loadout:{sight:true},bombs:2},aimMode:true,fov36:0,items:[],cockpit:{},UP:vec(),fw36:vec(),sky:{position:vec()},sightEl:{style:{}},sightBtn:{style:{},setAttribute(){}},dropBtn:null,rocketBtn:null,dataEl36:null,$:()=>({classList:{toggle(){},remove(){}}}),aimPoint:()=>({x:0,y:0,z:-1,t:1,vh:100,vy:0})};
const {cameraView,reset}=vm.runInNewContext(extract(' function cameraView(a){',' function cancelAim()')+extract(' function reset(){\n  for(const it of items)',' return {update,reset,drop,launch,aimPoint')+'\n({cameraView,reset});',env);
const pl={alive:true,grounded:false,model:{root:{}},pos:vec(),forward:{x:0,z:-1}};
cameraView(pl);assert.equal(camera.fov,18);cameraView(pl);assert.equal(updates,1);
env.aimMode=false;cameraView(pl);assert.equal(camera.fov,63);
env.aimMode=true;cameraView(pl);env.st.bombs=0;cameraView(pl);assert.equal(camera.fov,63);assert.equal(env.aimMode,false);
env.st.bombs=1;camera.fov=54;env.aimMode=true;cameraView(pl);reset();assert.equal(camera.fov,54);

console.log('OK: баллистика (вакуум, проседание, набор, сопротивление), прицел = полёт бомбы при любом FPS, FOV 18°.');
