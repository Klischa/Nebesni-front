const fs=require('fs');
const file=process.argv[2],dir=process.argv[3];
let s=fs.readFileSync(file,'utf8');
if(s.includes('const SPEC34='))throw new Error('Патч уже применён');
const spec=fs.readFileSync(dir+'/sf34_spec.js','utf8');
const fn=fs.readFileSync(dir+'/sf34_fn.js','utf8');
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const flex=t=>esc(t).replace(/\s+/g,'\\s*');
function edit(anchor,make){
 const re=new RegExp(flex(anchor),'g');
 const n=(s.match(re)||[]).length;
 if(n!==1)throw new Error('Якорь найден '+n+' раз: '+anchor);
 s=s.replace(re,m=>make(m));
}
edit('function groundLoad34(p,cfg){',m=>spec+m);
edit("'career-30':{role:'escort'",m=>"'career-19':{role:'escort',foe:'USSR',prefer:['la5','yak1'],enemies:3,need:2,ally:[{prefer:['ju88a4'],gas:.6},{prefer:['he111h6'],gas:.6},{prefer:['ju87b2'],gas:.6}]},\n  "+m);
edit('const supported=m=>',m=>m+'Boolean(SPEC34[m.id])||');
edit('function begin(m,a){',m=>fn+m);
edit("const air=AIR34[m.id]||ESC34[m.id]||(cfg?{role:'ground'}:null);",()=>"const air=AIR34[m.id]||ESC34[m.id]||SPEC34[m.id]||(cfg?{role:'ground'}:null);");
edit("else if(air.role==='escort')escort34(air,year,a.p.n);",m=>m+"\n   else if(air.role==='special')special34(air,year,a);");
edit('setGas(.72);close();',()=>"setGas(.72);if(air&&air.role==='special')specialStart34(air,a);close();");
edit("if(groundTick34(dt))return;\n   }else if(s.role==='bombers'){",()=>"if(groundTick34(dt))return;\n   }else if(s.role==='special'){\n    if(specialTick34(dt))return;\n   }else if(s.role==='bombers'){");
edit("}else if(s.role==='ground'){text+=groundHud34(s);",m=>"}else if(s.role==='special'){text+=specialHud34(s);\n   "+m);
edit('function reset(){if(state){state.marker.remove();',m=>m+'for(const o of state.extra34||[]){scene.remove(o.root);o.root.traverse(x=>{x.geometry?.dispose();x.material?.dispose();});o.marker?.remove();}');
fs.writeFileSync(file+'.tmp',s);
fs.renameSync(file+'.tmp',file);
console.log('Патч применён: 10 правок');
