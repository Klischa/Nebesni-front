// ---------- SkyFront 3.8: индивидуальные фюзеляжи, кабины экипажа и клёпки (только визуал) ----------
// rows: [доля длины по Z, полуширина, полувысота, смещение оси по Y], м; glaze — остеклённые секции носа;
// cabin: [Z, Y, полуширина, полувысота, полудлина, компоновка].
const AIRFRAME38={
 ju88a4:{rows:[[-.50,.05,.05,-.24],[-.47,.39,.38,-.22],[-.413,.68,.54,-.14],[-.34,.85,.67,-.08],[-.22,.94,.91,-.02],[-.07,.92,.94,0],[.12,.72,.77,0],[.32,.43,.46,.05],[.50,.08,.13,.09]],glaze:2,cabin:[-3.62,.53,.68,.78,1.58,'side']},
 he111h6:{rows:[[-.50,.12,.12,.10],[-.473,.59,.53,.12],[-.43,.96,.78,.10],[-.376,1.12,.94,.06],[-.29,1.13,.99,.02],[-.11,1.10,1.02,0],[.11,.86,.84,0],[.31,.52,.57,.05],[.50,.11,.16,.10]],glaze:3},
 il2single:{rows:[[-.47,.47,.55,.03],[-.41,.63,.69,.04],[-.29,.67,.76,.03],[-.10,.71,.82,0],[.02,.68,.78,0],[.18,.47,.61,-.02],[.34,.28,.40,.02],[.50,.07,.13,.06]],cabin:[-.28,.66,.48,.59,.89,'single']},
 il2double:{rows:[[-.47,.47,.55,.03],[-.41,.63,.69,.04],[-.29,.67,.76,.03],[-.10,.71,.82,0],[.02,.68,.76,0],[.18,.54,.63,-.02],[.34,.28,.40,.02],[.50,.07,.13,.06]],cabin:[.17,.57,.49,.64,1.61,'tandem']},
 ju87b2:{rows:[[-.47,.41,.46,.04],[-.41,.55,.62,.02],[-.30,.64,.79,-.06],[-.11,.69,.87,-.09],[.05,.64,.75,-.02],[.20,.43,.57,0],[.34,.28,.41,.03],[.50,.07,.13,.07]],cabin:[.22,.56,.47,.63,1.64,'tandem']},
 pe2:{rows:[[-.50,.04,.05,-.14],[-.466,.35,.38,-.13],[-.421,.55,.58,-.09],[-.34,.70,.70,-.03],[-.17,.80,.81,0],[.06,.67,.70,0],[.29,.36,.48,.06],[.50,.07,.13,.08]],glaze:2,cabin:[-2.54,.54,.51,.61,.94,'single']}
};
const noseGlass38=new T.MeshLambertMaterial({color:0x446978,emissive:0x0b1a22,side:T.DoubleSide});
const frame38=0x343d37;
function bodyAt38(p,z){
 const rows=AIRFRAME38[p.id]?.rows;
 if(!rows){const r=(p.engine==='radial'?.77:p.feature==='bigchin'?.72:.59)*bodyR31(z);return [r,r*1.12,0];}
 if(z<=rows[0][0])return rows[0].slice(1);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(z<=b[0]){const t=(z-a[0])/(b[0]-a[0]);return [1,2,3].map(j=>a[j]+t*(b[j]-a[j]));}
 }
 return rows[rows.length-1].slice(1);
}
function skin38(p,z,a,lift=0){
 const [w,h,y]=bodyAt38(p,z);
 return [(w+lift)*Math.cos(a),y+(h+lift)*Math.sin(a),z*p.len];
}
function finishGeo38(pos,idx){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
// Корпус и остекление — отдельные сетки с одиночными материалами (без массивов материалов).
function hullGeo38(p,n,glassPart){
 const f=AIRFRAME38[p.id],rows=f.rows,gl=f.glaze||0;
 return geo('airframe38:'+p.id+':'+n+(glassPart?':glass':':body'),()=>{
  const pos=[],idx=[];
  for(const [z] of rows)for(let j=0;j<n;j++)pos.push(...skin38(p,z,j*TAU/n));
  for(let i=1;i<rows.length;i++){
   if((i<=gl)!==glassPart)continue;
   for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);}
  }
  for(const end of [0,rows.length-1]){
   if((end===0&&gl>0)!==glassPart)continue;
   const row=rows[end],center=pos.length/3;
   pos.push(0,row[3],row[0]*p.len);
   for(let j=0;j<n;j++){const a=end*n+j,b=end*n+(j+1)%n;idx.push(center,end?a:b,end?b:a);}
  }
  return finishGeo38(pos,idx);
 });
}
function hull38(root,p,n){
 mesh(root,hullGeo38(p,n,false),p.color).name='airframe38-hull';
 if(AIRFRAME38[p.id].glaze)mesh(root,hullGeo38(p,n,true),noseGlass38).name='airframe38-glazing';
}
function frameRing38(parent,y,z,w,h){
 const m=mesh(parent,geo('frame',()=>new T.TorusGeometry(.48,.024,4,16,PI)),frame38,0,y,z);
 m.scale.set((w+.012)/.48,(h+.015)/.48,.74);
 return m;
}
function nosePanes38(root,p){
 const f=AIRFRAME38[p.id],n=segHi31()?32:18;
 const g=geo('airframe38-panes:'+p.id+':'+n,()=>{
  const pos=[],idx=[];
  const strip=(a,b,c,d)=>{const i=pos.length/3;pos.push(...a,...b,...c,...d);idx.push(i,i+1,i+2,i+1,i+3,i+2);};
  for(let i=1;i<=f.glaze;i++){
   const z=f.rows[i][0],a=z-.014/p.len,b=z+.014/p.len;
   for(let j=0;j<n;j++){const u=j*TAU/n,v=(j+1)*TAU/n;strip(skin38(p,a,u,.012),skin38(p,a,v,.012),skin38(p,b,u,.012),skin38(p,b,v,.012));}
  }
  for(const k of [0,1/7,1/4,.38,.5,.64,.86]){
   const a=k*TAU;
   for(let i=1;i<=f.glaze;i++){
    const z0=f.rows[i-1][0],z1=f.rows[i][0];
    strip(skin38(p,z0,a-.024,.014),skin38(p,z0,a+.024,.014),skin38(p,z1,a-.024,.014),skin38(p,z1,a+.024,.014));
   }
  }
  return finishGeo38(pos,idx);
 });
 mesh(root,g,frame38).name='airframe38-nose-frames';
}
function crew38(seat){
 box(seat,0x343537,0,0,0,.30,.085,.29);
 box(seat,0x4e473a,0,.136,.121,.28,.30,.07);
 if(quality31!=='low'){
  ball(seat,0x50583e,0,.155,-.027,.122,.149,.096);
  ball(seat,0x765a43,0,.324,-.05,.082,.088,.081);
 }
}
function cabin38(root,p){
 const f=AIRFRAME38[p.id];
 if(f.glaze)nosePanes38(root,p);
 if(!f.cabin)return;
 const [z,y,w,h,d,layout]=f.cabin;
 const c=group(root,0,y,z);c.name='airframe38-canopy-'+layout;
 ball(c,0x242c2a,0,-.035,0,w*.97,.15,d*.90);
 ball(c,glass,0,.065,0,w,h,d).renderOrder=3;
 for(const t of layout==='single'?[-.56,.50]:[-.65,-.19,.27,.64]){const k=Math.sqrt(1-t*t);frameRing38(c,.065,t*d,w*k,h*k);}
 for(const s of [-1,1])box(c,frame38,s*w*.8,.065,0,.045,.045,d*1.18);
 const places=layout==='tandem'?[[0,-d*.31],[0,d*.35]]:layout==='side'?[[-w*.40,-d*.16],[w*.40,-d*.10]]:[[0,d*.12]];
 for(const [x,zz] of places){const seat=group(c,x,.13,zz);seat.name='airframe38-seat';crew38(seat);}
}
// Верхняя стрелковая точка (двухмоторные и бомбардировщики с одноместной кабиной пилота).
function dorsal38(root,p,z){
 const [,h,y]=bodyAt38(p,z/p.len);
 const c=group(root,0,y+h-.04,z);c.name='gunner38';
 ball(c,glass,0,0,0,.36,.34,.62).renderOrder=3;
 frameRing38(c,0,0,.36,.34);
 frameRing38(c,0,.36,.36*.81,.34*.81);
 const mg=cyl(c,0x2c3233,0,.2,.55,.028,.7,6);mg.rotation.x=PI/2;
 if(quality31!=='low')ball(c,0x765a43,0,.12,0,.08,.088,.08);
 return c;
}
// Задняя кабина стрелка за пилотом (одномоторные двухместные самолёты).
function rearCabin38(root,p,cabinY,cabinZ){
 const c=group(root,0,cabinY+.12,cabinZ+1.02);c.name='gunner38';
 ball(c,0x242c2a,0,-.06,0,.40,.13,.70);
 ball(c,glass,0,0,0,.44,.42,.78).renderOrder=3;
 for(const t of [-.38,.36]){const k=Math.sqrt(1-t*t);frameRing38(c,0,t*.78,.44*k,.42*k);}
 const mg=cyl(c,0x2c3233,0,.24,.62,.028,.72,6);mg.rotation.x=PI/2;
 if(quality31!=='low'){ball(c,0x50583e,0,.04,.05,.12,.14,.10);ball(c,0x765a43,0,.22,.04,.08,.088,.08);}
 return c;
}
// Клёпки: одна сетка на модель, общий кэш геометрии, только уровень МАКС.
function rivets38(parent,p,dark){
 const g=geo('rivets38:'+p.id,()=>{
  const pos=[],idx=[];
  function add(z,a){
   const [w,h]=bodyAt38(p,z),r=.014;
   const dz=r/p.len,da=r/Math.max(.18,Math.hypot(w*Math.sin(a),h*Math.cos(a))),i=pos.length/3;
   pos.push(...skin38(p,z-dz,a,.007),...skin38(p,z,a+da,.007),...skin38(p,z+dz,a,.007),...skin38(p,z,a-da,.007),...skin38(p,z,a,.020));
   idx.push(i,i+1,i+4,i+1,i+2,i+4,i+2,i+3,i+4,i+3,i,i+4);
  }
  const start=AIRFRAME38[p.id]?.glaze?-.27:-.39;
  for(let j=0;j<=30;j++)for(const k of [1,4,12,15])add(start+(.41-start)*j/30,k*TAU/32);
  for(const z0 of [-.23,-.08,.15,.30,.39])for(let k=0;k<32;k+=2)add(z0,k*TAU/32);
  return finishGeo38(pos,idx);
 });
 mesh(parent,g,dark).name='airframe38-rivets';
}
function fuselage38(root,p){
 const f=AIRFRAME38[p.id],L=p.len;
 hull38(root,p,segHi31()?32:18);
 cabin38(root,p);
 const [bw,bh,by]=bodyAt38(p,-.05);
 ball(root,0xa0adb0,0,by-bh*.55,-.05*L,bw*.80,bh*.48,L*.27);
 if(p.engines!==2){
  const [nw,nh,ny]=bodyAt38(p,-.465);
  const nose=cyl(root,p.accent,0,ny,-L*.465,Math.min(nw,nh)*.92,.18,20);
  nose.rotation.x=PI/2;
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const z=-L*.39+i*.19,[w,,y]=bodyAt38(p,z/L);
   const e=box(root,0x3a3935,s*w*.97,y+.11,z,.15,.115,.14);
   e.rotation.y=s*.25;
  }
 }
 if(p.id==='ju87b2'){
  const [,h,y]=bodyAt38(p,-.36);
  box(root,p.color,0,y-h*.92,-L*.36,.62,.34,1.05);
  box(root,0x182122,0,y-h*.95,-L*.36-.53,.52,.26,.06);
 }
 if(p.id==='il2single'||p.id==='il2double'){
  const [,h,y]=bodyAt38(p,-.30);
  box(root,p.color,0,y+h*.9,-L*.30,.42,.2,.9);
 }
 if(p.id==='ju88a4'||p.id==='he111h6'){
  const ju=p.id==='ju88a4',zf=ju?-.21:-.04,[,h,y]=bodyAt38(p,zf),x=ju?.10:0,gy=y-h*.92,z=zf*L,gl=ju?L*.115:L*.15;
  ball(root,p.color,x,gy,z,ju?.34:.36,ju?.30:.31,gl);
  ball(root,noseGlass38,x,gy,z+gl*.88,.21,.18,.16).name='airframe38-gondola';
 }
 if(p.gunner&&(!f.cabin||f.cabin[5]==='single'))dorsal38(root,p,L*.10);
 const fin=ball(root,p.color,0,.65,L*.397,.105,1.08,.79);
 fin.rotation.x=.23;
 box(root,p.accent,0,1.17,L*.427,.155,.23,.52);
 const antenna=box(root,0x272d2c,0,1.05,L*.17,.035,.89,.045);
 antenna.rotation.x=.14;
}
