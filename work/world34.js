// Рельеф карьеры: один источник высоты для геометрии и столкновений.
let activeTerrain34=null, careerWorld34=null;
const ordinaryWorld34=new T.Group();
scene.add(ordinaryWorld34);
function resetWorld34(){
 if(!careerWorld34)return;
 const {root,fog,background,skyVisible,cloudsVisible}=careerWorld34;
 scene.remove(root);
 root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();if(o.isInstancedMesh)o.dispose();}});
 careerWorld34=null;activeTerrain34=null;
 ordinaryWorld34.visible=true;
 scene.fog=fog;scene.background=background;
 sky.visible=skyVisible;clouds.visible=cloudsVisible;
}
function setWorld34(profile){
 const model=createTerrain34(profile);
 resetWorld34();
 const root=new T.Group();
 const g=new T.PlaneGeometry(10400,10400,160,160);
 g.rotateX(-PI/2);
 const pos=g.attributes.position, colors=[];
 const base=new T.Color(model.tint??0x77905b), c=new T.Color();
 const shore=new T.Color(model.winter?0xb6c8d6:0xad9e78);
 const water=new T.Color(model.waterTint);
 const rng=terrainRng34(model.seed^0x84ab);
 for(let i=0;i<pos.count;i++){
  const h=model.heightAt(pos.getX(i),pos.getZ(i));
  pos.setY(i,h);
  c.copy(model.water&&h<.1?water:base);
  if(model.water&&h>=.1&&h<4)c.lerp(shore,1-h/4);
  c.multiplyScalar(.88+rng()*.18+Math.min(h,300)*.00035);
  colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();g.computeBoundingSphere();
 root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})));
 if(model.trees>0){
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,6),new T.MeshLambertMaterial({color:model.winter?0x687e80:0x31563c}),model.trees);
  const o=new T.Object3D();let count=0;
  for(let i=0;i<model.trees*6&&count<model.trees;i++){
   const x=(rng()-.5)*7200,z=(rng()-.5)*7200;
   const y=model.heightAt(x,z);
   if(y<8)continue;
   const h=10+rng()*14;
   o.position.set(x,y+h*.5,z);o.scale.set(h*.26,h,h*.26);o.rotation.y=rng()*TAU;
   o.updateMatrix();trees.setMatrixAt(count++,o.matrix);
  }
  trees.count=count;trees.instanceMatrix.needsUpdate=true;
  if(count)trees.computeBoundingSphere();
  root.add(trees);
 }
 const [near,far,color]=model.fog;
 careerWorld34={root,fog:scene.fog,background:scene.background,skyVisible:sky.visible,cloudsVisible:clouds.visible};
 scene.add(root); activeTerrain34=model;
 ordinaryWorld34.visible=false;
 scene.fog=new T.Fog(color,near,far);
 scene.background=new T.Color(color);
 sky.visible=false;clouds.visible=profile.weather==='clear'||profile.weather==='wind';
}
