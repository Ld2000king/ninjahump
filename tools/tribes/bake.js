// Makes the pictures of the clan screen: menu/tribe-<clan>.webp, the ninja of the clan running towards us, and menu/tribe-<beast>.webp, its
// beast behind. Each is a sheet of 16 frames, 4 by 4, of one full cycle.
// Needs playwright. From the root of the repository: node tools/tribes/bake.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
const TYPES = { '.js': 'text/javascript', '.bin': 'application/octet-stream' };
// One rhythm for the whole body, so that the last frame leads back to the first
const LOOP = s => s.replace('sin(uT*4.+p.z*2.-p.y)', 'sin(uT*11.+p.z*2.-p.y)').replace('sin(uT*4.+p.y*2.4)', 'sin(uT*7.+p.y*2.4)').replace('cos(uT*3.+p.y*2.)', 'cos(uT*7.+p.y*2.)');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.route('**/*', r => {
    const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/ios/three/build/three.module.min.js","three/addons/":"/ios/three/examples/jsm/"}}</script>' });
    const f = path.join(ROOT, u); if (!fs.existsSync(f)) return r.fulfill({ status: 404 }); const body = fs.readFileSync(f); r.fulfill({ contentType: TYPES[path.extname(f)] || 'text/plain', body: u === '/beasts.js' ? LOOP(body.toString()) : body });
  });
  await p.goto('http://bake.local/');
  const out = await p.evaluate(async () => {
    const THREE = await import('three'), { CLANS } = await import('/ninja.js'), { buildHero } = await import('/hero.js'), { wardrobe } = await import('/gear.js'), { loadBeast } = await import('/beasts.js');
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 4, 30), key = new THREE.DirectionalLight('#fff', 3); key.position.set(-3, 4.5, 5); scene.add(key, new THREE.HemisphereLight('#fff', '#8d86a8', 1.9));
    const res = {}, N = 16, sheet = async (name, w, h, eye, at, fov, pose) => {
      R.setPixelRatio(2); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.position.set(...eye); cam.lookAt(...at); cam.updateProjectionMatrix(); const c = document.createElement('canvas'); c.width = w * 4; c.height = h * 4; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      for (let i = 0; i < N; i++) { pose(i / N); R.render(scene, cam); x.drawImage(R.domElement, i % 4 * w, Math.floor(i / 4) * h, w, h); } res[name] = c.toDataURL('image/webp', 0.76);
    };
    const hero = buildHero(CLANS[0]), gear = wardrobe(hero), mix = new THREE.AnimationMixer(hero.root), run = hero.clips.find(c => c.name === 'Run'), act = mix.clipAction(run); act.play(); scene.add(hero.root); hero.root.rotation.y = 0.32;
    for (const c of CLANS) { gear.suit('classic', c); gear.sword('katana'); await sheet('tribe-' + c.id, 250, 330, [0, 1.35, 8], [-0.04, 1.13, 0], 18.6, k => { mix.setTime(k * run.duration); gear.tick(k * Math.PI * 2); }); }
    scene.remove(hero.root);
    // where it stands, its turn, its size, and how long a cycle is
    const SET = { tiger: [[-0.05, -1.72, 0], -0.55, 1.3, 2 * Math.PI / 11], phoenix: [[0, -0.75, -4.6], -0.25, 1, 2 * Math.PI / 7], turtle: [[0.05, -0.85, 0], -0.6, 1.08, 2 * Math.PI / 3.4], whale: [[0.1, -0.28, 0], -0.75, 1, 2 * Math.PI / 3.6] };
    for (const id in SET) { const m = await loadBeast(id), [at, turn, k, T] = SET[id], g = new THREE.Group(); g.add(m.root); g.position.set(...at); g.rotation.set(0.1, turn, 0); g.scale.setScalar(k); scene.add(g); await sheet('tribe-' + id, 440, 340, [0, 0.6, 10], [0, 0, 0], 25, q => m.pose(q * T, 1)); scene.remove(g); }
    return res;
  });
  for (const n in out) { const d = Buffer.from(out[n].split(',')[1], 'base64'); fs.writeFileSync(path.join(ROOT, 'menu', n + '.webp'), d); console.log(n, Math.round(d.length / 1024) + 'KB'); } await b.close();
})().catch(e => { console.error(e); process.exit(1); });
