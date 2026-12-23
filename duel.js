// The big frame of the home page: the player's ninja against the boss of the city they have reached, both ready to strike.
// It borrows the ninja and the boss from the game while the home page is open, and gives them back as they were.
import * as THREE from 'three';
import { createStage } from './stage.js';

// Turns of the joints. The ninja lunges with the sword up; STRIKE is where the blow ends
const LUNGE = { Hips: [0.12, 0.35, 0], Chest: [0.18, -0.35, 0], Head: [-0.12, 0.05, 0], LegL: [-0.95, 0.1, 0.3], ShinL: [0.85, 0, -0.1], FootL: [0.1, 0.2, 0], LegR: [0.45, -0.2, -0.3], ShinR: [0.45, 0, 0.1], FootR: [-0.3, 0, 0], ArmL: [-1.25, 0, 0.35], ForeL: [-0.35, 0, 0.1], ArmR: [0.15, 0, -1.7], ForeR: [-0.1, 0, -0.45], HandR: [0, -1.3, 0.3] };
const STRIKE = { Chest: [0.35, 0.55, 0], Head: [-0.2, -0.4, 0], ArmR: [-1.5, 0, -0.35], ForeR: [-0.15, 0, 0.1], HandR: [0.7, -0.9, 0], ArmL: [0.5, 0, 0.7] };
const CHEER = { Chest: [0, 0, 0], Head: [-0.08, 0.05, 0.04], LegL: [-0.1, 0.15, 0.4], LegR: [-0.05, -0.15, -0.4], ShinL: [0.16, 0, -0.26], ShinR: [0.12, 0, 0.26], FootL: [-0.05, 0.3, -0.1], FootR: [-0.05, -0.3, 0.1], ArmR: [-0.2, 0, -2], ForeR: [-0.1, 0, -0.55], ArmL: [0.2, 0, 0.75], ForeL: [-0.3, 0, -1.35] };
const GUARD = { Hips: [0.1, -0.2, 0], Chest: [0.15, 0.25, 0], Head: [0, -0.05, 0], LegL: [-0.6, 0.1, 0.4], ShinL: [0.6, 0, -0.2], LegR: [0.3, -0.1, -0.45], ShinR: [0.4, 0, 0.2], ArmR: [-0.35, 0, -1.05], ForeR: [-0.9, 0, -0.1], HandR: [0.5, 0, -0.3], ArmL: [-1.1, 0, 0.75], ForeL: [-0.7, 0, 0.1] };
const ARM_BACK = { ArmR: [0.5, 0, -0.75], ForeR: [-0.5, 0, -0.1], HandR: [0.4, 0, -0.2] }, FISTS = { ArmR: [-1.0, 0, -0.75], ForeR: [-0.8, 0, -0.1] };
// How each boss stands. k: size
const FOES = {
  valley: {}, maple: { joints: ARM_BACK }, neon: {}, ice: { joints: FISTS }, night: {}, lava: {}, desert: { joints: FISTS }, snow: { joints: ARM_BACK },
  shadow: { k: 1.4, y: -0.1, z: -2, only: { Chest: [0.12, 0, 0], ArmR: [-0.5, 0, -1], ArmL: [-1.5, 0, 0.5], ForeL: [-0.4, 0, 0] } }
};

