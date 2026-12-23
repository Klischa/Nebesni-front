'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../work/index.html'),'utf8');
const extract=(from,to,include=false)=>{
 const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
 assert.ok(a>=0&&b>a,`Нет границ блока: ${from}`);
 return source.slice(a,b+(include?to.length:0));
};
class V {
 constructor(x=0,y=0,z=0){this.set(x,y,z);}
 set(x,y,z){Object.assign(this,{x,y,z});return this;}
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}
}
class Group {
 constructor(){this.position=new V();this.scale=new V(1,1,1);this.rotation=new V();this.children=[];this.visible=true;}
 add(o){this.children.push(o);}
 traverse(fn){fn(this);for(const child of this.children)child.traverse(fn);}
}
class Disposable {
 constructor(o){if(o&&typeof o==='object')Object.assign(this,o);this.color={setHex:()=>{}};}
 dispose(){}
}
class Mesh extends Group {constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
function element(){return {style:{},classList:{add(){},remove(){}},append(){},replaceChildren(){},remove(){},focus(){},addEventListener(){}};}
const dom=new Map(),save=new Map(),roots=new Set();
const env={V,T:{Group,Mesh,BoxGeometry:Disposable,CylinderGeometry:Disposable,SphereGeometry:Disposable,MeshBasicMaterial:Disposable,MeshLambertMaterial:Disposable},
 scene:{add:o=>roots.add(o),remove:o=>roots.delete(o)}, camera:{position:new V()},lodDist31:1000,
 document:{createElement:element},$:(id)=>{if(!dom.has(id))dom.set(id,element());return dom.get(id);},
 localStorage:{getItem:k=>save.get(k)||null,setItem:(k,v)=>save.set(k,v)},
 WEAPONS34:{groundTargets:[]},enemies:[],player:null,input:{fire:false},exitTime:0,mode:'hangar',battleTime:0,
 setGas(){},notify(){},orientation(){},flight(){},mark(){},silenceAudio(){}, terrainHeight:()=>0,aiControl:{},
 angleDiff:(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),
 endBattle(win,reason){assert.equal(env.result,null,'Миссия завершилась дважды');env.result={win,reason};},
 createAircraft(p){assert.ok(p,'Нет самолёта для сценария');const root=new Group();roots.add(root);return {p,model:{root},pos:root.position,forward:new V(0,0,-1),st:{hp:p.hp,speed:p.speed/3.6},stall:43,hp:p.hp,fuel:100,alive:true,parts:{engine:100},bank:0,sink:0};}
};
const body=extract('const CAMPAIGN34=(()=>{','\nlet mode=');
assert.equal(body.split('return {get active()').length,2);
const instrumented=body.replace('return {get active()','return {get testState(){return state;},get active()');
vm.runInNewContext(extract('const planes=[];','\nconst CAREER34 = [')+'\n'+extract('const CAREER34 = [','\n];',true)+'\n'+instrumented+'\nObject.assign(globalThis,{planes,CAREER34,CAMPAIGN34});',env,{filename:'campaign-extract.js',timeout:5000});
const {planes,CAREER34,CAMPAIGN34:c}=env;
c.ops36=false;
assert.equal(planes.length,55);assert.equal(new Set(planes.map(p=>p.id)).size,55);
assert.equal(CAREER34.length,30);assert.equal(new Set(CAREER34.map(m=>m.id)).size,30);
function start(n){
 c.reset();for(const e of env.enemies)roots.delete(e.model.root);if(env.player)roots.delete(env.player.model.root);
 assert.equal(roots.size,0,'Не очищены объекты предыдущей миссии');
 env.enemies.length=0;env.input.fire=false;env.exitTime=0;env.result=null;
 const m=CAREER34[n-1],p=planes.find(p=>p.id===m.plane);
 assert.ok(c.supported(m),`${m.id} заблокирована кодом`);
 env.player=env.createAircraft(p);c.begin(m,env.player);assert.equal(env.player.grounded,false);assert.equal(env.player.launched,true);
 c.hud('');c.tick(.016);assert.equal(env.result,null,`${m.id} завершилась при старте`);
 return c.testState;
}
function verify(win){assert.equal(env.result?.win,win,JSON.stringify(env.result));if(win)assert.doesNotMatch(env.result.reason,/посадку|приземлись/i);}
function go(v){env.player.pos.set(v.x,v.y,v.z);c.tick(.016);}
function follow(s){for(const v of s.pts)go(v);verify(true);}
for(let n=1;n<=30;n++)start(n);
follow(start(7));
let s=start(7);go(s.storm);assert.ok(env.player.hp<env.player.st.hp);assert.equal(env.result,null);
s=start(10);env.player.bank=.6;go(s.pts[0]);assert.equal(s.next,0);env.player.bank=0;follow(s);
start(10);env.input.fire=true;c.tick(.016);verify(false);
s=start(12);assert.ok(env.player.parts.engine<50);follow(s);
s=start(13);s.targets[0].alive=false;s.targets[1].alive=false;c.tick(.016);verify(false);
s=start(13);for(const a of s.raiders)a.alive=false;for(const x of s.targets)x.pos.z=-2400;c.tick(.016);verify(true);
s=start(15);for(const e of env.enemies)e.alive=false;c.tick(.016);assert.equal(s.wave34,2);go(s.pts[0]);assert.equal(env.result,null);
for(const e of env.enemies)e.alive=false;go(s.pts[0]);verify(true);
s=start(15);s.targets[0].alive=false;s.targets[1].alive=false;c.tick(.016);verify(false);
s=start(16);const x=env.player.pos.x;c.tick(1);assert.ok(env.player.pos.x>x);follow(s);
s=start(17);for(const q of s.sectors.slice(0,s.realSector+1))go(new V(q.x,500,q.z));assert.ok(s.found);assert.equal(env.result,null);go(new V(s.wreck.x,250,s.wreck.z));assert.equal(env.result,null);c.tick(7);verify(true);
s=start(19);for(const a of s.allies)a.safe34=true;c.tick(.016);verify(true);
s=start(19);s.allies[0].alive=false;s.allies[1].alive=false;c.tick(.016);verify(false);
s=start(23);assert.ok(env.player.fuel<6);follow(s);c.finish(true,env.result.reason);
assert.deepEqual(JSON.parse(save.get('sky-front-campaign-v34')).completed,['career-23']);
start(23);env.player.fuel=0;c.tick(.016);verify(false);
s=start(3);assert.equal(env.enemies.length,3);env.enemies[0].alive=false;c.tick(.016);assert.equal(env.result,null);for(const e of env.enemies)e.alive=false;c.tick(.016);verify(true);
s=start(2);assert.equal(s.late,2);assert.equal(s.allies[0].path34.length,5);
c.ops36=true;
s=start(1);for(const v of s.pts)go(v);assert.equal(env.result,null);assert.ok(s.ops36,'Нет боевых этапов после основной задачи');
for(let k=0;k<80&&!env.result;k++){const o=s.ops36;for(const e of env.enemies)e.alive=false;for(const g of o.ground)g.damage(1e4);if(o.wait<=0&&o.list[o.i]==='rtb')go(o.home);else c.tick(7);}
verify(true);assert.equal(s.ops36.extra,2);assert.ok(s.ops36.list.length>=7);
s=start(22);for(const e of env.enemies)e.alive=false;c.tick(.016);assert.equal(env.result,null);assert.ok(s.ops36);
console.log('OK: 55 самолётов, 30 запусков и обновлений HUD, условия победы и поражения новых миссий, отдельное сохранение.');
