import * as T from 'three';
import { RoundedBoxGeometry as Box } from 'three/addons/geometries/RoundedBoxGeometry.js';
const P=Math.PI,V=(...v)=>new T.Vector3(...v),{sin,cos}=Math;
const gold=0xffb733,pale=0xffdf85,ink=0x221830;

// The wardrobe owns visibility, outlines and weapon choice. All parts follow the original joints.
export function mysticSuit(id, J, put){
  const n=['jade','lionheart','eclipse'].indexOf(id),H=J.Head,C=J.Chest,B=J.Hips;
  function mesh(j,g,c,p,r=[0,0,0],s=[1,1,1],lit=false){
    const m=new T.Mesh(g,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}));m.position.set(...p);m.rotation.set(...r);m.scale.set(...s);m.castShadow=true; j.add(m); put(null,m); return m;
  }
  const ball=(j,c,p,x,y=x,z=x,r=0,lit=false)=>mesh(j,new T.SphereGeometry(1,16,10),c,p,[0,0,r],[x,y,z],lit)
  function spike(j,c,a,b,w,end=.002){
    const d=V(...b).sub(V(...a)),m=mesh(j,new T.CylinderGeometry(end,w,d.length(),8),c,V(...a).lerp(V(...b),.5).toArray());
    m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
    return m;
  }
  function gem(j,c,p,a,b,d){return mesh(j,new T.OctahedronGeometry(),c,p,undefined,[a,b,d])}
  function belt(j,y,r,c){mesh(j,new T.CylinderGeometry(r,r,.045,14),c,[0,y,0])}
  for (let side of ['R','L']){
    let f=J['Fore'+side],a=J['Arm'+side];belt(f,-.218,.091,n===2?0xc485ff:gold);belt(f,-.06,.105,n===2?0x472557:gold)
    ball(a,[0x228458,gold,0x50346e][n],[0,.012,0],.164,.128,.16);belt(a,-.045,.16,n===2?0x9562c6:pale)
  }
  gem(B,n===2?0xce71ff:gold,[0,.079,.268],.098,.094,.043)
  // Jade shell and segmented breastplate
  if (n===0){
    ball(C,0xc99147,[0,.062,-.305],.49,.528,.233)
    ball(C,0x0b3027,[0,.062,-.335],.463,.501,.26)
    for (let i=-1;i<6;i++){let t=i*P/3,x=i<0?0:sin(t),y=i<0?0:cos(t)
      mesh(C,new T.CylinderGeometry(.145,.17,.079,6),i<0?0x56b967:0x318353,[x*.274,.063+y*.294,i<0?-.594:-.535],[-P/2+y*.43,-x*.41,0],[1,1,1.06])
    }
    for (let s of [-1,1])for (let i=0;i<3;i++)mesh(C,new Box(.203-i*.014,.113,.093,2,.032),[0xffdc80,0xf1b955,0xe79f43][i],[s*(.106-i*.007),.307-i*.113,.256-i*.014],[0,s*.26,0])
  }
  else {
    const lion=n===1;
    for (let i=-4;i<=4;i++){
      let a=i*.14,b=1.04-.028*Math.abs(i)
      spike(C,lion?i%2?0xa20f25:0xc52132:i%2?0x311849:0x221232,[a*.19,.39,-.16],[a*.8,-b*.67-(i%2?.08:0),-.51],.107,.096).scale.z=.32
    }
    // Mane and lion mask
    if(lion) {
      for (let i=-6;i<=6;i++){let a=i*.37,x=sin(a),y=cos(a)
        spike(H,i%2?0xc25a15:0xf48b17,[x*.406,.41+y*.387,.042],[x*.754,.4+y*.66-.125,-.068],.17)
        spike(H,i%2?gold:0xf69714,[x*.449,.43+y*.39,.163],[x*.643,.4+y*.573-.08,.108],.108)
      }
      ball(H,gold,[0,.719,.23],.425,.269,.311)
      for (let s of [-1,1]){
        ball(H,gold,[s*.328,.883,.195],.133,.133,.079);
        ball(H,0x873c20,[s*.328,.89,.252],.075,.075,.025)
        ball(H,ink,[s*.185,.759,.497],.087,.041,.027,s*.36)
        ball(H,0xffef94,[s*.182,.76,.52],.043,.022,.012,s*.36,true)
        ball(H,pale,[s*.064,.627,.536],.088,.054,.042)
        spike(H,0xfff4ca,[s*.136,.633,.53],[s*.14,.527,.54],.033)
      }
      gem(H,0x692210,[0,.686,.582],.072,.054,.04)
      gem(H,pale,[0,.871,.487],.058,.101,.019)
      ball(C,gold,[0,.257,.281],.12,.125,.038);
      gem(C,0xb7182a,[0,.255,.328],.06,.081,.023)
    } else {
      // Eclipse horns and collar
      ball(H,0x211730,[0,.634,-.05],.517,.32,.502)
      for (let s of [-1,1]){
        let p=[[s*.338,.674,.134],[s*.494,.874,.121],[s*.502,1.047,.088],[s*.42,1.198,.035]]
        for (let i=0;i<3;i++)spike(H,[0x583271,0x31213c,0x1c152e][i],p[i],p[i+1],[.148,.104,.057][i],[.104,.057,.002][i])
        for (let i=0;i<5;i++)spike(C,i%2?0x412763:0x261730,[s*.225,.339-i*.026,.16-i*.071],[s*(.496+i*.035),.42-i*.065,-.027-i*.094],.092)
      }
      gem(H,0x5a277d,[0,.688,.451],.128,.165,.048)
      gem(H,0xe497ff,[0,.685,.5],.063,.105,.019)
      for (let i=0;i<3;i++)gem(C,0x9957c4,[0,.332-i*.102,.283-i*.012],.103-i*.02,.079,.043)
    }
  }
  // Restore the normal silhouette on unequip.
  const hidden = [J.Scarf1,J.SwordBack,J.Sheath];
  if (n!==0)hidden.push(J.TailL1,J.TailR1);
  return on => {for (const joint of hidden) joint.visible=!on};
}
