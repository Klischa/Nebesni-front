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
const cnt={};for(const p of planes){const k=p.n+'/'+p.classId;cnt[k]=(cnt[k]||0)+1;}
console.log(JSON.stringify(cnt));
const ns=[...new Set(planes.map(p=>p.n))];const cls=[...new Set(planes.map(p=>p.classId))];
for(const n of ns)for(const c of cls)if(!cnt[n+'/'+c])console.log('НЕТ КЛАССА',n,c);
console.log('Самолёты миссий:',CAREER34.map((m,i)=>(i+1)+':'+m.plane+'('+(planes.find(p=>p.id===m.plane)?.ammo??'?')+')').join(' '));
