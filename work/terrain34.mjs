// Один источник высоты для отрисовки, столкновений и маршрутов.
const terrainClamp34 = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
const terrainSmooth34 = (a) => {const s=terrainClamp34(a,0,1);return s*s*(3-2*s);};
const terrainRng34 = (seed) => () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const terrainWater34 = new Set(['bay','frozen-bay','coast','wetland','island','delta','cape','bridges','river','lake','ice-gates','port','aurora']);
export function createTerrain34(profile) {
 const {seed,width,relief,hills,form,season,weather,surface,trees}=profile;
 if (![seed,width,relief,hills,trees].every(Number.isFinite) || width<=0 || hills<1 || hills>32) throw new TypeError('Неверные параметры карты');
 const rnd=terrainRng34(seed), phase=rnd()*Math.PI*2;
 const winter=season==='winter';
 const water=terrainWater34.has(form);
 const lobes=Array.from({length:hills},(_,i)=>{
  const phi=i*2.399+phase, distance=650+rnd()*2400;
  return {x:Math.cos(phi)*distance,z:Math.sin(phi)*distance,rx:width*(.60+rnd()*.75),rz:width*(.57+rnd()*.88),h:relief*(.42+rnd()*.57)};
 });
 function heightAt(x,z){
  const u=x/width, v=z/width, r=Math.hypot(u,v);
  const bend=Math.sin(v*.77+phase)*.54+Math.sin(v*1.83)*.14;
  const channel=Math.abs(u-bend);
  const undulation=.5+.25*Math.sin(u*1.35+v*.61+phase)+.25*Math.cos(v*1.71-u*.42);
  let acc=0, peak=0;
  for(const l of lobes){
   const d2=((x-l.x)/l.rx)**2+((z-l.z)/l.rz)**2;
   if(d2>=1)continue;
   const hill=(1-d2)**2*l.h;
   acc+=hill;peak=Math.max(peak,hill);
  }
  const hill=.72*peak+.18*acc;
  const bank=(w)=>terrainSmooth34((channel-w)*1.55);
  const rim=(r0)=>terrainSmooth34((r-r0)*1.25);
  const land=(q)=>terrainSmooth34(q*2.2)*(8+hill+relief*.31*undulation);
  let h;
  switch(form){
   case 'valley': h=6+bank(.35)*(relief*.42+hill)+relief*.14*undulation;break;
   case 'bay': h=land(r-1.8+Math.sin(Math.atan2(v,u)*3+phase)*.78);break;
   case 'coast': h=land(.18-u+.46*Math.sin(v*.95+phase));break;
   case 'hills': h=6+relief*(.16+.54*undulation)+hill*.52;break;
   case 'wetland': h=land(Math.sin(u*1.21+phase)*.64+Math.cos(v*1.46)*.58-.14)*.62;break;
   case 'canyon': h=10+bank(.40)*(relief*.64+hill*.62);break;
   case 'plateau': h=8+relief*.71*terrainSmooth34(2.25-r)+hill*.51;break;
   case 'mesa': h=10+relief*.63*terrainSmooth34((hill/relief-.21)*5)+relief*.08*undulation;break;
   case 'island': h=land(2.01-r)+Math.max(0,hill-relief*.48)*.70;break;
   case 'delta': h=land(Math.min(Math.abs(u-bend),Math.abs(u+bend-v*.34))-.26)*.83;break;
   case 'meadow': h=12+relief*.32*undulation+hill*.65;break;
   case 'cape': h=land(1.3-Math.abs(u+.28*Math.sin(v))-.42*v);break;
   case 'bridges': h=land(channel-.30);break;
   case 'basin': h=12+rim(1.08)*(hill*.73+relief*.40)+relief*.12*undulation;break;
   case 'front': h=10+hill*.87+relief*.28*terrainSmooth34(Math.sin(u-v*.48+phase));break;
   case 'airstrip': h=4+rim(.9)*(hill*.83+relief*.34*undulation);break;
   case 'forest': h=10+relief*.35*undulation+hill*.76;break;
   case 'river': h=land(channel-.36)*(1+.34*undulation);break;
   case 'pass': h=14+relief*.60*bank(.33)+hill*.52*bank(.12);break;
   case 'frozen-bay': h=land(r-1.62+Math.cos(Math.atan2(v,u)*2)*.41+v*.24);break;
   case 'ridge': h=9+relief*.59*Math.exp(-2.4*(u-v*.48-.7)**2)+hill*.70;break;
   case 'tundra': h=2+hill*.45+relief*.24*undulation;break;
   case 'lake': h=land(r-1.56+.12*Math.sin(v*3));break;
   case 'taiga': h=8+hill*.79+relief*.31*undulation;break;
   case 'ice-gates': h=land(channel-.56)*(1+.55*Math.exp(-2*v*v));break;
   case 'white-ridge': h=11+relief*.65*Math.exp(-2.6*(v+Math.sin(u*.74))**2)+hill*.67;break;
   case 'port': h=land(Math.max(-v-.05,Math.abs(u)-1.15)+.16*Math.cos(v*2.4));break;
   case 'ledge': h=5+relief*.73*terrainSmooth34((u+.2-bend)*2)+hill*.66;break;
   case 'beacon': h=3+hill*.57+relief*.37*Math.exp(-r*r*.71);break;
   case 'aurora': h=land(Math.max(channel-.92,.52-Math.hypot(u-.63,v+.56)));break;
   default: throw new RangeError('Неизвестная карта: '+form);
  }
  return terrainClamp34(h,0,430);
 }
 const tint={grass:0x6e884c,water:0x518866,chalk:0xb7b3a0,wheat:0xae9857,marsh:0x66765a,rock:0x8d8677,sand:0xad7251,river:0x82915d,snow:0xdee7ed,ice:0xb0c3d0}[surface];
 const fog={clear:[1150,5400,0xb8cdda],dusk:[620,3600,0x8f88a4],storm:[360,2600,0x5d6f83],fog:[160,1850,0xbac6cd],snow:[230,2100,0xc5d3dd],night:[700,4150,0x263f5c],wind:[780,4500,0xa5bdce]}[weather];
 return {heightAt, water, trees, tint, winter, fog, waterTint:winter?0x809fae:0x285874, seed};
}
