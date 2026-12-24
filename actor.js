// The ninja who stands at the front of the shop's stage comes alive: the picture gives way to the real model in the very same
// stance, which then does one of its acts. It borrows the player's ninja while the shop is open and gives it back as it was.
import * as THREE from 'three';
import { draw } from './ink.js';

// Turns of the joints. STAND is the stance of the pictures; the others only name what they change
const STAND = { Hips: [0, 0, 0], Chest: [0, 0, 0], Head: [0.02, 0.05, -0.03], LegL: [-0.1, 0.15, 0.4], LegR: [-0.05, -0.15, -0.4], ShinL: [0.16, 0, -0.26], ShinR: [0.12, 0, 0.26], FootL: [-0.05, 0.3, -0.1], FootR: [-0.05, -0.3, 0.1], ArmL: [0.05, 0, 0.78], ForeL: [-0.45, 0, 0.15], HandL: [0, 0, 0], ArmR: [0.1, 0, -1.2], ForeR: [-0.25, 0, -0.42], HandR: [0, -1.3, -0.1] };
const CROUCH = { Hips: [0.3, 0, 0], Chest: [0.25, 0, 0], Head: [-0.35, 0, 0], LegL: [-1.05, 0.1, 0.35], LegR: [-1.05, -0.1, -0.35], ShinL: [1.35, 0, -0.15], ShinR: [1.35, 0, 0.15], FootL: [-0.6, 0.2, 0], FootR: [-0.6, -0.2, 0], ArmL: [0.7, 0, 0.5], ArmR: [0.7, 0, -0.7] };
const TUCK = { Hips: [0.2, 0, 0], Chest: [0.45, 0, 0], Head: [0.25, 0, 0], LegL: [-1.7, 0.1, 0.25], LegR: [-1.7, -0.1, -0.25], ShinL: [1.9, 0, 0], ShinR: [1.9, 0, 0], ArmL: [-0.9, 0, 0.35], ForeL: [-0.9, 0, 0], ArmR: [-0.6, 0, -0.9], ForeR: [-0.5, 0, -0.2] };
const CROSSED = { Chest: [-0.06, 0, 0], Head: [-0.05, 0.12, 0.07], ArmL: [-0.85, 0, 0.3], ForeL: [-0.1, 0, -1.62], ArmR: [-1.05, 0, -0.3], ForeR: [-0.1, 0, 1.62], HandR: [0, 0, 0] };
const RAISE = { Hips: [0, -0.35, 0], Chest: [-0.1, -0.4, 0], Head: [0.05, 0.5, 0], LegL: [-0.5, 0.1, 0.35], ShinL: [0.7, 0, -0.15], LegR: [0.1, -0.1, -0.4], ShinR: [0.5, 0, 0.2], ArmR: [-0.3, 0, -2.5], ForeR: [-0.2, 0, -0.4], HandR: [0, -1.3, 0.6], ArmL: [-1.2, 0, 0.5], ForeL: [-0.4, 0, 0] };
const STRIKE = { Hips: [0.12, -0.25, 0], Chest: [0.16, 0.15, 0], Head: [-0.1, 0.45, 0], LegR: [-0.95, -0.1, -0.3], ShinR: [0.85, 0, 0.1], FootR: [0.1, -0.2, 0], LegL: [0.45, 0.2, 0.3], ShinL: [0.45, 0, -0.1], FootL: [-0.3, 0, 0], ArmR: [-1.25, 0, -0.45], ForeR: [-0.1, 0, 0], HandR: [0.75, -0.15, 0], ArmL: [0.75, 0, 0.95], ForeL: [-0.7, 0, 0.1] };
// Each step: when it is reached, the pose, then height, somersault and turn of the whole body. sheath: when the sword goes to the back and returns
export const ACTS = {
  flip: { sound: [0.24, 'dash'], steps: [[0.08, {}], [0.26, CROUCH, -0.24], [0.42, STAND, 0.5, 0.1], [0.58, TUCK, 0.92, 0.38], [0.74, TUCK, 0.92, 0.72], [0.9, STAND, 0.36, 0.95], [1, CROUCH, -0.24, 1], [1.3, {}, 0, 1]] },
  arms: { sheath: [0.24, 2.55], steps: [[0.08, {}], [0.45, CROSSED], [1.2, { ...CROSSED, Head: [0.14, 0.12, 0.07] }], [1.4, CROSSED], [2.4, CROSSED], [2.75, {}]] },
  strike: { sound: [0.42, 'slash'], steps: [[0.08, {}], [0.4, RAISE, -0.1, 0, 0.25], [0.54, STRIKE, -0.17, 0, -0.65], [2.1, STRIKE, -0.17, 0, -0.65], [2.5, {}]] }
};
// The pictures are 760 by 940. The canvas is larger, with room for a jump: its box, in pixels of the picture
const PIC = [760, 940], BOX = { x: -160, y: -420, w: 1080, h: 1360 };

