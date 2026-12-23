// SkyFront 3.4: каталог классов. Характеристики полёта и боя — игровые.
const AIRCRAFT34 = (() => {
 const classNames = Object.freeze({fighter:'Истребители', attack:'Штурмовики', bomber:'Бомбардировщики'});
 const palette = Object.freeze({
  USSR:[0x536541,0xc43529], DE:[0x5e6860,0xdeae3b], UK:[0x606951,0x292e31],
  JP:[0x58674b,0x272e2c], US:[0x65735e,0xd8ab38]
 });
 // id, название, год, скорость, прочность, поворот, урон, патроны,
 // размах, длина, тип двигателя, крыло, форма, число моторов, стрелок
 const branches = {
  USSR:{
   attack:[
    ['il2single','Ил-2 (одноместный)',1941,405,160,.83,15,660,14.6,11.6,'inline','round','belly',1,false],
    ['il2double','Ил-2 (двухместный)',1942,415,177,.79,16,720,14.6,11.6,'inline','round','belly',1,true],
    ['il10','Ил-10',1945,500,188,.90,18,740,13.4,11.1,'inline','round','belly',1,true]
   ],
   bomber:[
    ['sb2','СБ',1936,410,148,.66,7,600,20.3,12.3,'inline','round','long',2,true],
    ['pe2','Пе-2',1941,535,163,.76,10,650,17.2,12.7,'inline','round','long',2,true],
    ['tu2','Ту-2',1944,545,199,.73,15,720,18.9,13.8,'radial','round','heavy',2,true]
   ]
  },
  DE:{
   attack:[
    ['hs123a','Hs 123 A',1936,340,130,.95,9,620,10.5,8.3,'radial','round','fixed',1,false],
    ['hs129b2','Hs 129 B-2',1942,405,185,.69,17,540,14.2,9.8,'radial','square','heavy',2,false],
    ['fw190f8','Fw 190 F-8',1944,590,174,.88,17,690,10.5,9,'radial','square','heavy',1,false]
   ],
   bomber:[
    ['ju87b2','Ju 87 B-2',1940,385,151,.74,9,570,13.8,11.1,'inline','round','fixed',1,true],
    ['ju88a4','Ju 88 A-4',1941,470,187,.68,8,660,20.1,14.4,'inline','round','long',2,true],
    ['he111h6','He 111 H-6',1941,440,215,.59,7,740,22.6,16.4,'inline','ellipse','long',2,true]
   ]
  },
  UK:{
   attack:[
    ['hurricaneb','Hurricane Mk IIB',1941,510,130,.96,13,850,12.2,9.8,'inline','round','belly',1,false],
    ['hurricaneiv','Hurricane Mk IV',1943,460,163,.87,12,630,12.2,9.8,'inline','round','belly',1,false],
    ['mosquitofb6','Mosquito FB.VI',1943,600,171,.89,18,760,16.5,12.6,'inline','round','long',2,false]
   ],
   bomber:[
    ['blenheimiv','Blenheim Mk IV',1939,425,143,.67,8,640,17.2,13,'radial','round','long',2,true],
    ['wellingtoniii','Wellington Mk III',1941,405,211,.57,7,850,26.3,19.7,'radial','round','heavy',2,true],
    ['mosquitob16','Mosquito B.XVI',1944,640,170,.78,0,0,16.5,13.6,'inline','round','long',2,false]
   ]
  },
  JP:{
   attack:[
    ['ki51','Ki-51',1940,425,123,.92,9,620,12.1,9.2,'radial','round','fixed',1,true],
    ['ki45kai','Ki-45 Kai',1942,530,140,.84,17,560,15.0,11.0,'radial','round','long',2,true],
    ['ki102b','Ki-102b',1944,560,173,.79,19,570,15.6,11.5,'radial','round','heavy',2,true]
   ],
   bomber:[
    ['d3a1','D3A1',1940,385,120,.79,9,570,14.4,10.2,'radial','ellipse','fixed',1,true],
    ['b5n2','B5N2',1939,380,143,.70,0,0,15.5,10.3,'radial','round','long',1,true],
    ['d4y2','D4Y2',1944,550,155,.83,10,600,11.5,10.2,'inline','round','long',1,true]
   ]
  },
  US:{
   attack:[
    ['a36a','A-36A',1943,565,141,.95,13,880,11.3,9.8,'inline','mustang','mustang',1,false],
    ['a20g','A-20G',1943,510,171,.77,17,830,18.7,14.6,'radial','round','heavy',2,true],
    ['a26b','A-26B',1944,570,200,.78,19,990,21.3,15.2,'radial','round','heavy',2,true]
   ],
   bomber:[
    ['sbd3','SBD-3',1941,405,155,.84,12,660,12.7,10.1,'radial','round','heavy',1,true],
    ['tbf1','TBF-1',1942,440,174,.74,9,690,16.5,12.5,'radial','round','heavy',1,true],
    ['b25j','B-25J',1944,440,208,.68,15,870,20.6,16.1,'radial','round','heavy',2,true]
   ]
  }
 };
 function register(planes, addPlane) {
  const ids = new Set(planes.map(p=>p.id));
  const records = [];
  for(const [nation, classes] of Object.entries(branches)) {
   for(const [classId, rows] of Object.entries(classes)) {
    for(const [i,row] of rows.entries()) {
     const [id,name,year,speed,hp,turn,dmg,ammo,span,len,engine,wing,feature,engines,gunner] = row;
     if(ids.has(id)) throw new Error('Повтор самолёта: '+id);
     ids.add(id);
     const [color,accent] = palette[nation];
     records.push({args:[id,nation,name,i+1,year,speed,hp,turn,dmg,ammo,span,len,engine,wing,color,accent,3,feature],classId,engines,gunner});
    }
   }
  }
  for(const p of planes) Object.assign(p,{classId:'fighter',engines:1,gunner:false});
  for(const {args,classId,engines,gunner} of records) {
   addPlane(...args);
   Object.assign(planes[planes.length-1],{classId,engines,gunner});
  }
 }
 return Object.freeze({classNames,register});
})();

