'use strict';
const fs=require('fs');
const [file,testFile]=process.argv.slice(2);
let s=fs.readFileSync(file,'utf8');
let t=fs.readFileSync(testFile,'utf8');
function rep(src,a,b,label){const n=src.split(a).length-1;if(n!==1)throw new Error(label+': найдено совпадений '+n);return src.replace(a,()=>b);}

// 1. I ранг всех классов доступен сразу
s=rep(s,`if(p.rank===1&&p.classId==='fighter')career.owned[p.id]=true;`,`if(p.rank===1)career.owned[p.id]=true;`,'owned');

// 2. Перехват: длинный маршрут разведчика + прикрытие
s=rep(s,`const e=spawn34(pick34(air,year,1)[0],900,altitude+30,-1500,'recon');`,`const e=spawn34(pick34(air,year,1)[0],2600,altitude+30,-3300,'recon');`,'recon spawn');
s=rep(s,`route34(e,[new V(1600,altitude,-2400),new V(-400,altitude+80,-3300),new V(-2600,altitude,-2000),new V(-3900,altitude,-300)],.8);`,`route34(e,[new V(1200,altitude,-1200),new V(-600,altitude+80,-600),new V(-1800,altitude,-2400),new V(-600,altitude+60,-3500),new V(-3900,altitude,-1800)],.8);
    const ep=pick34({nation:air.nation,cls:'fighter',prefer:[]},year,2);
    for(let i=0;i<2;i++){const f=spawn34(ep[i%ep.length],2400+i*420,altitude+150,-3500+i*250,null);f.hunter34=true;}`,'recon route');
s=rep(s,`if(!e.alive){endBattle(true,'Разведчик сбит. Сведения не дошли до противника.');return;}`,`if(!e.alive){if(!alive.length){endBattle(true,'Разведчик и прикрытие сбиты. Сведения не дошли до противника.');return;}if(!s.reconDown){s.reconDown=true;notify('Разведчик сбит! Его прикрытие атакует — отбейся',3);}}`,'recon win');
s=rep(s,`if((e.wp34===e.path34.length-1&&Math.hypot(last.x-e.pos.x,last.z-e.pos.z)<260)||Math.hypot(e.pos.x,e.pos.z)>3950){endBattle(false,'Разведчик ушёл из зоны');return;}`,`if(e.alive&&((e.wp34===e.path34.length-1&&Math.hypot(last.x-e.pos.x,last.z-e.pos.z)<260)||Math.hypot(e.pos.x,e.pos.z)>3950)){endBattle(false,'Разведчик ушёл из зоны');return;}`,'recon escape');
s=rep(s,`text+=' · До разведчика: '+Math.round(a.pos.distanceTo(e.pos))+' м';`,`text+=(e.alive?' · До разведчика: '+Math.round(a.pos.distanceTo(e.pos))+' м':' · Разведчик сбит')+' · Прикрытие: '+(alive-(e.alive?1:0));`,'recon hud');

// 3. Сопровождение: маршрут туда-обратно и засада на обратном пути
s=rep(s,`:[new V(x,alt,-1400),new V(x+500,alt+40,-2600),new V(x,alt,-3700)];`,`:[new V(x,alt,-1400),new V(x+500,alt+40,-2600),new V(x+150,alt,-3500),new V(x-1500,alt+30,-2700),new V(x-2400,alt,-900)];`,'escort route');
s=rep(s,`s.late=cfg.late||0;s.lateWp=cfg.ret?2:1;s.lateZ=cfg.ret?1900:-3500;`,`s.late=(cfg.late||0)+(cfg.late?0:2);s.lateWp=cfg.ret?2:3;s.lateZ=cfg.ret?1900:300;`,'escort late');
s=rep(s,`for(let i=0;i<cfg.enemies-s.late;i++)foe34(i,-2500);`,`for(let i=0;i<cfg.enemies-(cfg.late||0);i++)foe34(i,-2500);`,'escort initial');

// 4. Поиск: три сектора, охотник, барражирование 6 с
s=rep(s,`const x=Math.round(Math.sin(ang)*1700),z=Math.round(-1300-Math.abs(Math.cos(ang))*1200);`,`s.sectors=[0,1,2].map(i=>{const q=ang+i*2.1;return new V(Math.round(Math.sin(q)*2200),0,Math.round(-1200-Math.abs(Math.cos(q))*1600));});s.realSector=seed%3;s.sector=0;s.found=false;s.hunt=false;s.loiter=0;
   const x=s.sectors[s.realSector].x,z=s.sectors[s.realSector].z;`,'search setup');
