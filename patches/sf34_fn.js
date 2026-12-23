 function extra34(root,withMarker){
  scene.add(root);
  let marker=null;
  if(withMarker){marker=document.createElement('div');marker.className='marker';marker.style.display='none';$('markers').append(marker);}
  const o={root,marker};state.extra34.push(o);return o;
 }
 function box34(root,w,h,d,x,y,z,color){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
  m.position.set(x,y,z);root.add(m);return m;
 }
 function friend34(label,x,z,w,h,d,color){
  const root=new T.Group();
  box34(root,w,h,d,0,h/2,0,color);
  box34(root,w*.5,h*.45,d*.45,0,h*1.22,0,0x4a4f45);
  root.position.set(x,terrainHeight(x,z),z);
  const o=extra34(root,true);
  const t={label,root,marker:o.marker,pos:root.position,hp:100,alive:true};
  state.targets.push(t);return t;
 }
 function hitFriend34(t,d){
  if(!t.alive)return;
  t.hp-=d;
  if(t.hp>0){notify(t.label+' повреждён',1.6);return;}
  t.alive=false;t.marker.style.display='none';
  t.root.traverse(m=>{if(m.material&&m.material.color)m.material.color.setHex(0x1f1f1f);});
  notify(t.label+' уничтожен!',2.4);
 }
 function raidWave34(n,z){
  const s=state;
  for(let i=0;i<n;i++){
   const side=i%2?1:-1;
   const e=spawn34(s.raidPool[i%s.raidPool.length],side*(1300+i*140),s.alt+60,z,'raider');
   route34(e,[new V(0,s.alt,-1400)],.85);
   e.cool34=0;s.raiders.push(e);
  }
 }
 function special34(cfg,year,a){
  const s=state,alt=s.alt;
  const P=(x,z,dy)=>new V(x,alt+(dy||0),z);
  s.kind=cfg.kind;s.extra34=[];s.targets=[];s.raiders=[];s.rad=155;s.t34=0;s.wind=0;s.clear=false;s.wave34=1;s.inStorm=false;s.blur34=false;
  if(cfg.kind==='bypass'){
   s.pts=[P(0,-650),P(0,-2450),P(0,-3300)];
   s.storm=new V(0,alt,-1550);s.stormR=520;
   const g=new T.Group();
   const mat=new T.MeshBasicMaterial({color:0x2c3038,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide});
   const c=new T.Mesh(new T.CylinderGeometry(520,580,1100,28,1,true),mat);c.position.y=alt-200;g.add(c);
   const top=new T.Mesh(new T.SphereGeometry(620,20,10),mat);top.position.y=alt+350;top.scale.y=.4;g.add(top);
   g.position.set(0,0,-1550);
   s.stormObj=extra34(g,true);s.stormMat=mat;
  }else if(cfg.kind==='photo'){
   s.pts=[P(-380,-1300,-60),P(420,-2700,-60)];s.rad=140;
  }else if(cfg.kind==='glide'){
   s.pts=[P(0,-1100,120),P(-350,-2400,20)];s.rad=170;
  }else if(cfg.kind==='wind'){
   s.pts=[P(0,-600),P(140,-1250),P(-140,-1900),P(0,-2550)];s.rad=115;
  }else if(cfg.kind==='fuel'){
   s.pts=[P(-500,-1500),P(700,-3300)];
  }else if(cfg.kind==='search'){
   s.pts=[];
   const seed=s.m.map.seed||1;
   const ang=(seed%360)*Math.PI/180;
   const x=Math.round(Math.sin(ang)*1700),z=Math.round(-1300-Math.abs(Math.cos(ang))*1200);
   const g=new T.Group();
   box34(g,3,2.2,11,0,1.1,0,0x5b6150);
   box34(g,13,.6,2.6,0,1,.8,0x5b6150);
   const flare=new T.Mesh(new T.SphereGeometry(5,10,8),new T.MeshBasicMaterial({color:0xff3a22,fog:false}));
   g.add(flare);
   g.position.set(x,terrainHeight(x,z),z);g.rotation.y=ang;
   s.wreck=g.position;s.flare=flare;s.wreckObj=extra34(g,true);
  }else if(cfg.kind==='protect'||cfg.kind==='defend-exit'){
   const atk=Object.keys(AIRCRAFT34.classNames).find(k=>k!=='fighter'&&k!=='bomber')||'fighter';
   s.raidPool=pick34({nation:cfg.foe,cls:atk,prefer:cfg.prefer},year,2);
   if(!s.raidPool.length)s.raidPool=pick34({nation:cfg.foe,cls:'fighter',prefer:[]},year,2);
   if(cfg.kind==='protect'){
    s.pts=[];s.bridges=[];
    for(const bz of [-1000,-1900]){
     let by=-Infinity;
     for(let z=bz-40;z<=bz+40;z+=10)by=Math.max(by,terrainHeight(0,z));
     const g=new T.Group();
     box34(g,16,2.5,90,0,-1.25,0,0x7b6a55);
     box34(g,1,1.2,90,-7.5,.6,0,0x5a4c3c);box34(g,1,1.2,90,7.5,.6,0,0x5a4c3c);
     g.position.set(0,by+.5,bz);extra34(g,false);s.bridges.push({z:bz,y:by+.5});
    }
    for(let i=0;i<3;i++)friend34('Грузовик '+(i+1),0,-400+i*40,5,2.6,8,0x6d7f4a);
    raidWave34(2,-2700);
   }else{
    [[-75,-1500],[0,-1570],[75,-1500]].forEach(([x,z],i)=>friend34('Ангар '+(i+1),x,z,22,9,18,0x8a7a62));
    s.pts=[P(0,-3300)];
    raidWave34(2,-3000);
   }
  }
 }
 function specialStart34(cfg,a){
  if(cfg.kind==='glide'){a.pos.y+=260;a.parts.engine=42;}
  if(cfg.kind==='fuel')a.fuel=5;
 }
 function raidTick34(dt){
  const s=state;
  if(s.kind==='protect'){
   for(const v of s.targets){
    if(!v.alive||v.pos.z<=-2400)continue;
    v.pos.z-=16*dt;
    let y=terrainHeight(v.pos.x,v.pos.z);
    for(const b of s.bridges)if(Math.abs(v.pos.z-b.z)<45)y=Math.max(y,b.y);
    v.pos.y=y;
   }
   const alive=s.targets.filter(v=>v.alive);
   if(alive.length<2){endBattle(false,'Конвой разбит: уцелело '+alive.length+' из 3 машин.');return true;}
   if(s.wave34===1&&Math.min(...alive.map(v=>v.pos.z))<-1000){s.wave34=2;raidWave34(1,-2900);notify('Новый штурмовик идёт ко второй переправе!',3);}
   if(alive.every(v=>v.pos.z<=-2400)){endBattle(true,'Конвой прошёл обе переправы: уцелело '+alive.length+' из 3.'+(alive.length===3?' Дополнительная цель выполнена: все машины целы!':'')+' Посадка не требуется.');return true;}
  }else{
   if(s.wave34===1&&(s.t34>45||!s.raiders.some(e=>e.alive))){s.wave34=2;raidWave34(2,-3000);notify('ВТОРАЯ ВОЛНА ШТУРМОВИКОВ!',3);}
   const lost=s.targets.filter(t=>!t.alive).length;
   if(lost>=2){endBattle(false,'Аэродром разрушен: потеряно ангаров — '+lost+' из 3.');return true;}
   if(!s.clear&&s.wave34===2&&!s.raiders.some(e=>e.alive)){s.clear=true;notify('Налёт отбит! Лети к выходному маяку',3);}
  }
  for(const e of s.raiders){
   if(!e.alive)continue;
   if(e.cool34>0){e.cool34-=dt;continue;}
   let v=null,bd=Infinity;
   for(const t of s.targets){if(!t.alive)continue;const d=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);if(d<bd){bd=d;v=t;}}
   if(!v)continue;
   const gy=terrainHeight(v.pos.x,v.pos.z);
   if(bd<170&&e.pos.y-gy<280){
    hitFriend34(v,55);
    e.cool34=16;
    e.path34=[new V(clamp(e.pos.x+e.forward.x*1600,-3300,3300),s.alt,clamp(e.pos.z+e.forward.z*1600,-3300,3300))];e.wp34=0;
   }else{e.path34=[new V(v.pos.x,gy+120,v.pos.z)];e.wp34=0;}
  }
  return false;
 }
 function specialTick34(dt){
  const s=state,a=s.a;
  s.t34+=dt;
  if(s.kind==='photo'&&input.fire){endBattle(false,'Открыт огонь — разведчик обнаружен. Съёмка сорвана.');return true;}
  if(s.kind==='bypass'){
   const inside=Math.hypot(a.pos.x-s.storm.x,a.pos.z-s.storm.z)<s.stormR&&a.pos.y<s.alt+520;
   s.inStorm=inside;
   s.stormMat.opacity=Math.random()<.015?.8:.45;
   if(inside){
    a.hp-=a.st.hp*.06*dt;
    a.sink=Math.max(a.sink,9+9*Math.random());
    a.speed=Math.max(8,a.speed+(Math.random()-.5)*30*dt);
    if(a.hp<=0){endBattle(false,'Самолёт разрушен в грозовом облаке.');return true;}
    notify('ГРОЗА! Выходи из облака',.4);
   }
  }else if(s.kind==='glide'){
   a.parts.engine=Math.max(18,a.parts.engine-.3*dt);
  }else if(s.kind==='wind'){
   s.wind=8+4*Math.sin(s.t34*.41)+2*Math.sin(s.t34*1.7);
   a.pos.x+=s.wind*dt;
  }else if(s.kind==='fuel'){
   a.fuel=Math.max(0,a.fuel-.1*a.throttle*dt);
   if(a.fuel<=0){endBattle(false,'Топливо закончилось раньше, чем пройден последний маяк.');return true;}
  }else if(s.kind==='search'){
   const ph=s.t34%4;
   s.flare.position.y=20+ph*65;s.flare.visible=ph<3.4;
   const gy=terrainHeight(s.wreck.x,s.wreck.z);
   if(Math.hypot(a.pos.x-s.wreck.x,a.pos.z-s.wreck.z)<230&&a.pos.y-gy<380){endBattle(true,'Пропавший самолёт найден, координаты переданы спасателям. Посадка не требуется.');return true;}
   return false;
  }else if(s.kind==='protect'||s.kind==='defend-exit'){
   if(raidTick34(dt))return true;
   if(s.kind==='protect'||!s.clear)return false;
  }
  const p=s.pts[s.next];
  if(!p)return false;
  if(a.pos.distanceTo(p)>s.rad){s.blur34=false;return false;}
  if(s.kind==='photo'&&Math.abs(a.bank)>.35){
   if(!s.blur34){notify('Крен слишком большой — снимок смазан. Зайди на точку снова',2.4);s.blur34=true;}
   return false;
  }
  s.next++;
  if(s.next===s.pts.length){endBattle(true,WIN34[s.kind]+(s.kind==='defend-exit'&&s.targets.every(t=>t.alive)?' Дополнительная цель: все ангары целы!':''));return true;}
  notify(s.kind==='photo'?'Снимок '+s.next+' из '+s.pts.length+' сделан':s.kind==='wind'?'Ворота '+s.next+' из '+s.pts.length+' пройдены':'Маяк '+s.next+' из '+s.pts.length+' пройден',2);
  return false;
 }
 function specialHud34(s){
  const a=s.a;let t='';
  const p=s.pts&&s.pts[s.next];
  const label={bypass:'МАЯК',photo:'СЪЁМКА',glide:'МАЯК',wind:'ВОРОТА',fuel:'МАЯК','defend-exit':'ВЫХОДНОЙ МАЯК'}[s.kind];
  if(p&&label&&(s.kind!=='defend-exit'||s.clear))mark(s.marker,p,label+' '+(s.next+1)+'/'+s.pts.length+' · '+Math.round(a.pos.distanceTo(p))+' м','#9dffdc');
  for(const x of s.targets){
   if(!x.alive){x.marker.style.display='none';continue;}
   mark(x.marker,x.pos,x.label.toUpperCase()+' · '+Math.max(0,Math.round(x.hp))+'%','#7dff9a');
  }
  if(s.kind==='bypass'){
   mark(s.stormObj.marker,s.storm,'ГРОЗА','#ffb15a');
   t=' · Маяки: '+s.next+'/'+s.pts.length+(s.inStorm?' · В ГРОЗЕ!':'');
  }else if(s.kind==='photo')t=' · Снимки: '+s.next+'/'+s.pts.length+' · Держи крылья ровно, огонь не открывать';
  else if(s.kind==='glide')t=' · Маяки: '+s.next+'/'+s.pts.length+' · Двигатель '+Math.round(a.parts.engine)+'%';
  else if(s.kind==='wind')t=' · Ворота: '+s.next+'/'+s.pts.length+' · Боковой ветер слева '+s.wind.toFixed(0)+' м/с';
  else if(s.kind==='fuel')t=' · Маяки: '+s.next+'/'+s.pts.length+' · Топливо '+a.fuel.toFixed(1)+'%';
  else if(s.kind==='search'){
   const dx=s.wreck.x-a.pos.x,dz=s.wreck.z-a.pos.z,d=Math.hypot(dx,dz);
   if(d<1300){mark(s.wreckObj.marker,s.wreck,'СИГНАЛЬНЫЕ ОГНИ · '+Math.round(d)+' м','#ff9a6a');t=' · Снизься ниже 380 м над огнями';}
   else{s.wreckObj.marker.style.display='none';const r=angleDiff(Math.atan2(dx,-dz),a.heading);t=' · Огни видны '+(Math.abs(r)<.4?'впереди':Math.abs(r)>2.4?'сзади':r>0?'справа':'слева');}
  }else if(s.kind==='protect'){
   const live=s.targets.filter(x=>x.alive);
   const z=Math.max(...live.map(x=>x.pos.z),-2400);
   t=' · Конвой: '+live.length+'/3 · До конца маршрута '+Math.max(0,Math.round(z+2400))+' м';
  }else if(s.kind==='defend-exit'){
   t=' · Ангары: '+s.targets.filter(x=>x.alive).length+'/3 · Штурмовиков: '+s.raiders.filter(e=>e.alive).length+(s.wave34===1?' (+2)':'');
  }
  return t;
 }