// boss: gives the boss of a city. dress: moves the ribbons and the live parts of the suit. trophy: makes a cup
export function createDuel({ renderer, ninja, boss, dress, trophy, calm }) {
  const stage = createStage(ninja, calm), N = ninja.root, J = ninja.joints, box = new THREE.Vector2(), hand = new THREE.Vector3(), port = new THREE.Vector4();
  let on = false, foe = null, stand = null, cup = null, kept = [], hit = -1;
  const keep = (joints, names) => { for (const n of names) if (joints[n]) kept.push([joints[n], joints[n].quaternion.clone(), joints[n].scale.clone()]); };
  const pose = (joints, at, sway = 0, to = null, k = 0) => { for (const n in at) if (joints[n]) { const a = at[n], b = to?.[n] || a, s = /^Arm/.test(n) ? sway : n === 'Chest' ? sway * 0.8 : 0; joints[n].rotation.set(a[0] + (b[0] - a[0]) * k + s, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); } };
  const close = () => {
    if (!on) return; on = false; hit = -1;
    for (const [o, q, s] of kept) { o.quaternion.copy(q); o.scale.copy(s); } kept = [];
    if (foe) { const { root } = foe.b, [par, p, q, s] = foe.was; stage.scene.remove(root); par?.add(root); root.position.copy(p); root.quaternion.copy(q); root.scale.copy(s); root.visible = false; foe = null; }
    cup?.removeFromParent(); stage.lend(false);
  };
  return {
    get on() { return on; }, close,
    // foeCity: the city of the next boss, or '' once they are all beaten. home: the city behind the winner
    open(foeCity, home) {
      close(); on = true; stage.lend(true); stage.show({ chest: foeCity || home }, false); keep(J, [...Object.keys({ ...LUNGE, ...CHEER }), 'SwordHand', 'SwordBack']);
      if (!foeCity) { stand = CHEER; stage.scene.add(cup ||= trophy()); cup.visible = true; return; }
      const b = boss(foeCity), f = FOES[foeCity] || {}, { root } = b; foe = { b, joints: f.only || { ...GUARD, ...f.joints }, was: [root.parent, root.position.clone(), root.quaternion.clone(), root.scale.clone()] }; stand = LUNGE;
      keep(b.joints, Object.keys(foe.joints)); stage.scene.add(root); root.visible = true; root.position.set(1.12, f.y ?? -0.12, f.z ?? -1.7); root.rotation.set(0, -0.6, 0); root.scale.setScalar(f.k || 1.62);
    },
    // Lets go of the scenery when a game begins
    free() { close(); stage.close(); },
    strike() { hit = 0; },
    // Draws into a corner of the game's canvas, hidden behind the page, and copies the picture to the frame
    draw(canvas, dt, time) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!on || !w || !h) return false;
      const t = calm ? 1 : time, sway = calm ? 0 : Math.sin(t * 2.6) * 0.035, p = N.position.clone(), r = N.rotation.clone(), size = N.scale.x; if (hit >= 0) hit = Math.min(1, hit + dt / 0.26);
      const k = hit < 0 ? 0 : 1 - (1 - hit) ** 3; stage.tick(dt, time); pose(J, stand, sway, STRIKE, k);
      N.position.set(foe ? -0.88 + k * 0.45 : -0.3, foe ? 0 : calm ? 0 : Math.max(0, Math.sin(t * 5)) * 0.07, foe ? 0.6 : 0); N.scale.setScalar(1); N.rotation.set(0, foe ? 0.95 : 0.12, 0); J.SwordHand.scale.setScalar(foe ? 1 : 0.001); J.SwordBack.scale.setScalar(foe ? 0.001 : 1); dress(t);
      if (foe) { foe.b.m.update(calm ? 0 : dt); pose(foe.b.joints, foe.joints, calm ? 0 : Math.sin(t * 2.2 + 1.4) * 0.04); foe.b.pose(t, false); }
      else { stage.scene.updateMatrixWorld(true); J.HandR.getWorldPosition(hand); cup.position.set(hand.x - 0.12, hand.y - 0.05, hand.z + 0.12); cup.rotation.y = Math.sin(t * 2) * 0.5; cup.scale.setScalar(1.5); }
      const cam = stage.cam, a = w / h, V = Math.max(5.6, 4.6 / a), d = V / (2 * Math.tan(cam.fov * Math.PI / 360)); stage.frame(0, 1, a, false); cam.position.set(0, 1.7, d); cam.lookAt(0, 1.72, -1);
      const ratio = renderer.getPixelRatio(), W = Math.round(w * ratio), H = Math.round(h * ratio); renderer.getSize(box); renderer.getViewport(port);
      const x = Math.min(w, box.x), y = Math.min(h, box.y); renderer.setViewport(0, 0, x, y); renderer.setScissor(0, 0, x, y); renderer.setScissorTest(true); renderer.render(stage.scene, cam); renderer.setScissorTest(false); renderer.setViewport(port);
      N.position.copy(p); N.rotation.copy(r); N.scale.setScalar(size);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const from = renderer.domElement, sw = Math.floor(x * ratio), sh = Math.floor(y * ratio); canvas.getContext('2d').drawImage(from, 0, from.height - sh, sw, sh, 0, 0, W, H); return true;
    }
  };
}
