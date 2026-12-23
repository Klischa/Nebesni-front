'use strict';
const fs=require('fs');
const [file,testFile]=process.argv.slice(2);
let s=fs.readFileSync(file,'utf8');
let t=fs.readFileSync(testFile,'utf8');
function rep(src,a,b,label){const n=src.split(a).length-1;if(n!==1)throw new Error(label+': найдено совпадений '+n);return src.replace(a,()=>b);}

// 1. Бортстрелки: без упреждения, дольше наводятся, сильнее разброс, меньше урон
s=rep(s,`a.gunnerLock34=target?0.70+Math.random()*0.50:0;`,`a.gunnerLock34=target?1.5+Math.random()*1.2:0;`,'gunner lock');
s=rep(s,`a.gunnerCool=1.25+Math.random()*0.60;`,`a.gunnerCool=2.0+Math.random()*1.4;`,'gunner cool');
s=rep(s,`shootDir.subVectors(target.pos,shotOrigin).normalize();
 const spread=.32;`,`// Стрелок целится с запаздыванием: очередь уходит за хвост цели.
 gunnerAim34.copy(target.forward).multiplyScalar(-(target.speed||0)*(.3+Math.random()*.5));
 shootDir.subVectors(target.pos,shotOrigin).add(gunnerAim34).normalize();
 const spread=.5+Math.min(.4,target.pos.distanceTo(a.pos)/range*.4);`,'gunner aim');
s=rep(s,`traceGun34(a,targets,a===player?0.65:0.55,range+5,a.gunnerAmmo%2===1);`,`traceGun34(a,targets,a===player?0.35:0.3,range+5,a.gunnerAmmo%2===1);`,'gunner dmg');

// 2. Бомбы и бомбовый прицел с сопротивлением воздуха
s=rep(s,`let st=null, sightEl=null, dropBtn=null, rocketBtn=null, sightBtn=null, aimMode=false, coolBomb=0, coolRocket=0;`,`let st=null, sightEl=null, dropBtn=null, rocketBtn=null, sightBtn=null, aimMode=false, coolBomb=0, coolRocket=0;
 let fov36=0,dataEl36=null;const fw36=new V();`,'weapons vars');
s=rep(s,`function spawn(type,owner,origin,velocity){`,`function spawn(type,owner,origin,velocity,k=0){`,'spawn sig');
s=rep(s,`const it={type,owner,m,pos:origin.clone(),vel:velocity.clone(),life:type==='bomb'?40:9};`,`const it={type,owner,m,pos:origin.clone(),vel:velocity.clone(),life:type==='bomb'?70:9,k};`,'spawn item');
s=rep(s,`it.life-=dt;it.vel.y-=G*dt;it.pos.addScaledVector(it.vel,dt);`,`it.life-=dt;if(it.k){const sp=it.vel.length();it.vel.multiplyScalar(Math.max(0,1-it.k*sp*dt));}it.vel.y-=G*dt;it.pos.addScaledVector(it.vel,dt);`,'bomb drag');
s=rep(s,`st={player:a,planeId:a.p.id,loadout,bombs,rockets};`,`st={player:a,planeId:a.p.id,loadout,bombs,rockets,kg:bombKg36(loadout),k:dragK36(bombKg36(loadout))};`,'weapons begin');
s=rep(s,`  v.y-=2;
  const o=a.pos.clone();o.y-=1.6;
  spawn('bomb',a,o,v);`,`  const o=a.pos.clone();o.y-=1.6;
  spawn('bomb',a,o,v,st.k);`,'drop');
