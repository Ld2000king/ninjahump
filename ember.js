// Ember Core: a costume designed by Liav, worn over the game's ninja. Only the wiring at the start and the end was changed for the game.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Returns the costume's meshes and wear(on), which moves the scarf and the sheath aside for the furnace and back again
export function growEmber({joints:J}){
 const mat=(name,color,metalness=.23,roughness=.5,emissive=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness,emissive});
 const stone=mat('Basalt',0x494255),edge=mat('Forged edges',0x655562,.38),black=mat('Obsidian',0x211d2b),fire=mat('Magma',0xff6305,.02,.42,0xff3400),hot=mat('Heart',0xffc137,0,.43,0xff7a00);
 fire.emissiveIntensity=1.15;
 const flame=mat('Flame gradient',0xffffff,0,.62,0x901400);flame.vertexColors=true;
 const pools=new Map();
 function part(key,g,m,pos=[0,0,0],rot=[0,0,0],scale=[1,1,1]){
   g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scale)));
   if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');g.computeVertexNormals();
   const id=key+'_'+m.name;
   if(!pools.has(id))pools.set(id,{key,m,gs:[]});
   pools.get(id).gs.push(g);
 }
 const ring=(k,y,r1,r2,h,m,n=10,z=1,x=0)=>part(k,new T.CylinderGeometry(r1,r2,h,n),m,[x,y,0],[0,Math.PI/n,0],[1,1,z]);
 function seam(k,pts,r=.011,m=fire){
  const v=pts.map(p=>new T.Vector3(...p));
  for(let i=1;i<v.length;i++){
   const a=v[i-1],b=v[i],d=b.clone().sub(a);
   const g=new T.CylinderGeometry(r,r,d.length()+r*.55,7);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   part(k,g,m,a.clone().lerp(b,.5).toArray());
  }
 }
 // Folded plate with an off-centre ridge.
 function slab(k,outline,tip,m){
  const v=[];outline.forEach((p,i)=>v.push(...p,...outline[(i+1)%outline.length],...tip));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));part(k,g,m);
 }
 // The swept crest consists of tapering elliptical sections along each flame.
 function plume(x,y,z,w,h,length,lean){
  const vertices=[],colors=[],idx=[],N=9;
  const stops=[[0,.64,0xff4b00],[.2,1,0xff5800],[.45,.91,0xff8c00],[.68,.62,0xff3c00],[.86,.29,0xe81900],[1,.006,0xff9b04]];
  stops.forEach(([t,r,col],j)=>{
   for(let i=0;i<N;i++){
    const a=i*Math.PI*2/N;
    vertices.push(x+lean*t+Math.cos(a)*w*r,y+h*(1.32*t-.32*t*t)+Math.sin(a)*r*w*t*.92,z-length*t*t+Math.sin(a)*w*r*1.13);
    const c=new T.Color(col).lerp(new T.Color(0xffd329),Math.max(0,Math.sin(a))*.58);colors.push(c.r,c.g,c.b);
    if(j){const u=(j-1)*N+i,v=(j-1)*N+(i+1)%N;idx.push(u,u+N,v,v,u+N,v+N)}
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);part('Head',g,flame);
 }
 // Helm sits above the original eye slit.
 ring('Head',.612,.499,.529,.117,stone,16,.97);
 ring('Head',.559,.535,.533,.028,black,16,.97);
 ring('Head',.734,.359,.502,.14,stone,16,.97);
 ring('Head',.825,.19,.366,.076,black,16);
 plume(0,.79,.19,.153,.48,.51,.015);
 plume(0,.785,-.062,.165,.4,.557,0);
 plume(0,.71,-.28,.133,.275,.455,0);
 for(const s of [-1,1]){
  plume(s*.176,.756,.113,.106,.37,.50,s*.125);
  plume(s*.267,.66,-.108,.106,.265,.47,s*.102);
  plume(s*.088,.786,.273,.09,.302,.27,s*.05);
  seam('Head',[[s*.06,.811,.326],[s*.126,.738,.404],[s*.111,.687,.464],[s*.189,.643,.46],[s*.213,.562,.458]],.012);
  seam('Head',[[s*.489,.565,.165],[s*.475,.626,.149],[s*.49,.65,.058],[s*.431,.722,.026]],.012);
  const S=s===1?'L':'R';
  const a='Arm'+S;
  ring(a,.045,.109,.174,.116,stone,8,1,s*.027);ring(a,-.031,.176,.168,.044,black,8,1,s*.027);
  ring(a,-.061,.153,.149,.021,fire,8,1,s*.027);
  part(a,new T.DodecahedronGeometry(.128),stone,[s*.03,-.11,0],[.1,.3,0],[1.12,.58,1.09]);
  seam(a,[[s*.074,.073,.123],[s*.096,.021,.149],[s*.066,-.016,.164]],.009);
  for(const [k,r] of [['Fore'+S,.114],['Shin'+S,.132]]){
   ring(k,-.067,r,r*1.06,.08,stone,9);
   ring(k,-.12,r*1.015,r*.96,.024,fire,9);
   ring(k,-.17,r*1.07,r*.94,.077,stone,9);
   ring(k,-.219,r*.93,r*.91,.022,fire,9);
   ring(k,-.244,r*.99,r*.95,.035,black,9);
  }
  part('Shin'+S,new T.DodecahedronGeometry(.108),stone,[0,-.025,.094],[0,0,.23],[1.03,.99,.59]);
  ring('Foot'+S,.004,.104,.109,.034,fire,9);
  const pts=[[.012,.317,.238],[.195,.301,.194],[.275,.204,.081],[.239,.095,.137],[.092,.116,.249],[.027,.176,.273]];
  slab('Chest',pts.map(([x,y,z])=>[s*x,y,z]),[s*.145,.223,.282],stone);
  seam('Chest',[[s*.229,.269,.202],[s*.145,.215,.284],[s*.081,.221,.283],[0,.148,.281]],.013);
  part('Hips',new T.DodecahedronGeometry(.136),stone,[s*.2,-.066,.101],[0,s*.4,s*.13],[.73,1.05,.68]);
 }
 stone.side=T.DoubleSide;
 ring('Hips',.075,.277,.277,.092,black,12,.89);
 part('Hips',new T.CylinderGeometry(.078,.081,.06,6),edge,[0,.071,.248],[Math.PI/2,0,0]);
 part('Hips',new T.OctahedronGeometry(.045),hot,[0,.071,.282],[0,0,0],[.78,1,.4]);
 // Offset the existing sheath and scarf for furnace clearance.
 const guide=new T.Group();guide.name="ScarfGuide";guide.position.set(.223,.45,-.163);guide.rotation.set(0,-.62,.22);J.Chest.add(guide);const home=J.Scarf1.position.clone(),parts=[];
 const wear=on=>{(on?guide:J.Chest).add(J.Scarf1);if(on)J.Scarf1.position.set(0,0,0);else J.Scarf1.position.copy(home);J.Sheath.position.x=J.SwordBack.position.x=on?-.106:0;};
 const drum=(r,z,d,m)=>part('Chest',new T.CylinderGeometry(r,r,d,12),m,[0,.175,z],[Math.PI/2,0,0]);
 drum(.247,-.266,.175,black);drum(.226,-.356,.046,stone);drum(.192,-.386,.027,edge);drum(.169,-.401,.012,black);drum(.144,-.411,.013,fire);drum(.115,-.42,.012,hot);
 for(const x of [-.104,-.044,.044,.104])part('Chest',new T.BoxGeometry(.026,Math.abs(x)>.07?.201:.29,.032),black,[x,.175,-.435]);
 for(let i=0;i<6;i++)part('Chest',new T.CylinderGeometry(.014,.014,.018,6),edge,[.207*Math.cos(i*Math.PI/3),.175+.207*Math.sin(i*Math.PI/3),-.387],[Math.PI/2,0,0]);
 for(const [id,{key,m,gs}] of pools){
   const obj=new T.Mesh(mergeGeometries(gs),m);obj.name=id;obj.castShadow=true;J[key].add(obj);parts.push(obj);gs.forEach(g=>g.dispose());
 }
 return {parts,wear};
}
