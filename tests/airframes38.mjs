import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const THREE=await import('/data/data/com.termux/files/home/skyfront33/three.module.js');
const src=fs.readFileSync(process.argv[2]||'work/index.html','utf8');
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,'Нет блока: '+a);return src.slice(i,j);}
const ctx=vm.createContext({T:THREE,console,mobile:true,devicePixelRatio:1,
 document:{createElement:()=>({width:0,height:0,getContext:()=>null})},
 localStorage:{getItem:()=>null,setItem(){}},
 renderer:{capabilities:{getMaxAnisotropy:()=>4},setPixelRatio(){},setSize(){}}});
vm.runInContext('const V=T.Vector3,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0);\n'+cut('const planes=[];','\nconst CAREER34 = [')+'\n'+cut('const materials=new Map();','function surfaces(')+'\nglobalThis.API={planes,createModel,AIRFRAME38,setQ(q){quality31=q;}};',ctx,{filename:'airframes38-extract.js'});
const {planes,createModel,AIRFRAME38,setQ}=ctx.API;
assert.ok(planes.length>=55,'Мало самолётов: '+planes.length);
const bb=new THREE.Box3(),size=new THREE.Vector3(),report=[];
for(const q of ['low','med','high']){
 setQ(q);
 let maxT=0,maxId='';
 for(const p of planes){
  const m=createModel(p),names=new Map();let tris=0;
  m.root.updateMatrixWorld(true);
  m.root.traverse(o=>{
   if(o.name)names.set(o.name,(names.get(o.name)||0)+1);
   const g=o.geometry;if(!g)return;
   const a=g.getAttribute('position').array;
   for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i]))assert.fail(p.id+': нечисловая вершина ('+(o.name||'без имени')+')');
   tris+=(g.index?g.index.count:a.length/3)/3;
  });
  bb.makeEmpty().expandByObject(m.near).getSize(size);
  assert.ok(size.x<=p.span*1.08&&size.z<=p.len*1.25+1&&size.y<6,p.id+': габариты '+size.toArray().map(v=>v.toFixed(2)).join('x'));
  const f=AIRFRAME38[p.id];
  if(f){
   assert.equal(names.get('airframe38-hull'),1,p.id+': корпус');
   assert.equal(names.get('airframe38-glazing')||0,f.glaze?1:0,p.id+': остекление носа');
   assert.equal(names.get('airframe38-seat')||0,f.cabin?(f.cabin[5]==='single'?1:2):0,p.id+': число мест');
  }
  const crew=(names.get('gunner38')||0)+((names.get('airframe38-seat')||0)>=2?1:0);
  assert.equal(crew>=1,!!p.gunner,p.id+': место стрелка');
  assert.equal(names.has('airframe38-rivets'),q==='high',p.id+': клёпки на '+q);
  if(tris>maxT){maxT=tris;maxId=p.id;}
 }
 report.push(q+': максимум '+Math.round(maxT)+' треуг. ('+maxId+')');
}
function hullBox(id){let g=null;createModel(planes.find(p=>p.id===id)).root.traverse(o=>{if(o.name==='airframe38-hull')g=o.geometry;});assert.ok(g,id+': нет корпуса');g.computeBoundingBox();return g.boundingBox;}
const ju=hullBox('ju88a4'),he=hullBox('he111h6');
assert.ok(Math.abs((he.max.y-he.min.y)-(ju.max.y-ju.min.y))>.1,'Ju 88 и He 111 одной высоты');
console.log('OK: '+planes.length+' моделей x 3 уровня качества; индивидуальные корпуса: '+Object.keys(AIRFRAME38).join(', '));
console.log(report.join('\n'));