s=rep(s,`notify('Бомба сброшена',1.2);`,`notify('Бомба сброшена · осталось '+st.bombs,1.2);`,'drop msg');
s=rep(s,`function aimPoint(a){
  const h=Math.max(1,a.pos.y-terrainHeight(a.pos.x,a.pos.z)-a.restY);
  const t=Math.sqrt(2*h/G);
  const x=a.pos.x+a.forward.x*a.speed*t, z=a.pos.z+a.forward.z*a.speed*t;
  return {x,z,y:terrainHeight(x,z)};
 }`,`function bombKg36(l){let kg=0;if(l)for(const it of l.items)if(it.type==='bomb')kg=Math.max(kg,it.kg);return kg||100;}
 // Баллистический коэффициент: калибр растёт с массой, Cx≈0.28, плотность воздуха 1.15.
 function dragK36(kg){const d=.2*Math.cbrt(kg/100)+.06;return .5*1.15*.28*Math.PI*d*d/4/kg;}
 const pv36=new V(),pp36=new V();
 function aimPoint(a){
  const k=st?st.k:dragK36(100);
  pp36.copy(a.pos);pp36.y-=1.6;pv36.copy(a.forward).multiplyScalar(a.speed);
  const top=terrainHeight(a.pos.x,a.pos.z)+450;
  let t=0;
  for(let i=0;i<1500;i++){
   const sp=pv36.length();pv36.multiplyScalar(Math.max(0,1-k*sp*.05));pv36.y-=G*.05;pp36.addScaledVector(pv36,.05);t+=.05;
   if(pp36.y<top&&pp36.y<=terrainHeight(pp36.x,pp36.z)+.5)break;
  }
  return {x:pp36.x,z:pp36.z,y:terrainHeight(pp36.x,pp36.z),t};
 }`,'aimPoint');
s=rep(s,`  if(!sightEl){
   sightEl=document.createElement('div');sightEl.id='bombSight34';`,`  if(!dataEl36){const g=document.getElementById('game');if(g){dataEl36=document.createElement('div');dataEl36.id='bombData36';dataEl36.style.cssText='position:absolute;left:50%;bottom:9vmin;transform:translateX(-50%);font:600 12px monospace;color:#e9f0c8;background:#0b100dcc;padding:4px 8px;border-radius:4px;pointer-events:none;display:none;z-index:6;white-space:nowrap';g.appendChild(dataEl36);}}
  if(!sightEl){
   sightEl=document.createElement('div');sightEl.id='bombSight34';`,'data ui');
s=rep(s,`  if(!active)return;
  cockpit.visible=false;
  a.model.root.visible=false;
  camera.position.copy(a.pos);
  const p=aimPoint(a);
  const x=p.x-a.pos.x,z=p.z-a.pos.z;
  camera.up.set(0,1,0);
  camera.lookAt(p.x+(Math.abs(x)+Math.abs(z)<.01?.01:0),p.y,p.z);`,`  if(!active){if(fov36){camera.fov=fov36;fov36=0;camera.updateProjectionMatrix();}if(dataEl36)dataEl36.style.display='none';return;}
  if(!fov36){fov36=camera.fov;camera.fov=18;camera.updateProjectionMatrix();}
  cockpit.visible=false;
  a.model.root.visible=false;
  camera.position.copy(a.pos);camera.position.y-=1.4;
  const p=aimPoint(a);
  fw36.set(a.forward.x,0,a.forward.z);if(fw36.lengthSq()<1e-6)fw36.set(0,0,-1);fw36.normalize();
  camera.up.copy(fw36).add(UP).normalize();
  camera.lookAt(p.x,p.y,p.z);
  camera.up.set(0,1,0);
  if(dataEl36){
   const h=a.pos.y-p.y,dist=Math.hypot(p.x-a.pos.x,p.z-a.pos.z),vac=a.speed*Math.sqrt(2*Math.max(1,h)/G);
   dataEl36.style.display='block';
   dataEl36.textContent='ВЫС '+Math.round(h)+' м · V '+Math.round(a.speed*3.6)+' км/ч · ПАДЕНИЕ '+p.t.toFixed(1)+' с · УГОЛ '+Math.round(Math.atan2(dist,Math.max(1,h))*180/Math.PI)+'° · ОТСТАВАНИЕ '+Math.max(0,Math.round(vac-dist))+' м · '+st.kg+' кг × '+st.bombs;
  }`,'camera view');
s=rep(s,`  $('game').classList.remove('optics35');
  aimMode=false;`,`  $('game').classList.remove('optics35');
  if(fov36){camera.fov=fov36;fov36=0;camera.updateProjectionMatrix();}
  if(dataEl36)dataEl36.style.display='none';
  aimMode=false;`,'weapons reset');

// 3. Кампания: основная задача -> боевые этапы -> возвращение
const A=s.indexOf('const CAMPAIGN34=(()=>{'),B=s.indexOf('\nlet mode=',A);
if(A<0||B<0)throw new Error('Нет блока CAMPAIGN34');
let blk=s.slice(A,B);
const wins=blk.split('endBattle(true,').length-1;
if(wins!==9)throw new Error('Ожидалось 9 побед в кампании, найдено '+wins);
blk=blk.split('endBattle(true,').join('win36(');
s=s.slice(0,A)+blk+s.slice(B);

