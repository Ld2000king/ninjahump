// Five costumes designed by Liav, worn over the game's ninja. For the game, only the wiring that puts them on and takes them off
// was changed, and the colours of Bamboo Scout and Neon Rush, which looked too much like two outfits from the chests.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const names=['Bamboo Scout','Neon Rush','Frost Paw','Sun Scarab','Golden Crane'];
const colors=[
 [0x8a4a22,0x3b2017,0xc6222a,0xe0b56a,0x35231c],
 [0x2b3440,0x12171f,0xff6a13,0x1b222c,0x20262f],
 [0xc7d9f5,0x253361,0x273878,0xfdf8ff,0x253465],
 [0x047982,0x04334a,0xffe7ba,0x064660,0x06415a],
 [0xfff2dd,0x202044,0xd01e2e,0x27244a,0x2a2648]
];
const hex=c=>'#'+c.toString(16).padStart(6,'0');
export const palette=i=>{const [suit,dark,accent,wrap]=colors[i];return {suit:hex(suit),dark:hex(dark),accent:hex(accent),wrap:hex(wrap)}};
// Returns the costume's meshes and wear(on), which swaps the repainted parts and moves the scarf and the sheath aside
export function growSuit(index,{joints:J}){
 const [suit,dark,accent,wrap,boot]=colors[index],parts=[],paints=[],home=J.Scarf1.position.clone();
 const A=Math.PI, V=(...a)=>new T.Vector3(...a);
 const material=(color,metalness=.05,roughness=.56,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,side:T.DoubleSide});
 const gold=material(0xffb72e,.4,.29),white=material(0xfff6ea),navy=material(boot),trim=material(accent),base=material(suit),bronze=material(0x804429);
 const groups=new Map();
 function add(j,m,g,p=[0,0,0],rot=[0,0,0],scale=[1,1,1]){
  if(g.index)g=g.toNonIndexed();
  g.deleteAttribute('uv');
  g.applyMatrix4(new T.Matrix4().compose(V(...p),rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(...scale)));
  if(!g.attributes.normal)g.computeVertexNormals();
  const key=j+m.uuid;
  if(!groups.has(key))groups.set(key,{j,m,gs:[]});groups.get(key).gs.push(g);
 }
 const ball=(j,m,p,r,rot)=>add(j,m,new T.SphereGeometry(1,16,10),p,rot,r);
 const box=(j,m,p,d,r=.015,rot)=>add(j,m,new RoundedBoxGeometry(...d,1,r),p,rot);
 const tor=(j,m,p,r,w,rot=[A/2,0,0],sc)=>add(j,m,new T.TorusGeometry(r,w,7,32),p,rot,sc);
 function rod(j,m,a,b,r,q=r,seg=12){
  const start=V(...a),end=V(...b),d=end.clone().sub(start);
  add(j,m,new T.CylinderGeometry(q,r,d.length(),seg),start.lerp(end,.5).toArray(),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
 }
 function poly(j,m,...points){
  const g=new T.BufferGeometry(),v=[];
  for(let i=1;i<points.length-1;i++)v.push(...points[0],...points[i],...points[i+1]);
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));add(j,m,g);
 }
 function badge(j,m,x,y,z,k){
  add(j,m,new T.OctahedronGeometry(k),[x,y,z],undefined,[.85,1,.51]);
 }
 const H='Head',C='Chest',B='Hips';
 const link=new T.Group();link.name='ScarfGuide';J.Chest.add(link);
 link.position.set(.205,.448,-.151);link.rotation.set(0,-.82,.34);
 const wear=on=>{
  (on?link:J.Chest).add(J.Scarf1);if(on)J.Scarf1.position.set(0,0,0);else J.Scarf1.position.copy(home);
  J.Sheath.position.x=J.SwordBack.position.x=on?-.105:0;for(const p of paints)p.mesh.material=on?p.to:p.from;
 };
 const sides=(fn)=>{for(const s of [-1,1])fn(s,s>0?'L':'R')};
 const repaint=(j,key,m)=>{const mesh=J[j].getObjectByName(j+'_'+key),old=paints.find(p=>p.mesh===mesh);old?old.to=m:paints.push({mesh,from:mesh.material,to:m})};
 for(const part of ['ArmL','ArmR'])repaint(part,'dark',base);
 if(index===0){
  const straw=material(0xe6a759),shade=material(0x9f5628),leaf=material(0xe58a1f),bamboo=material(0xc99a34);
  rod(H,straw,[0,.617,0],[0,1.015,0],.706,.085,40);
  tor(H,shade,[0,.61,0],.694,.018);
  tor(H,straw,[0,.622,0],.696,.012);
  for(let h=1;h<12;h++)tor(H,h===7||h===8?trim:straw,[0,.62+h*.032,0],.706-h*.05,h===7||h===8?.022:.006);
  for(let i=0;i<32;i++){
   const t=A*i/16;
   rod(H,shade,[.701*Math.cos(t),.618,.701*Math.sin(t)],[.088*Math.cos(t),1.014,.088*Math.sin(t)],.004,.002,5)
  }
  rod(H,leaf,[0,1,0],[.018,1.125,0],.012);
  sides(s=>ball(H,leaf,[s*.087,1.132,.005],[.111,.044,.036],[0,0,s*.59]));
  repaint(B,'accent',bronze);repaint(C,'dark',bronze);
  for(let i=0;i<3;i++){
   const x=(i-1)*.119, z=-.311-(i===1?.05:0), a=[x-.081,-.032,z],b=[x+.081,.384+(i%2)*.048,z];
   rod(C,bamboo,a,b,.059);
   for(const t of [.08,.38,.74,.96]){
    const v=V(...a).lerp(V(...b),t),u=V(...b).sub(V(...a)).normalize();
    rod(C,t===.38?bronze:leaf,v.toArray(),v.addScaledVector(u,t===.38?.065:.017).toArray(),.063);
   }
   rod(C,navy,b,[b[0]+.002,b[1]+.005,z],.043);
  }
  sides((s,k)=>tor('Fore'+k,bronze,[0,-.11,0],.094,.018));
  badge(B,gold,0,.079,.245,.048);
 }
 if(index===1){
  const neon=material(0xb6ff2e,.17,.27,0x5fae00),steel=material(0x5a6675,.38),pink=material(0xff6a13,0,.4,0x9a3400);
  repaint(H,'accent',navy);
  add(H,steel,new T.TorusGeometry(.478,.042,8,32,A),[0,.414,0]);
  sides((s,k)=>{
   const x=t=>[s*t,.42,0];
   rod(H,navy,x(.425),x(.573),.204,.188,24);
   rod(H,steel,x(.572),x(.61),.171,.143,24);
   tor(H,neon,x(.616),.124,.019,[0,A/2,0]);
   rod(H,navy,x(.613),x(.635),.106,.084,20);
   rod(H,steel,[s*.456,.54,-.035],[s*.378,.896,-.076],.066,.038);
   rod(H,neon,[s*.378,.889,-.076],[s*.366,.938,-.08],.038,.029);
   tor('Fore'+k,neon,[0,-.118,0],.096,.014);
   tor('Shin'+k,neon,[0,-.159,0],.104,.018);
   box('Foot'+k,neon,[0,-.092,.057],[.217,.052,.356],.024);
   box('Foot'+k,steel,[0,-.048,.087],[.211,.063,.29],.029);
   box('Arm'+k,neon,[s*.104,.01,.096],[.04,.063,.054]);
   rod(C,neon,[s*.188,.053,.14],[s*.239,.245,.114],.012);
  });
  box(C,navy,[0,.177,-.286],[.411,.419,.213],.067);
  box(C,neon,[0,.177,-.389],[.347,.36,.053],.025);
  box(C,steel,[0,.177,-.411],[.313,.322,.04],.02);
  for(const [j,z,y,f] of [[C,-.44,.18,1],[C,.25,.212,-.87]]){
   let a=[[0,.134],[.115,-.026],[.018,-.015],[.04,-.134],[-.11,.037],[-.022,.031]].map(([x,h])=>[x*f,y+h*Math.abs(f),z]);
   poly(j,neon,a[0],a[1],a[2],a[5]);poly(j,neon,a[2],a[3],a[4],a[5]);
  }
  box(B,steel,[0,.076,.242],[.154,.091,.041]);box(B,pink,[0,.076,.269],[.096,.023,.018]);
 }
 if(index===2){
  const spot=material(0x5367a0),ear=material(0xe6a9bf);
  function fur(j,p,r,h,count){
   for(let i=0;i<count;i++){const a=i*A*2/count;ball(j,white,[p[0]+r*Math.cos(a),p[1]+h*.13*Math.sin(a*4),p[2]+r*Math.sin(a)],[h,h*.92,h])}
  }
  sides((s,k)=>{
   ball(H,white,[s*.328,.765,-.031],[.174,.204,.12],[0,0,-s*.42]);
   ball(H,spot,[s*.328,.777,.046],[.132,.149,.085],[0,0,-s*.42]);
   ball(H,ear,[s*.328,.781,.08],[.095,.109,.061],[0,0,-s*.42]);
   fur('Fore'+k,[0,-.193,0],.08,.042,10);fur('Shin'+k,[0,-.205,0],.091,.041,11);
   for(let i=0;i<4;i++)ball('Leg'+k,spot,[s*.073,-.12-i*.056,.119],[.031,.026,.025]);
  });
  for(let i=0;i<16;i++){
   const t=i*2.39996,u=.61+.38*(i/16),r=Math.sqrt(1-u*u);
   ball(H,spot,[.501*r*Math.cos(t),.4+.461*u,.479*r*Math.sin(t)],[.047,.047,.047])
  }
  fur(C,[0,.41,0],.222,.087,17);
  const tail=new T.CatmullRomCurve3([[0,-.056,-.21],[-.16,-.18,-.37],[-.395,-.181,-.413],[-.54,.016,-.408],[-.531,.225,-.391]].map(a=>V(...a)));
  for(let i=0;i<9;i++){
   const path=new T.CatmullRomCurve3([0,.5,1].map(v=>tail.getPointAt((i+v)/9)));
   add(B,i%2?spot:base,new T.TubeGeometry(path,5,.089,12,false))
  }
  ball(B,white,tail.getPoint(1).toArray(),[.09,.093,.09]);
  for(const [j,z,y] of [[B,.264,.06],[C,-.376,.16]]){
   if(j===C)rod(C,navy,[0,y,-.186],[0,y,z],.108);ball(j,navy,[0,y,z],[.13,.13,.025]);
   for(let i=0;i<6;i++){
    let a=i*A/3;
    const pt=(l,t=0)=>[l*Math.cos(a)-t*Math.sin(a),y+l*Math.sin(a)+t*Math.cos(a),z+Math.sign(z)*.029];
    rod(j,white,pt(0),pt(.111),.009);sides(s=>rod(j,white,pt(.059),pt(.083,s*.029),.007));
   }
  }
 }
 if(index===3){
  const gem=material(0x00bfc7,.42,.19,0x004855),shell=material(0x045189,.43,.23);
  repaint(H,'accent',gold);repaint(B,'accent',gold);repaint(C,'dark',gold);
  tor(H,gold,[0,.56,0],.494,.023,undefined,[1.05,1,1]);
  tor(H,gold,[0,.652,0],.442,.025,undefined,[1.05,1,1]);
  ball(H,gold,[0,.696,.422],[.145,.165,.065]);ball(H,gem,[0,.706,.464],[.1,.112,.051]);
  sides((s,k)=>{
   const path=[[.052,.66,.41,.06],[.191,.788,.35,.072],[.238,.906,.276,.058],[.224,1.013,.218,.033],[.139,1.132,.175,.001]];
   path.slice(1).forEach(([x,y,z,r],i)=>{const [a,b,c,q]=path[i];rod(H,gold,[s*a,b,c],[s*x,y,z],q,r);if(i<3)ball(H,gold,[s*x,y,z],[r,r,r])});
   for(let i=1;i<=6;i++){
    const a=s*i*.40;rod(H,gold,[.52*Math.sin(a),.555,.505*Math.cos(a)],[.47*Math.sin(a),.655,.45*Math.cos(a)],.012)
   }
   for(const j of ['Fore','Shin'])for(const h of [-.062,-.195])tor(j+k,gold,[0,h,0],j==='Fore'?.096:.113,.015);
   ball(C,gold,[s*.111,.16,-.307],[.147,.256,.153],[0,0,s*.10]);
   ball(C,shell,[s*.115,.16,-.323],[.14,.24,.15],[0,0,s*.1]);
   ball(C,gem,[s*.108,.176,-.377],[.104,.209,.103],[0,0,s*.1]);
   rod(C,gold,[s*.103,-.017,-.404],[s*.138,.357,-.409],.009);
  });
  rod(C,gold,[0,-.047,-.438],[0,.39,-.438],.016);
  ball(B,gold,[0,.08,.242],[.095,.095,.041]);ball(B,gem,[0,.08,.276],[.069,.068,.035]);
 }
 if(index===4){
  const light=material(0xffdd71,.36,.29),shadow=material(0xd97612,.34),ivory=material(0xe2caa5);
  function crane(j,x,y,z,k,dir){
   if(j===C)rod(C,gold,[0,y,-.20],[0,y,z],.066);const v=(a,b,c)=>[x+dir*a*k,y+b*k,z+dir*c*k];
   const mid=v(0,0,.17),tail=v(.14,-.39,.09),chest=v(-.19,-.13,.1);
   sides(s=>{
    const wing=v(s*.89,.55,0),fold=v(s*.53,-.083,-.026),back=v(s*.24,.02,-.14);
    poly(j,light,wing,mid,back);poly(j,gold,wing,fold,mid);poly(j,shadow,back,fold,mid);
    poly(j,light,fold,tail,mid);poly(j,gold,v(s*.295,-.2,.12),mid,tail);
   });
   const top=v(-.21,.69,.18),bend=v(-.08,.561,.24),beak=v(-.51,.50,.19);
   poly(j,gold,chest,top,mid);poly(j,light,mid,top,bend);poly(j,shadow,beak,bend,top);
   poly(j,light,top,beak,v(-.223,.603,.23));
  }
  crane(H,0,.671,.505,.245,1);
  crane(C,0,.142,-.427,.46,-1);
  repaint(C,'dark',gold);
  sides((s,k)=>{
   poly(B,white,[s*.04,.036,.235],[s*.286,-.187,.114],[s*.155,-.275,.178]);
   poly(B,ivory,[s*.04,.036,.235],[s*.286,-.187,.114],[s*.237,.062,.111]);
   rod(B,gold,[s*.286,-.187,.114],[s*.155,-.275,.178],.01);
   tor('Fore'+k,gold,[0,-.112,0],.093,.012);
   tor('Shin'+k,gold,[0,-.145,0],.104,.013);
   rod('Arm'+k,white,[0,-.145,0],[0,-.016,0],.156,.132);
   rod('Arm'+k,gold,[0,-.166,0],[0,-.144,0],.156,.156);
  });
  badge(B,gold,0,.064,.251,.051);
 }
 for(const {j,m,gs} of groups.values()){
  const mesh=new T.Mesh(mergeGeometries(gs),m);mesh.name=j+'_'+index+'_'+J[j].children.length;
  mesh.castShadow=mesh.receiveShadow=true;J[j].add(mesh);parts.push(mesh);gs.forEach(g=>g.dispose())
 }
 return {parts,wear};
}