export function createActor({ renderer, ninja, dress, undress, sfx }) {
  const N = ninja.root, J = ninja.joints, names = Object.keys(STAND).filter(n => J[n]), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), size = new THREE.Vector2(), port = new THREE.Vector4();
  let scene = null, cam, holder, shade, from = null, kept = [], act = null, t = 0, last = 0, bag = [], drawn = 0, heard = false; canvas.setAttribute('aria-hidden', 'true');
  const build = () => {
    scene = new THREE.Scene(); holder = new THREE.Group(); scene.add(holder); const key = new THREE.DirectionalLight('#fff', 2.9); key.position.set(-3, 4.5, 5); scene.add(key, new THREE.HemisphereLight('#ffffff', '#8d86a8', 1.75));
    const hill = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.MeshStandardMaterial({ color: '#e3bd92' })); ball.scale.set(1.36, 0.6, 1.36); ball.position.y = -0.61; hill.add(ball); draw(hill); ball.material = new THREE.MeshBasicMaterial({ color: '#edcba4' }); hill.traverse(o => { o.renderOrder = -2; }); scene.add(hill);
    shade = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#cfa880', depthTest: false, depthWrite: false })); shade.renderOrder = -1; scene.add(shade);
    // Looks at the ninja from the same place as the camera of the pictures did
    cam = new THREE.PerspectiveCamera(24.8, PIC[0] / PIC[1], 0.1, 40); cam.position.set(-0.187, 1.92, 7.2); cam.lookAt(-0.187, 1.305, 0); cam.setViewOffset(...PIC, BOX.x, BOX.y, BOX.w, BOX.h);
  };
  const next = () => { if (!bag.length) { bag = Object.keys(ACTS).sort(() => Math.random() - 0.5); if (bag.at(-1) === canvas.dataset.act) bag.reverse(); } return bag.pop(); };
  const ease = k => k * k * (3 - 2 * k);
  // Where the body is at a moment of the act: between the step before it and the step after it
  const pose = now => {
    const s = act?.steps || [], i = s.findIndex(a => a[0] > t), b = i < 0 ? [1, {}] : s[i], a = i > 0 ? s[i - 1] : [0, {}], k = i < 0 ? 1 : ease((t - a[0]) / (b[0] - a[0])), mix = n => (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * k, sway = Math.sin(now / 480) * 0.03;
    if (i < 0) act = null;
    for (const n of names) { const p = a[1][n] || STAND[n], q = b[1][n] || STAND[n], r = J[n].rotation, d = n === 'ArmL' ? sway : n === 'ArmR' ? -sway : 0; r.set(p[0] + (q[0] - p[0]) * k + (n === 'Chest' ? sway * 0.5 : 0), p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k + d); }
    const away = act?.sheath && t > act.sheath[0] && t < act.sheath[1]; J.SwordHand.scale.setScalar(away ? 0.001 : 1); J.SwordBack.scale.setScalar(away ? 1 : 0.001);
    return { y: i < 0 ? 0 : mix(2), spin: i < 0 ? 0 : -mix(3) * Math.PI * 2, turn: i < 0 ? 0 : mix(4) };
  };
  const api = {
    canvas,
    // Puts a suit on and starts an act: the given one, or the next at random
    start(id, name) { if (!scene) build(); if (!from) { from = N.parent; holder.add(N); kept = [...names, 'SwordHand', 'SwordBack'].map(n => [J[n], J[n].quaternion.clone(), J[n].scale.clone()]); } dress(id); canvas.dataset.act = name || next(); act = ACTS[canvas.dataset.act]; t = 0; heard = false; last = performance.now(); drawn = 0; api.draw(last); },
    draw(now) {
      if (!from) return; const dt = Math.min(0.05, (now - last) / 1000); if (!act && drawn && now - drawn < 30) return; last = drawn = now; t += dt;
      if (act?.sound && !heard && t > act.sound[0]) { heard = true; sfx(act.sound[1]); }
      const was = [N.position.clone(), N.rotation.clone(), N.scale.x, N.visible], { y, spin, turn } = pose(now), c = 0.95;
      // A somersault turns about the belly, not about the feet
      N.visible = true; N.scale.setScalar(1); N.rotation.set(spin, turn, 0); N.position.set(0, y + c - c * Math.cos(spin), -c * Math.sin(spin)); shade.scale.setScalar(1 - Math.max(0, y) * 0.45);
      const w = canvas.clientWidth || 400, ratio = renderer.getPixelRatio(); renderer.getSize(size); renderer.getViewport(port); const k = Math.min(1, size.x / w, size.y / (w * BOX.h / BOX.w)), vw = Math.floor(w * k), vh = Math.floor(w * k * BOX.h / BOX.w), W = Math.floor(vw * ratio), H = Math.floor(vh * ratio);
      renderer.setViewport(0, 0, vw, vh); renderer.setScissor(0, 0, vw, vh); renderer.setScissorTest(true); renderer.render(scene, cam); renderer.setScissorTest(false); renderer.setViewport(port);
      N.position.copy(was[0]); N.rotation.copy(was[1]); N.scale.setScalar(was[2]); N.visible = was[3];
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } const q = W / BOX.w, film = renderer.domElement;
      // The stone is rounded off at the bottom, like the one in the pictures
      ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1285 * q); ctx.ellipse(540 * q, 1285 * q, 380 * q, 75 * q, 0, 0, 7); ctx.clip(); ctx.drawImage(film, 0, film.height - H, W, H, 0, 0, W, H); ctx.restore();
    },
    close() { if (!from) return; for (const [o, q, s] of kept) { o.quaternion.copy(q); o.scale.copy(s); } from.add(N); from = act = null; canvas.remove(); undress(); }
  };
  return api;
}