const OPS=`
 // ACTION36: после основной задачи вылет продолжается боевыми этапами (около 12-15 минут).
 const MIN36=12*60;
 let OPS36=true;
 const FOE36={USSR:'DE',DE:'USSR',UK:'DE',JP:'US',US:'JP'};
 const NAME36={fighters:'перехват истребителей',bombers:'перехват бомбардировщиков',strafe:'штурмовка колонны',strike:'удар по складам',rtb:'возвращение на аэродром'};
 function win36(reason){
  const s=state;
  if(!OPS36||!s){endBattle(true,reason);return;}
  if(s.ops36)return;
  const a=s.a,idx=Math.max(0,CAREER34.indexOf(s.m)),lvl=1+Math.floor(idx/7),cls=a.p.classId;
  const list=cls==='fighter'?['fighters','bombers','strafe','fighters']:cls==='attack'?['strafe','fighters','strike']:['strike','fighters','strike'];
  list.push('rtb');
  if(!s.alt)s.alt=areaAlt34();
  for(const x of s.allies){if(x.alive&&!x.safe34){x.safe34=true;x.model.root.visible=false;}if(x.marker)x.marker.style.display='none';}
  for(const g of s.ground)if(g.marker)g.marker.style.display='none';
  for(const g of s.targets||[])if(g.marker)g.marker.style.display='none';
  a.fuel=100;if(s.kind==='glide')a.parts.engine=100;
  if(a.st.ammo>0){a.magazine=Math.min(100,a.st.ammo);a.reserve=Math.max(0,a.st.ammo-100);a.reload=0;}
  if(a.p.gunner)a.gunnerAmmo=180;
  if(WEAPONS34.begin)WEAPONS34.begin(a);
  s.ops36={reason:String(reason).replace(' Посадка не требуется.',''),list,i:0,lvl,wait:6,foes:[],ground:[],extra:0,home:new V(0,s.alt,1500),foe:FOE36[a.p.n]||'DE',dir:null};
  notify('Основная задача выполнена! Топливо и боекомплект пополнены. Далее: '+NAME36[list[0]],5);
 }
 function pool36(cls){
  const o=state.ops36,year=state.a.p.year;
  let p=planes.filter(q=>q.n===o.foe&&q.classId===cls).sort((x,y)=>Math.abs(x.year-year)-Math.abs(y.year-year)).slice(0,3);
  if(!p.length)p=planes.filter(q=>q.n!==state.a.p.n&&q.classId===cls).slice(0,3);
  return p;
 }
 function ring36(r1,r2){
  const a=state.a;
  for(let k=0;k<16;k++){
   const q=Math.random()*Math.PI*2,r=r1+Math.random()*(r2-r1);
   const x=clamp(a.pos.x+Math.sin(q)*r,-3200,3200),z=clamp(a.pos.z-Math.cos(q)*r,-3200,3200);
   if(Math.hypot(x-a.pos.x,z-a.pos.z)>r1*.75)return {x,z};
  }
  return {x:a.pos.x>0?-2200:2200,z:a.pos.z>0?-2200:2200};
 }
 function gtarget36(kind,x,z){
  const s=state,root=new T.Group();
  const add=(g,c,px,py,pz)=>{const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));m.position.set(px,py,pz);root.add(m);return m;};
  if(kind==='truck'){
   add(new T.BoxGeometry(2.4,1.9,4.4),0x4d5a38,0,1.75,-1.1);
   add(new T.BoxGeometry(2.3,1.7,1.9),0x434f30,0,1.6,2.1);
   add(new T.BoxGeometry(2.1,.5,.9),0x2a2f2a,0,2.0,2.9);
   for(const zz of [-2.4,-.4,2])for(const sx of [-1,1]){const w=add(new T.CylinderGeometry(.5,.5,.35,10),0x1c1e1d,sx*1.15,.5,zz);w.rotation.z=Math.PI/2;}
  }else if(kind==='aa'){
   add(new T.CylinderGeometry(2.6,2.9,.9,12),0x7a6a4c,0,.45,0);
   add(new T.CylinderGeometry(.6,.8,1.2,8),0x3d4436,0,1.4,0);
   const b=add(new T.BoxGeometry(.22,.22,4.2),0x2b2f2c,0,2.6,-1.2);b.rotation.x=.75;
  }else{
   add(new T.BoxGeometry(18,6,11),0x7d6a50,0,3,0);
   add(new T.BoxGeometry(19,1.2,12),0x5a4c3c,0,6.6,0);
  }
  root.position.set(x,terrainHeight(x,z),z);scene.add(root);
  const marker=document.createElement('div');marker.className='marker';marker.style.display='none';$('markers').append(marker);
  const label={truck:'Грузовик',aa:'Зенитка',depot:'Склад'}[kind];
  const g={kind,label,root,marker,friendly:false,alive:true,pos:root.position,hp:{truck:70,aa:90,depot:420}[kind],size:{truck:3.2,aa:3,depot:9}[kind],cool:2+Math.random()*2,damage(d){
   if(!this.alive||!(d>0))return;
   this.hp-=d;if(this.hp>0)return;
   this.alive=false;marker.style.display='none';
   root.traverse(m=>{if(m.material&&m.material.color)m.material.color.setHex(0x1e1e1c);});
   if(typeof explosion==='function')explosion(new V(this.pos.x,this.pos.y+2,this.pos.z));
   notify(label+' уничтожен',1.6);
  }};
  s.ground.push(g);WEAPONS34.groundTargets.push(g);
  return g;
 }
 function cover36(n,c,dy){
  const pool=pool36('fighter'),out=[];
  for(let i=0;i<n;i++){const e=spawn34(pool[i%pool.length],clamp(c.x+(i-(n-1)/2)*150,-3400,3400),state.alt+dy+(i%3)*40,clamp(c.z+(i%2)*130,-3400,3400),null);e.hunter34=true;out.push(e);}
  return out;
 }
 function stage36(){
  const s=state,o=s.ops36,a=s.a,kind=o.list[o.i];
  o.foes=[];o.ground=[];o.dir=null;
  if(kind==='rtb'&&battleTime<MIN36&&o.extra<2){
   o.extra++;
   o.list.splice(o.i,0,o.extra===1?'fighters':(a.p.classId==='fighter'?'bombers':'strafe'));
   notify('Радио: в районе замечен противник!',3);
   return stage36();
  }
  if(kind==='fighters'){
   const n=Math.min(5,1+o.lvl+(o.extra?1:0));
   o.foes=cover36(n,ring36(1800,2600),90);
   notify('ВНИМАНИЕ! Истребители противника: '+n,4);
  }else if(kind==='bombers'){
   const pool=pool36('bomber'),c=ring36(2800,3400);
   for(let i=0;i<3;i++){
    const e=spawn34(pool[i%pool.length],clamp(c.x+(i-1)*120,-3400,3400),s.alt+40+(i===1?40:0),clamp(c.z+(i-1)*70,-3400,3400),'bomber');
    route34(e,[new V(o.home.x+(i-1)*90,s.alt,o.home.z)],.7);o.foes.push(e);
   }
   if(o.lvl>=2)cover36(2,c,200);
   notify('Бомбардировщики идут на наш аэродром! Перехвати',4);
  }else if(kind==='strafe'||kind==='strike'){
   const strike=kind==='strike',c=ring36(1700,2600);
   const items=strike?[['depot',0,0],['depot',45,30],['depot',-45,30],['aa',-80,-60],['aa',80,-60],['aa',0,95]]:[['truck',0,0],['truck',0,18],['truck',0,36],['truck',0,54],['aa',-50,25],['aa',50,40]];
   if(o.lvl<2)items.pop();
   const len=Math.hypot(c.x,c.z)||1;o.dir={x:-c.x/len,z:-c.z/len};
   const ry=Math.atan2(o.dir.x,o.dir.z),cs=Math.cos(ry),sn=Math.sin(ry);
   for(const [k,dx,dz] of items){const g=gtarget36(k,c.x+dx*cs+dz*sn,c.z-dx*sn+dz*cs);g.root.rotation.y=ry;o.ground.push(g);}
   if(strike&&o.lvl>=3)cover36(1,c,250);
   notify(strike?'Новая цель: склады под прикрытием зениток':'Колонна противника на дороге! Штурмуй, берегись зениток',4);
  }else notify('Все задачи выполнены. Возвращайся на аэродром',4);
 }
 function gun36(dt){
  const a=state.a,o=state.ops36;
  if(!input.fire||!a.alive||!(a.st.ammo>0)||!(a.magazine>0)||a.reload>0)return;
  const f=a.forward,dm=(Number(a.st.dmg)||10)*1.6*dt;
  for(const g of o.ground){
   if(!g.alive)continue;
   const dx=g.pos.x-a.pos.x,dy=g.pos.y+1.5-a.pos.y,dz=g.pos.z-a.pos.z,d=Math.hypot(dx,dy,dz);
   if(d<25||d>750)continue;
   if((dx*f.x+dy*f.y+dz*f.z)/d>Math.cos(Math.max(.014,g.size/d)))g.damage(dm);
  }
 }
 function aa36(dt){
  const a=state.a,o=state.ops36;
  for(const g of o.ground){
   if(!g.alive||g.kind!=='aa')continue;
   g.cool-=dt;if(g.cool>0)continue;
   const d=Math.hypot(a.pos.x-g.pos.x,a.pos.y-g.pos.y,a.pos.z-g.pos.z);
   if(d>1500)continue;
   g.cool=1.3+Math.random()*1.4;
   if(typeof explosion==='function'){const r=30+Math.random()*60*(d/1500+.3);explosion(new V(a.pos.x+(Math.random()-.5)*r,a.pos.y+(Math.random()-.5)*r*.6,a.pos.z+(Math.random()-.5)*r));}
   const p=.2*(1-d/1500)*(a.speed>110?.75:1);
   if(Math.random()<p&&typeof hit==='function'){const parts=['engine','tail','leftWing','rightWing','tank'];hit(a,parts[Math.floor(Math.random()*5)],3+Math.random()*4,null);}
  }
 }
 function opsTick36(dt){
  const s=state,o=s.ops36,a=s.a;
  if(o.wait>0){o.wait-=dt;if(o.wait<=0)stage36();}
  else{
   const kind=o.list[o.i];let done=false;
   if(kind==='fighters')done=o.foes.every(e=>!e.alive);
   else if(kind==='bombers'){
    const live=o.foes.filter(e=>e.alive);
    if(live.some(e=>Math.hypot(e.pos.x-o.home.x,e.pos.z-o.home.z)<380)){endBattle(false,'Бомбардировщики прорвались к аэродрому');return;}
    done=!live.length;
   }else if(kind==='strafe'||kind==='strike'){
    gun36(dt);aa36(dt);
    if(o.dir)for(const g of o.ground)if(g.alive&&g.kind==='truck'&&Math.hypot(g.pos.x,g.pos.z)>350){g.pos.x+=o.dir.x*7*dt;g.pos.z+=o.dir.z*7*dt;g.pos.y=terrainHeight(g.pos.x,g.pos.z);}
    done=o.ground.every(g=>g.kind==='aa'||!g.alive);
   }else if(kind==='rtb'){
    if(Math.hypot(a.pos.x-o.home.x,a.pos.z-o.home.z)<450){endBattle(true,o.reason+' Все этапы вылета выполнены, самолёт вернулся на аэродром.');return;}
   }
   if(done){o.i++;o.wait=6;notify('Этап выполнен! Далее: '+NAME36[o.list[o.i]],4);}
  }
  if(Math.hypot(a.pos.x,a.pos.z)>4300){exitTime+=dt;if(exitTime>=8){endBattle(false,'Вы покинули зону миссии');return;}notify('ВЕРНИСЬ В ЗОНУ: '+Math.ceil(8-exitTime),.5);}else exitTime=0;
 }
 function opsHud36(s){
  const o=s.ops36,a=s.a,kind=o.list[o.i];
  let t=' · Этап '+(o.i+1)+'/'+o.list.length+': '+NAME36[kind];
  if(o.wait>0)return t+' · через '+Math.ceil(o.wait)+' с';
  if(kind==='fighters')t+=' · Осталось: '+o.foes.filter(e=>e.alive).length;
  else if(kind==='bombers'){t+=' · Бомбардировщиков: '+o.foes.filter(e=>e.alive).length;mark(s.marker,o.home,'НАШ АЭРОДРОМ','#9dffdc');}
  else if(kind==='strafe'||kind==='strike'){
   let n=0;
   for(const g of o.ground){if(!g.alive){g.marker.style.display='none';continue;}if(g.kind!=='aa')n++;mark(g.marker,g.pos,g.label.toUpperCase()+' · '+Math.round(a.pos.distanceTo(g.pos))+' м',g.kind==='aa'?'#ffd27a':'#ff9a6a');}
   t+=' · Целей: '+n+(o.ground.some(g=>g.kind==='aa'&&g.alive)?' · ЗЕНИТКИ!':'');
  }else if(kind==='rtb')mark(s.marker,o.home,'АЭРОДРОМ · '+Math.round(Math.hypot(a.pos.x-o.home.x,a.pos.z-o.home.z))+' м','#9dffdc');
  return t+' · '+Math.floor(battleTime/60)+':'+String(Math.floor(battleTime%60)).padStart(2,'0');
 }
`;
s=rep(s,`\nfunction begin(m,a){\n  const cfg=GND34[m.id];`.replace(/\\n/g,'\n'),'\n'+OPS+'function begin(m,a){\n  const cfg=GND34[m.id];','ops insert');
s=rep(s,`a.careerLoadout34=cfg?groundLoad34(a.p,cfg):a.p.loadouts[0];`,`a.careerLoadout34=cfg?groundLoad34(a.p,cfg):((a.p.classId!=='fighter'&&a.p.loadouts.find(l=>l.items.length))||a.p.loadouts[0]);`,'loadout');
s=rep(s,` function tick(dt){\n  const s=state,a=s.a;\n`.replace(/\\n/g,'\n'),' function tick(dt){\n  const s=state,a=s.a;\n  if(s.ops36){opsTick36(dt);return;}\n','tick');
s=rep(s,` function hud(warning){\n  const s=state,a=s.a;\n  let text=s.m.name;\n  s.marker.style.display='none';\n`.replace(/\\n/g,'\n')," function hud(warning){\n  const s=state,a=s.a;\n  let text=s.m.name;\n  s.marker.style.display='none';\n  if(s.ops36){$('mission').textContent=text+opsHud36(s)+(warning?' · '+warning:'');return;}\n",'hud');
s=rep(s,`  const lines=[state.m.name,reason,'Время: '+Math.floor(battleTime)+' с'];`,`  const lines=[state.m.name,reason,'Время: '+Math.floor(battleTime/60)+' мин '+Math.floor(battleTime%60)+' с'];
  if(typeof kills==='number')lines.push('Сбито в этом вылете: '+kills);
  if(typeof flightResults34==='function'){const r=flightResults34(state.a.p.id);lines.push(state.a.p.name+' — всего: вылетов '+r.battles+', побед '+r.wins+', сбито '+r.kills+', налёт '+Math.floor(r.seconds/60)+' мин');}`,'finish');
