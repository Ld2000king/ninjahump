// The end of a race: both racers on a podium behind the gate. The winner jumps for joy with the cup, the loser sulks under a little rain cloud.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { draw } from './ink.js';

const COLORS = ['#ffe14a', '#e5342b', '#ffffff', '#39c6e0', '#ff7fb0', '#7ddc5a'], SHOW = 3.2;

export function createCeremony(scene, calm) {
  const std = (color, o) => new THREE.MeshStandardMaterial({ color, ...o }), root = new THREE.Group(); root.visible = false; scene.add(root);
  const put = (home, geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; home.add(o); return o; };
  const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 24);

  // Two steps, each with its number on the front
  const label = (n, color) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = "900 54px 'Dela Gothic One',Rubik,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#140f24'; g.strokeText(n, 32, 35); g.fillStyle = color; g.fillText(n, 32, 35);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map, transparent: true });
  };
  const podium = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1), steps = [{ x: -0.72, h: 0.85 }, { x: 0.76, h: 0.45 }]; root.add(podium);
  steps.forEach((s, i) => {
    put(podium, box, std(i ? '#8d93a8' : '#c93a2b'), s.x, s.h / 2 - 0.2, 0, 1.4, s.h + 0.4, 1.3);
    put(podium, box, std(i ? '#c9cede' : '#ffc62e'), s.x, s.h - 0.05, 0, 1.46, 0.1, 1.36);
    put(podium, new THREE.PlaneGeometry(1, 1), label(i + 1, i ? '#fff' : '#ffe14a'), s.x, s.h / 2 - 0.03, 0.66, i ? 0.3 : 0.5).castShadow = false;
  });

  const cup = new THREE.Group(), gold = std('#ffc62e', { emissive: '#8a5200', emissiveIntensity: 0.4 }); root.add(cup);
  put(cup, lathe([[0, 0.24], [0.05, 0.25], [0.15, 0.33], [0.2, 0.46], [0.22, 0.62], [0.24, 0.63], [0.2, 0.62], [0, 0.55]]), gold, 0, 0, 0);
  put(cup, lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.05, 0.09], [0.035, 0.17], [0.05, 0.25], [0, 0.26]]), gold, 0, 0, 0);
  for (const s of [1, -1]) put(cup, new THREE.TorusGeometry(0.1, 0.025, 8, 18), gold, s * 0.22, 0.47, 0);
  put(cup, new THREE.OctahedronGeometry(0.07), std('#e5342b'), 0, 0.47, 0.19, 1, 1.2, 0.5);
  draw(podium); draw(cup);

  // Gloom: a rain cloud over the loser's head
  const gloom = new THREE.Group(), cloud = new THREE.Group(), ball = new THREE.SphereGeometry(1, 14, 10), grey = std('#6d7390'); root.add(gloom); gloom.add(cloud);
  const at = [[-0.27, 0, 0.17], [0, 0.07, 0.24], [0.27, 0.01, 0.18], [0.1, -0.03, 0.17]].map(([x, y, r]) => ball.clone().scale(r, r * 0.8, r * 0.8).translate(x, y, 0)); put(cloud, mergeGeometries(at), grey, 0, 0, 0); draw(cloud);
  const rain = Array.from({ length: 9 }, (_, i) => { const o = put(gloom, box, new THREE.MeshBasicMaterial({ color: '#8fd3ff', transparent: true }), (i % 5 - 2) * 0.13, 0, (i % 3 - 1) * 0.13, 0.02, 0.12, 0.02); o.castShadow = false; o.userData.k = i * 0.37 % 1; return o; });

  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), calm ? 1 : 90), fall = []; bits.frustumCulled = false; root.add(bits);
  for (let i = 0; i < bits.count; i++) { bits.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length])); fall.push({ x: (Math.random() - 0.5) * 4.4, z: (Math.random() - 0.5) * 2.6, y: Math.random() * 5, v: 0.8 + Math.random() * 0.7, r: Math.random() * 6 }); }
  bits.visible = !calm;

  const m4 = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  let crew = [], up = 0;
  const C = {
    trophy: () => { const c = cup.clone(); c.rotation.set(0, 0, 0); return c; },
    on: false, t: 0, get ready() { return C.on && C.t > SHOW; },
    // winner, loser: { root, mixer, clips, joints, tall }
    start(winner, loser, z) {
      C.on = root.visible = true; C.t = up = 0; root.position.set(0, 0, z); crew = [winner, loser];
      crew.forEach((c, i) => { c.mixer.stopAllAction(); c.mixer.clipAction(c.clips.find(k => k.name === (i ? 'Sulk' : 'Cheer'))).reset().setEffectiveWeight(1).play(); });
      C.update(0, false);
    },
    stop() { if (!C.on) return; C.on = root.visible = false; for (const c of crew) c.mixer.stopAllAction(); crew = []; },
    // After the poses of both racers were updated. raised: the result covers the lower half of the screen
    update(dt, raised) {
      C.t += dt; up += ((raised ? 1 : 0) - up) * Math.min(1, dt * 5); const t = C.t;
      crew.forEach((c, i) => { c.root.visible = true; c.root.position.set(steps[i].x, steps[i].h, z0()); c.root.rotation.set(0, i ? -0.12 : 0.1, 0); c.root.updateMatrixWorld(true); });
      crew[0].joints.HandR.getWorldPosition(p); cup.position.set(p.x - 0.1, p.y - 0.14, p.z - root.position.z + 0.3); cup.rotation.set(0, Math.sin(t * 2) * 0.5, Math.sin(t * 7) * 0.09); cup.scale.setScalar(1.05);
      crew[1].joints.Head.getWorldPosition(p); gloom.position.set(p.x, p.y + 0.95 + crew[1].tall, p.z - root.position.z); cloud.position.y = Math.sin(t * 1.8) * 0.04; cloud.scale.setScalar(Math.min(1, t * 2.5) * (1 + Math.sin(t * 3) * 0.03) || 0.001);
      for (const o of rain) { const k = (t * 1.5 + o.userData.k) % 1; o.position.y = -0.14 - k * 0.55; o.material.opacity = t < 0.4 ? 0 : 1 - k * k; }
      if (bits.visible) { fall.forEach((f, i) => { const y = 5 - (5 - f.y + t * f.v) % 5; p.set(f.x + Math.sin(t * 2 + f.r) * 0.2, y, f.z); q.setFromEuler(e.set(t * 3 + f.r, t * 2 + f.r, f.r)); bits.setMatrixAt(i, m4.compose(p, q, one)); }); bits.instanceMatrix.needsUpdate = true; }
    },
    // From the front, with the gate behind them
    shoot(cam) {
      const near = Math.min(1, C.t / 0.9), d = Math.max(6.4, 4.5 / cam.aspect) * (1.22 - 0.22 * near * (2 - near) + 0.14 * up); const y = 1.5 - up * d * 0.115;
      cam.position.set(Math.sin(C.t * 0.4) * 0.35, y + 0.1, root.position.z + d); cam.lookAt(0, y, root.position.z);
    }
  };
  const z0 = () => root.position.z;
  return C;
}
