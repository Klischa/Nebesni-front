// WEAPONS34: бомбы и ракеты только для модификаций с подвесками.
const WEAPONS34=(()=>{
 const G=9.81, BOMB_R=60, ROCKET_R=30, BOMB_D=260, ROCKET_D=180;
 const items=[], groundTargets=[];
 let st=null, sightEl=null, dropBtn=null, rocketBtn=null, coolBomb=0, coolRocket=0;

 function geoFor(type){
  if(type==='bomb'){const g=new T.SphereGeometry(.30,8,6);g.scale(.8,1.7,.8);return g;}
  const g=new T.CylinderGeometry(.085,.085,1.5,6);g.rotateX(Math.PI/2);return g;
 }
 function spawn(type,owner,origin,velocity){
  if(items.length>24){const old=items.shift();scene.remove(old.m);old.m.geometry.dispose();old.m.material.dispose();}
  const m=new T.Mesh(geoFor(type),new T.MeshLambertMaterial({color:type==='bomb'?0x454b42:0xb0b4b8}));
  m.position.copy(origin);scene.add(m);
  const it={type,owner,m,pos:origin.clone(),vel:velocity.clone(),life:type==='bomb'?40:9};
  items.push(it);return it;
 }
 function blast(center,radius,dmg,owner){
  explosion(center);
  for(const e of enemies){if(e.alive&&e.pos.distanceTo(center)<radius)hit(e,'tail',dmg,owner);}
  for(const t of groundTargets){if(t.alive&&t.pos.distanceTo(center)<radius)t.damage(dmg);}
 }
 function loadoutFor(p){
  const list=p&&p.loadouts;
  if(!list||!list.length)return null;
  const id=(career.loadout34&&career.loadout34[p.id])||'clean';
  return list.find(l=>l.id===id)||list[0];
 }
 function begin(a){
  const loadout=loadoutFor(a.p);
  let bombs=0,rockets=0;
  if(loadout)for(const it of loadout.items){if(it.type==='bomb')bombs+=it.count;else rockets+=it.count;}
  st={player:a,planeId:a.p.id,loadout,bombs,rockets};
  coolBomb=coolRocket=0;
  if(dropBtn)dropBtn.style.display=bombs>0?'':'none';
  if(rocketBtn)rocketBtn.style.display=rockets>0?'':'none';
 }
 function drop(){
  if(!st||st.bombs<=0||!st.player||!st.player.alive||st.player.grounded||coolBomb>0)return;
  const a=st.player, v=a.forward.clone().multiplyScalar(a.speed);
  v.y-=2;
  const o=a.pos.clone();o.y-=1.6;
  spawn('bomb',a,o,v);st.bombs--;coolBomb=.45;notify('Бомба сброшена',1.2);
 }
 function launch(){
  if(!st||st.rockets<=0||!st.player||!st.player.alive||st.player.grounded||coolRocket>0)return;
  const a=st.player, v=a.forward.clone().multiplyScalar(a.speed+140);
  const o=a.pos.clone().addScaledVector(a.forward,1.6);
  spawn('rocket',a,o,v);st.rockets--;coolRocket=.35;notify('Ракета пущена',1.0);
 }
 function aimPoint(a){
  const h=Math.max(1,a.pos.y-terrainHeight(a.pos.x,a.pos.z)-a.restY);
  const t=Math.sqrt(2*h/G);
  const x=a.pos.x+a.forward.x*a.speed*t, z=a.pos.z+a.forward.z*a.speed*t;
  return {x,z,y:terrainHeight(x,z)};
 }
 function ensureUI(){
  if(!dropBtn){
   const host=document.getElementById('buttons');
   if(!host)return;
   dropBtn=document.createElement('button');dropBtn.id='drop34';dropBtn.textContent='БОМБЫ';dropBtn.style.display='none';
   dropBtn.onclick=drop;host.appendChild(dropBtn);
   rocketBtn=document.createElement('button');rocketBtn.id='rocket34';rocketBtn.textContent='РАКЕТЫ';rocketBtn.style.display='none';
   rocketBtn.onclick=launch;host.appendChild(rocketBtn);
  }
  if(!sightEl){
   sightEl=document.createElement('div');sightEl.id='bombSight34';
   sightEl.style.cssText='position:absolute;width:38px;height:38px;margin:-19px 0 0 -19px;border:2px solid #ffd25a;border-radius:50%;pointer-events:none;display:none;z-index:5;box-shadow:0 0 8px #ffd25a88';
   const g=document.getElementById('game');if(g)g.appendChild(sightEl);
  }
 }
 function update(dt){
  ensureUI();
  if(coolBomb>0)coolBomb-=dt;
  if(coolRocket>0)coolRocket-=dt;
  if(player&&player.alive&&(!st||st.player!==player))begin(player);
  for(let i=items.length-1;i>=0;i--){
   const it=items[i];
   it.life-=dt;it.vel.y-=G*dt;it.pos.addScaledVector(it.vel,dt);
   it.m.position.copy(it.pos);
   if(it.vel.lengthSq()>1){const p=it.pos,q=it.vel;it.m.lookAt(p.x+q.x,p.y+q.y,p.z+q.z);}
   let boom=it.life<=0||it.pos.y<=terrainHeight(it.pos.x,it.pos.z)+.5;
   if(!boom)for(const e of enemies){if(e.alive&&e.pos.distanceTo(it.pos)<9){boom=true;break;}}
   if(boom){
    blast(it.pos,it.type==='bomb'?BOMB_R:ROCKET_R,it.type==='bomb'?BOMB_D:ROCKET_D,it.owner);
    scene.remove(it.m);it.m.geometry.dispose();it.m.material.dispose();items.splice(i,1);
   }
  }
  if(sightEl){
   const show=st&&st.loadout&&st.loadout.sight&&st.bombs>0&&player&&player.alive&&!player.grounded&&mode==='battle';
   if(show){
    const p=aimPoint(player), v=new V(p.x,p.y,p.z).project(camera);
    if(v.z<1){
     sightEl.style.display='block';
     sightEl.style.left=((v.x*.5+.5)*innerWidth)+'px';
     sightEl.style.top=((-v.y*.5+.5)*innerHeight)+'px';
    }else sightEl.style.display='none';
   }else sightEl.style.display='none';
  }
 }
 function reset(){
  for(const it of items){scene.remove(it.m);it.m.geometry.dispose();it.m.material.dispose();}
  items.length=0;st=null;
  if(dropBtn)dropBtn.style.display='none';
  if(rocketBtn)rocketBtn.style.display='none';
  if(sightEl)sightEl.style.display='none';
 }
 return {update,reset,drop,launch,aimPoint,begin,groundTargets,blast};
})();