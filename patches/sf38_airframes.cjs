'use strict';
const fs=require('fs'),path=require('path');
const file=process.argv[2];
if(!file)throw new Error('Не указан index.html');
let s=fs.readFileSync(file,'utf8');
if(s.includes('const AIRFRAME38=')){console.log('AIRFRAMES38 уже применён — пропуск');process.exit(0);}
const lib=fs.readFileSync(path.join(__dirname,'airframes38.js'),'utf8');
const before=s.length;
function rep(from,to,label){const n=s.split(from).length-1;if(n!==1)throw new Error('Якорь «'+label+'» найден '+n+' раз');s=s.replace(from,()=>to);}
rep('function fuselage(root,p){\n',lib+'\nfunction fuselage(root,p){\n if(AIRFRAME38[p.id]){fuselage38(root,p);return;}\n','fuselage');
rep(' box(root,0x25292b,0,cabinY+.22,cabinZ-.49,.54,.28,.12);\n',' box(root,0x25292b,0,cabinY+.22,cabinZ-.49,.54,.28,.12);\n if(p.gunner){if(p.engines===2)dorsal38(root,p,L*.10);else rearCabin38(root,p,cabinY,cabinZ);}\n','место стрелка');
rep('const zc=.24,rx=R*bodyR31(zc-.03),ry=rx*1.12;','const zc=.24,b38=bodyAt38(p,zc-.03),rx=b38[0],ry=b38[1];','декали');
rep("  const rr=R*bodyR31(zn)*1.004;\n  const ring=mesh(near,geo('panel31',()=>new T.TorusGeometry(1,.02,4,40)),dark,0,0,zn*L);\n  ring.scale.set(rr,rr*1.12,1);","  const [pw,ph,py]=bodyAt38(p,zn);\n  const ring=mesh(near,geo('panel31',()=>new T.TorusGeometry(1,.02,4,40)),dark,0,py,zn*L);\n  ring.scale.set(pw*1.004,ph*1.004,1);",'панели обшивки');
rep(' // Пилот и прицел\n ball(near,0x4b5a3c',' // Пилот и прицел\n if(!AIRFRAME38[p.id]){\n ball(near,0x4b5a3c','пилот');
rep(' box(near,glass,0,cabinY+.47,cabinZ-.47,.12,.08,.01);\n',' box(near,glass,0,cabinY+.47,cabinZ-.47,.12,.08,.01);\n }\n','прицел');
rep(' // Антенный канатик и посадочная фара\n',' rivets38(near,p,dark);\n // Антенный канатик и посадочная фара\n','клёпки');
fs.writeFileSync(file+'.tmp38',s);
fs.renameSync(file+'.tmp38',file);
console.log('Патч AIRFRAMES38 применён: '+before+' → '+s.length+' байт');