s=rep(s,`s.flare.position.y=20+ph*65;s.flare.visible=ph<3.4;`,`s.flare.position.y=20+ph*65;s.flare.visible=s.found&&ph<3.4;
   if(!s.hunt&&(s.sector>=1||s.t34>70)){s.hunt=true;const fp=planes.filter(p=>p.n!==a.p.n&&p.classId==='fighter').sort((p,q)=>Math.abs(p.year-a.p.year)-Math.abs(q.year-a.p.year))[0];if(fp){const h=spawn34(fp,-s.wreck.x||1500,s.alt+160,-3500,null);h.hunter34=true;notify('Вражеский охотник прочёсывает район!',3);}}
   if(!s.found){const c=s.sectors[s.sector];if(Math.hypot(a.pos.x-c.x,a.pos.z-c.z)<520){if(s.sector===s.realSector){s.found=true;notify('Сигнальные ракеты! Снизься ниже 380 м и кружи над огнями 6 с',4);}else{s.sector++;notify('Сектор '+s.sector+' пуст. Курс на сектор '+(s.sector+1),3);}}return false;}`,'search tick');
s=rep(s,`if(Math.hypot(a.pos.x-s.wreck.x,a.pos.z-s.wreck.z)<230&&a.pos.y-gy<380){endBattle(true,'Пропавший самолёт найден, координаты переданы спасателям. Посадка не требуется.');return true;}`,`if(Math.hypot(a.pos.x-s.wreck.x,a.pos.z-s.wreck.z)<300&&a.pos.y-gy<380){s.loiter+=dt;if(s.loiter>=6){endBattle(true,'Пропавший самолёт найден, спасатели вышли по вашим координатам. Посадка не требуется.');return true;}}else s.loiter=Math.max(0,s.loiter-dt*.5);`,'search win');
s=rep(s,`const dx=s.wreck.x-a.pos.x,dz=s.wreck.z-a.pos.z,d=Math.hypot(dx,dz);`,`const dx=s.wreck.x-a.pos.x,dz=s.wreck.z-a.pos.z,d=Math.hypot(dx,dz),c=s.sectors[s.sector];`,'search hud 1');
s=rep(s,`if(d<1300){mark(s.wreckObj.marker,s.wreck,'СИГНАЛЬНЫЕ ОГНИ · '+Math.round(d)+' м','#ff9a6a');t=' · Снизься ниже 380 м над огнями';}`,`if(s.found){mark(s.wreckObj.marker,s.wreck,'СИГНАЛЬНЫЕ ОГНИ · '+Math.round(d)+' м','#ff9a6a');t=' · Кружи ниже 380 м над огнями: '+s.loiter.toFixed(1)+'/6 с';}`,'search hud 2');
s=rep(s,`else{s.wreckObj.marker.style.display='none';const r=angleDiff(Math.atan2(dx,-dz),a.heading);t=' · Огни видны '+(Math.abs(r)<.4?'впереди':Math.abs(r)>2.4?'сзади':r>0?'справа':'слева');}`,`else{s.wreckObj.marker.style.display='none';mark(s.marker,new V(c.x,terrainHeight(c.x,c.z)+150,c.z),'СЕКТОР '+(s.sector+1)+'/3 · '+Math.round(Math.hypot(c.x-a.pos.x,c.z-a.pos.z))+' м','#9dffdc');t=' · Осмотри сектор '+(s.sector+1)+' из 3';}if(s.hunt)t+=' · В районе вражеский охотник';`,'search hud 3');

// 5. Тесты под новую логику
t=rep(t,`s=start(17);go(new V(s.wreck.x,500,s.wreck.z));assert.equal(env.result,null);go(new V(s.wreck.x,250,s.wreck.z));verify(true);`,`s=start(17);for(const q of s.sectors.slice(0,s.realSector+1))go(new V(q.x,500,q.z));assert.ok(s.found);assert.equal(env.result,null);go(new V(s.wreck.x,250,s.wreck.z));assert.equal(env.result,null);c.tick(7);verify(true);`,'test search');
t=rep(t,`console.log('OK: 55`,`s=start(3);assert.equal(env.enemies.length,3);env.enemies[0].alive=false;c.tick(.016);assert.equal(env.result,null);for(const e of env.enemies)e.alive=false;c.tick(.016);verify(true);
s=start(2);assert.equal(s.late,2);assert.equal(s.allies[0].path34.length,5);
console.log('OK: 55`,'test recon');

fs.writeFileSync(file,s);fs.writeFileSync(testFile,t);
console.log('Патч геймплея применён');
