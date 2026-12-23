const fs=require('fs');const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
const a="  classBar.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:5px 0';\n  $('countries').after(classBar);";
const b="  classBar.style.cssText='display:flex;flex-wrap:wrap;gap:4px;margin:0 0 8px;pointer-events:auto';\n  $('planeList').before(classBar);";
if(s.split(a).length!==2)throw new Error('Фрагмент classBar не найден однозначно');
s=s.replace(a,b);fs.writeFileSync(f,s);console.log('classBar перенесён в #panel');
