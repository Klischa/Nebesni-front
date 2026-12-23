'use strict';
// SF37: единая баллистика бомбы и прицела: вертикальная скорость самолёта, сопротивление, RK2.
const fs=require('fs');
const file=process.argv[2];
if(!file)throw new Error('Использование: node sf37_ballistics.cjs work/index.html');
let s=fs.readFileSync(file,'utf8');
if(s.includes('// BALLISTICS37>')){console.log('BALLISTICS37 уже применён, изменений нет');process.exit(0);}
function rep(a,b,label){const n=s.split(a).length-1;if(n!==1)throw new Error(label+': найдено совпадений '+n);s=s.replace(a,()=>b);}
function span(a,z,b,label){const i=s.indexOf(a);if(i<0||s.indexOf(a,i+1)>=0)throw new Error(label+': начало не найдено или не уникально');const j=s.indexOf(z,i);if(j<0)throw new Error(label+': конец не найден');s=s.slice(0,i)+b+s.slice(j+z.length);}

const CORE=` // BALLISTICS37>
 // Общая баллистика бомбы и прицела: a = -k*|v|*v - g, метод средней точки (RK2),
 // фиксированный шаг H37 (не зависит от FPS), касание земли интерполируется между шагами.
 const H37=.02,MAXT37=90,A37=[0,0,0];
 function accel37(k,vx,vy,vz){const d=k*Math.hypot(vx,vy,vz);A37[0]=-d*vx;A37[1]=-d*vy-G;A37[2]=-d*vz;}
 function step37(b,k){
  accel37(k,b.vx,b.vy,b.vz);
  const h=H37*.5,mx=b.vx+A37[0]*h,my=b.vy+A37[1]*h,mz=b.vz+A37[2]*h;
  accel37(k,mx,my,mz);
  b.px+=mx*H37;b.py+=my*H37;b.pz+=mz*H37;
  b.vx+=A37[0]*H37;b.vy+=A37[1]*H37;b.vz+=A37[2]*H37;b.t+=H37;
 }
 function land37(b,ox,oy,oz,oh,nh){
  const f=oh>0?oh/(oh-nh):0;
  b.px=ox+(b.px-ox)*f;b.py=oy+(b.py-oy)*f;b.pz=oz+(b.pz-oz)*f;b.t-=H37*(1-f);b.acc=0;b.landed=true;
 }
 // Начальное состояние бомбы: скорость самолёта вместе с вертикальной составляющей (тангаж и проседание sink).
 function body37(a){
  const s=a.speed||0,f=a.forward,sink=a.grounded?0:(a.sink||0);
  return {px:a.pos.x,py:a.pos.y-1.6,pz:a.pos.z,vx:f.x*s,vy:f.y*s-sink,vz:f.z*s,acc:0,t:0,gh:NaN,landed:false};
 }
 function advance37(b,k,dt,ground){
  if(b.landed)return true;
  b.acc+=Math.max(0,dt||0);
  if(b.gh!==b.gh)b.gh=ground(b.px,b.pz);
  for(let n=0;b.acc>=H37&&n<600;n++){
   const ox=b.px,oy=b.py,oz=b.pz,oh=oy-b.gh;
   step37(b,k);b.acc-=H37;
   b.gh=ground(b.px,b.pz);const nh=b.py-b.gh;
   if(nh<=0){land37(b,ox,oy,oz,oh,nh);return true;}
  }
  return false;
 }
 function predict37(b,k,ground){
  let g=ground(b.px,b.pz);
  for(let n=0;b.t<MAXT37;n++){
   if(n%10===0)g=ground(b.px,b.pz);
   const ox=b.px,oy=b.py,oz=b.pz,oh=oy-g;
   step37(b,k);
   if(b.py-g<250){g=ground(b.px,b.pz);const nh=b.py-g;if(nh<=0){land37(b,ox,oy,oz,oh,nh);break;}}
  }
  return b;
 }
 // <BALLISTICS37
 const gnd37=(x,z)=>terrainHeight(x,z)+.5;
 function aimPoint(a){
  const b=body37(a),vh=Math.hypot(b.vx,b.vz),vy=b.vy;
  predict37(b,st?st.k:dragK36(100),gnd37);
  return {x:b.px,z:b.pz,y:terrainHeight(b.px,b.pz),t:b.t,vh,vy,landed:b.landed};
 }`;
span(' const pv36=new V(),pp36=new V();','return {x:pp36.x,z:pp36.z,y:terrainHeight(pp36.x,pp36.z),t};\n }',CORE,'aimPoint');

rep(`const a=st.player, v=a.forward.clone().multiplyScalar(a.speed);`,`const a=st.player, b37=body37(a), v=new V(b37.vx,b37.vy,b37.vz);`,'drop velocity');
rep(`spawn('bomb',a,o,v,st.k);st.bombs--;`,`const it37=spawn('bomb',a,o,v,st.k);it37.b=b37;st.bombs--;`,'drop body');
rep(`life:type==='bomb'?70:9,k};`,`life:type==='bomb'?95:9,k};`,'bomb life');
rep(`it.life-=dt;if(it.k){const sp=it.vel.length();it.vel.multiplyScalar(Math.max(0,1-it.k*sp*dt));}it.vel.y-=G*dt;it.pos.addScaledVector(it.vel,dt);`,
 `if(it.b){it.life-=dt;it.hit37=advance37(it.b,it.k,dt,gnd37);const b=it.b,r=it.hit37?0:b.acc;it.pos.set(b.px+b.vx*r,b.py+b.vy*r,b.pz+b.vz*r);it.vel.set(b.vx,b.vy,b.vz);}else{it.life-=dt;it.vel.y-=G*dt;it.pos.addScaledVector(it.vel,dt);}`,'bomb flight');
rep(`let boom=it.life<=0||it.pos.y<=terrainHeight(it.pos.x,it.pos.z)+.5;`,`let boom=it.life<=0||it.hit37||(!it.b&&it.pos.y<=terrainHeight(it.pos.x,it.pos.z)+.5);`,'bomb impact');
rep(`vac=a.speed*Math.sqrt(2*Math.max(1,h)/G);`,`hb=Math.max(0,h-2.1),vac=p.vh*(p.vy+Math.sqrt(p.vy*p.vy+2*G*hb))/G;`,'vacuum lag');
rep(`+' км/ч · ПАДЕНИЕ '+`,`+' км/ч · Vy '+(p.vy>0?'+':'')+Math.round(p.vy)+' м/с · ПАДЕНИЕ '+`,'data vy');
rep(`z-index:6;white-space:nowrap'`,`z-index:6;white-space:normal;text-align:center;width:max-content;max-width:94vw;line-height:1.35'`,'data wrap');

for(const w of ['pv36','pp36'])if(s.includes(w))throw new Error('Остались ссылки на '+w);
fs.writeFileSync(file+'.tmp37',s);fs.renameSync(file+'.tmp37',file);
console.log('Патч BALLISTICS37 применён');