s=rep(s,`  supported,open,attach,begin,tick,hud,finish,reset,steer,target};`,`  supported,open,attach,begin,tick,hud,finish,reset,steer,target,set ops36(v){OPS36=Boolean(v);}};`,'export');

// 4. Тесты
t=rep(t,`const {planes,CAREER34,CAMPAIGN34:c}=env;`,`const {planes,CAREER34,CAMPAIGN34:c}=env;
c.ops36=false;`,'test ops off');
t=rep(t,`console.log('OK: 55`,`c.ops36=true;
s=start(1);for(const v of s.pts)go(v);assert.equal(env.result,null);assert.ok(s.ops36,'Нет боевых этапов после основной задачи');
for(let k=0;k<80&&!env.result;k++){const o=s.ops36;for(const e of env.enemies)e.alive=false;for(const g of o.ground)g.damage(1e4);if(o.wait<=0&&o.list[o.i]==='rtb')go(o.home);else c.tick(7);}
verify(true);assert.equal(s.ops36.extra,2);assert.ok(s.ops36.list.length>=7);
s=start(22);for(const e of env.enemies)e.alive=false;c.tick(.016);assert.equal(env.result,null);assert.ok(s.ops36);
console.log('OK: 55`,'test ops');

fs.writeFileSync(file,s);fs.writeFileSync(testFile,t);
console.log('Патч ACTION36 применён');