// LOADOUTS34: варианты подвесок по модификациям (масса — кг на единицу).
const LOADOUTS34 = (() => {
 const W = {
  FAB100:['bomb','ФАБ-100',100], FAB250:['bomb','ФАБ-250',250], RS82:['rocket','РС-82',6.8],
  SC50:['bomb','SC 50',50], SC250:['bomb','SC 250',250], SC500:['bomb','SC 500',500],
  LB100:['bomb','100 lb',45], LB250:['bomb','250 lb',113], LB500:['bomb','500 lb',227],
  LB1000:['bomb','1000 lb',454], LB2000:['bomb','2000 lb',907], LB4000:['bomb','4000 lb',1814],
  RP3:['rocket','RP-3',47], HVAR:['rocket','HVAR 5"',64],
  J25:['bomb','25 кг',25], J50:['bomb','50 кг',50], J60:['bomb','60 кг',60],
  J250:['bomb','250 кг',250], J500:['bomb','500 кг',500], J800:['bomb','800 кг',800]
 };
 // id: [[модификация, [[оружие, количество], ...]], ...]
 const T = {
  i16:[['И-16 тип 24',[['RS82',6]]],['И-16 тип 24',[['FAB100',2]]]],
  yak1:[['Як-1',[['RS82',6]]]],
  la5:[['Ла-5ФН',[['FAB100',2]]]], la7:[['Ла-7',[['FAB100',2]]]],
  bf109e:[['Bf 109 E-4/B',[['SC250',1]]],['Bf 109 E-4/B',[['SC50',4]]]],
  bf109f:[['Bf 109 F-4/B',[['SC250',1]]]],
  bf109g:[['Bf 109 G-6',[['SC250',1]]],['Bf 109 G-6',[['SC50',4]]]],
  fw190a:[['Fw 190 A-8',[['SC500',1]]]], fw190d:[['Fw 190 D-9',[['SC500',1]]]],
  spit9:[['Spitfire LF Mk IX',[['LB500',1],['LB250',2]]]],
  typhoon:[['Typhoon Ib',[['LB500',2]]],['Typhoon Ib',[['LB1000',2]]],['Typhoon Ib',[['RP3',8]]]],
  tempest:[['Tempest Mk V',[['LB500',2]]],['Tempest Mk V',[['LB1000',2]]]],
  ki27:[['Ki-27',[['J25',4]]]], zero:[['A6M2',[['J60',2]]]],
  ki43:[['Ki-43-II',[['J250',2]]]], ki84:[['Ki-84-Ia',[['J250',2]]]], n1k2:[['N1K2-J',[['J250',2]]]],
  p40:[['P-40E',[['LB500',1]]]],
  p47:[['P-47D',[['LB1000',2],['LB500',1]]],['P-47D-30',[['HVAR',10]]]],
  f4u:[['F4U-1D',[['LB1000',2]]],['F4U-1D',[['HVAR',8]]]],
  p51:[['P-51D',[['LB500',2]]],['P-51D',[['HVAR',6]]]],
  il2single:[['Ил-2',[['FAB100',4],['RS82',8]]]],
  il2double:[['Ил-2 (двухместный)',[['FAB100',4],['RS82',4]]]],
  il10:[['Ил-10',[['FAB100',4],['RS82',4]]]],
  sb2:[['СБ',[['FAB100',6]]]], pe2:[['Пе-2',[['FAB100',6]]]], tu2:[['Ту-2',[['FAB250',4]]]],
  hs123a:[['Hs 123 A',[['SC250',1]]],['Hs 123 A',[['SC50',4]]]],
  hs129b2:[['Hs 129 B-2',[['SC250',1]]],['Hs 129 B-2',[['SC50',4]]]],
  fw190f8:[['Fw 190 F-8',[['SC500',1],['SC50',4]]],['Fw 190 F-8',[['SC250',1],['SC50',4]]]],
  ju87b2:[['Ju 87 B-2',[['SC500',1],['SC50',4]]]],
  ju88a4:[['Ju 88 A-4',[['SC250',4]]]], he111h6:[['He 111 H-6',[['SC250',8]]]],
  hurricaneb:[['Hurricane Mk IIB',[['LB250',2]]],['Hurricane Mk IIB',[['LB500',2]]]],
  hurricaneiv:[['Hurricane Mk IV',[['RP3',8]]],['Hurricane Mk IV',[['LB500',2]]]],
  mosquitofb6:[['Mosquito FB.VI',[['LB500',4]]],['Mosquito FB.VI',[['RP3',8]]]],
  blenheimiv:[['Blenheim Mk IV',[['LB250',4]]]], wellingtoniii:[['Wellington Mk III',[['LB500',9]]]],
  mosquitob16:[['Mosquito B.XVI',[['LB4000',1]]],['Mosquito B.XVI',[['LB500',4]]]],
  ki51:[['Ki-51',[['J50',4]]],['Ki-51',[['J250',1]]]],
  ki45kai:[['Ki-45 Kai',[['J250',2]]]], ki102b:[['Ki-102b',[['J250',2]]]],
  d3a1:[['D3A1',[['J250',1],['J60',2]]]],
  b5n2:[['B5N2',[['J800',1]]],['B5N2',[['J250',2]]],['B5N2',[['J60',6]]]],
  d4y2:[['D4Y2',[['J500',1]]]],
  a36a:[['A-36A',[['LB500',2]]]], a20g:[['A-20G',[['LB500',4]]]], a26b:[['A-26B',[['LB500',6]]]],
  sbd3:[['SBD-3',[['LB1000',1],['LB100',2]]]], tbf1:[['TBF-1',[['LB500',4]]],['TBF-1',[['LB2000',1]]]],
  b25j:[['B-25J',[['LB500',6]]]]
 };
 function build(planes) {
  const ids = new Set(planes.map(p=>p.id));
  for(const id of Object.keys(T)) if(!ids.has(id)) throw new Error('Подвеска для неизвестного самолёта: '+id);
  for(const p of planes) {
   const list = [{id:'clean', mod:p.name, name:'Без подвесок', items:[], bombs:false, rockets:false, sight:false, mass:0}];
   (T[p.id]||[]).forEach(([mod,items],i)=>{
    const parts = items.map(([key,count])=>{
     const w = W[key]; if(!w || !(count>0)) throw new Error('Неверная подвеска: '+p.id+'/'+key);
     return {key,type:w[0],name:w[1],kg:w[2],count};
    });
    const bombs = parts.some(x=>x.type==='bomb'), rockets = parts.some(x=>x.type==='rocket');
    list.push({id:'l'+(i+1), mod, name:parts.map(x=>x.count+'×'+x.name).join(' + '), items:parts,
     bombs, rockets, sight:bombs, mass:parts.reduce((s,x)=>s+x.kg*x.count,0)});
   });
   p.loadouts = list;
   p.bombSight = list.some(l=>l.sight);
  }
 }
 return Object.freeze({build});
})();
