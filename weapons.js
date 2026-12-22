// The Armory: ten weapons designed by Liav, used as they are. What each one does in the game is set in gear.js.
// Local design plane XY. All exported weapon tips face +Z in NinjaHump.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const catalog=[
 ['Frostbite','ice',false],['Sunbreaker','sun',false],['Dragon Maul','maul',false],['Bamboo Staff','staff',false],['Crane Legacy','crane',false],
 ['Magma Star','magma',true],['Plasma Disc','plasma',true],['Venom Kunai','venom',false],['Golden Feather','feather',false],['Shadow Boomerang','shadow',true]
].map(([name,id,spin],i)=>({name,id,spin,type:i<5?'melee':'ranged'}));
export function makeWeapon(id){
 const item=catalog.find(it=>it.id===id);if(!item)throw Error(id);
 const root=new T.Group();root.name=item.name.replaceAll(' ','-');root.userData={...item};
 const bins=new Map(),P=Math.PI;
 const ink=0x242138,steel=0x4e5570,gold=0xffac32,sun=0xffdd79,red=0xd21d34,ice=0x4dd7ff,white=0xfff7dd,blue=0x1654c5,green=0x318351;
 function add(c,g,x=0,y=0,z=0,a=0){
  if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');g.rotateZ(a);g.translate(x,y,z);
  if(!bins.has(c))bins.set(c,[]);bins.get(c).push(g)
 }
 function plate(c,pts,d=.035,b=.003){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
  add(c,g.translate(0,0,-d/2))
 }
 function shaft(c,y,h,r,rTop=r,x=0,a=0,n=12){add(c,new T.CylinderGeometry(rTop,r,h,n),x,y,0,a)}
 function ring(c,x,y,r,w,z=0){add(c,new T.TorusGeometry(r,w,8,36),x,y,z);if(z)add(c,new T.TorusGeometry(r,w,8,36),x,y,-z)}
 function gem(c,x,y,w,h,d){add(c,new T.OctahedronGeometry(1).scale(w,h,d),x,y)}
 function cap(c,x,y,r,d,n=12){add(c,new T.CylinderGeometry(r,r,d,n).rotateX(P/2),x,y)}
 function both(fn){for(const s of [-1,1])fn(s)}
 function mirror(c,pts,d,b){both(s=>plate(c,pts.map(([x,y])=>[s*x,y]),d,b))}
 function grip(c,trim,y=-.055,len=.32,r=.034){
  shaft(c,y,len,r);for(let j=0;j<7;j++)shaft(trim,y+len*(j-3)/7.7,.012,r+.003,r+.003,0,.21);
  both(s=>shaft(trim,y+s*len/2,.022,r+.009));
 }
 if(id==='ice'){
  grip(ink,blue);gem(ice,0,-.254,.061,.075,.056);
  plate(blue,[[-.06,.119],[-.124,.51],[-.09,.49],[-.124,.75],[0,1.22],[.124,.75],[.09,.49],[.124,.51],[.06,.119]],.048);
  mirror(ice,[[0,1.22],[.12,.75],[.086,.48],[.118,.5],[.056,.145],[0,.218]],.054);
  mirror(0xb3f6ff,[[0,1.22],[.045,.77],[0,.32]],.065);
  mirror(0x2777de,[[.032,.14],[.24,.33],[.18,.132],[.082,.063]],.07);
  mirror(white,[[.11,.159],[.228,.312],[.167,.169]],.078);
  mirror(ice,[[.043,.19],[.147,.41],[.132,.225]],.046);
  cap(ink,0,.148,.096,.094,6);gem(ice,0,.148,.086,.108,.104)
 }else if(id==='sun'){
  shaft(0x03565f,.246,1.32,.032);grip(ink,gold,0,.29);
  for(const y of [-.396,-.33,.41,.47,.694])shaft(gold,y,.031,.044);
  gem(gold,0,-.421,.06,.101,.057);
  plate(gold,[[0,1.324],[.108,1.005],[0,.812],[-.108,1.005]],.044);
  gem(0x00b4be,0,1.041,.073,.244,.068);
  mirror(gold,[[.025,.72],[.186,.875],[.214,1.1],[.126,.935],[.024,.88]],.043);
  mirror(sun,[[.072,.797],[.166,.882],[.196,1.038],[.13,.902]],.05);
  ring(gold,0,.821,.11,.027);cap(0x063d54,0,.82,.092,.078);gem(0x05ece2,0,.82,.078,.103,.09)
 }else if(id==='maul'){
  shaft(0x562337,.245,1.01,.044);grip(ink,red,-.04,.38,.045);shaft(gold,-.237,.045,.066);
  for(const y of [.207,.437,.505])shaft(gold,y,.036,.057);
  shaft(ink,.683,.643,.177,.177,0,P/2,8);
  both(s=>{
   shaft(red,.683,.075,.197,.197,s*.264,P/2,8);
   shaft(gold,.683,.028,.203,.203,s*.246,P/2,8);
   shaft(steel,.683,.105,.211,.199,s*.35,P/2,8);
   shaft(ink,.683,.043,.161,.161,s*.412,P/2,8);
  });
  mirror(gold,[[.08,.788],[.241,1.006],[.182,.79],[.104,.726]],.115);
  plate(0xa31e2c,[[-.185,.828],[0,.87],[.185,.828],[.143,.63],[.071,.493],[-.071,.493],[-.143,.63]],.363,.01);
  mirror(sun,[[.031,.68],[.153,.77],[.114,.685],[.053,.648]],.393);
  mirror(white,[[.059,.555],[.115,.579],[.101,.447]],.387);
  cap(ink,0,.581,.073,.401,8);
  both(s=>cap(0xff6316,s*.032,.588,.014,.414,7));gem(0xff7120,0,.797,.043,.067,.238)
 }else if(id==='staff'){
  shaft(green,.19,1.53,.039);grip(0x462536,0xb55c32,0,.292,.041);
  for(const y of [-.5,-.305,.24,.425,.61,.835]){
   shaft(0x10482f,y,.046,.049);shaft(0x9acc4e,y+.012,.016,.05)
  }
  for(const y of [-.578,.953]){
   shaft(gold,y,.091,.064);shaft(sun,y,.031,.066)
  }
  gem(0x94e64a,0,.998,.059,.095,.062);
  mirror(0x89bc38,[[0,.742],[.057,.898],[.195,.985],[.124,.843]],.018);
  mirror(green,[[.02,.769],[.194,.982],[.125,.844]],.027);
  plate(red,[[0,.751],[.128,.701],[.254,.739],[.312,.684],[.244,.675],[.152,.63],[.016,.692]],.018);
  plate(0x941e32,[[.05,.736],[.089,.577],[.223,.502],[.191,.573],[.134,.63]],.012);
  shaft(red,.727,.082,.066)
 }else if(id==='crane'){
  grip(red,white,-.07,.36);shaft(gold,-.267,.054,.048);
  const spine=Array.from({length:17},(_,i)=>[.154*(i/16)**2,.117+i*.065]);
  const strip=(a,b)=>[...spine.map(([x,y],i)=>[x+a*(i===16?0:1),y]),...spine.slice(0,-1).reverse().map(([x,y])=>[x+b,y])];
  plate(gold,strip(-.06,.06),.03,.002);plate(white,strip(-.036,.059),.038,.001);
  plate(0xdf4432,strip(-.027,-.015),.043,0);
  mirror(gold,[[0,.16],[.256,.306],[.168,.124],[.052,.073]],.041);
  mirror(sun,[[0,.157],[.254,.303],[.124,.167]],.051);
  mirror(white,[[0,.147],[.143,.325],[.092,.178]],.029);
  cap(gold,0,.13,.075,.088,8);gem(red,0,.133,.056,.085,.071);
  ring(gold,0,-.308,.047,.01);
 }else if(id==='magma'){
  for(let i=0;i<5;i++){
   const a=i*2*P/5,rot=l=>l.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
   plate(ink,rot([[-.078,.047],[-.093,.197],[.028,.335],[.026,.213],[.086,.135],[.065,.046]]),.032);
   plate(0xff6310,rot([[-.081,.188],[.024,.322],[-.025,.192],[.023,.129],[-.04,.064]]),.041,.001);
   plate(sun,rot([[-.058,.188],[.013,.29],[-.027,.188],[-.023,.14]]),.046,0)
  }
  cap(steel,0,0,.117,.066,10);ring(0xff5911,0,0,.077,.017,.035);gem(0xffc73b,0,0,.061,.066,.096)
 }else if(id==='plasma'){
  ring(ink,0,0,.197,.056);ring(0x26edff,0,0,.256,.013);ring(0xe71893,0,0,.138,.012);
  for(let i=0;i<6;i++){
   const a=i*P/3;add(steel,new T.BoxGeometry(.041,.086,.12),-.19*Math.sin(a),.19*Math.cos(a),0,a-.4);
   add(0x62faff,new T.BoxGeometry(.018,.063,.123),-.19*Math.sin(a),.19*Math.cos(a),0,a-.4)
  }
 }else if(id==='venom'){
  grip(0x1b172e,0x84ba22,-.128,.173,.021);ring(ink,0,-.271,.05,.015);
  ring(0x94ed27,0,-.271,.03,.005);
  plate(ink,[[0,.37],[-.109,.068],[0,-.066],[.109,.068]],.029);
  mirror(0x85fa2c,[[0,.358],[.1,.067],[.044,.012],[.066,.085]],.038,.001);
  gem(0x12704e,0,.126,.063,.194,.05);gem(0xb3ff40,0,.046,.027,.054,.069)
 }else if(id==='feather'){
  rodFeather();
  function rodFeather(){
   shaft(gold,.001,.628,.011);
   ring(gold,0,-.301,.033,.009);
   both(s=>{
    for(let i=0;i<6;i++){
     const y=-.202+.078*i,w=.124-.005*(i-2)**2;
     plate(i%2?gold:sun,[[s*.005,y],[s*w,y+.123],[s*w*.89,y+.158],[s*.005,y+.071]],.018,.001)
    }
   });
   gem(white,0,.238,.048,.122,.026);shaft(red,-.205,.048,.026);gem(red,0,-.134,.028,.043,.032)
  }
 }else if(id==='shadow'){
  mirror(ink,[[0,.013],[.25,-.118],[.369,-.101],[.26,.035],[.079,.148],[0,.149]],.042);
  mirror(0x793add,[[0,.061],[.239,-.086],[.352,-.097],[.243,.008],[.044,.136],[0,.123]],.05);
  mirror(0xe893ff,[[.061,.073],[.249,-.061],[.318,-.077],[.236,-.024]],.056,.001);
  cap(ink,0,.073,.089,.064,8);ring(0xae51fa,0,.073,.056,.012,.034);gem(0xf1aeff,0,.073,.028,.051,.088)
 }
 const q=new T.Quaternion().setFromEuler(new T.Euler(P/2,0,0));
 if(item.type==='melee')q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),P/2));
 for(const [color,gs] of bins){
  const g=mergeGeometries(gs);g.applyQuaternion(q);
  const lit=[ice,0xff6310,0xff5911,0x26edff,0xe71893,0x62faff,0x85fa2c,0xe893ff,0x05ece2,0xff7120].includes(color);
  const m=new T.MeshStandardMaterial({color,metalness:lit?.05:.24,roughness:.38,emissive:lit?color:0,emissiveIntensity:.49});
  const mesh=new T.Mesh(g,m);mesh.name=item.id+'_'+color.toString(16);mesh.castShadow=true;root.add(mesh);gs.forEach(o=>o.dispose());
 }
 return root;
}
