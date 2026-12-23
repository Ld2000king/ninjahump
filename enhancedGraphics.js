// Optional pass. Only owned materials and geometry are disposed. The game keeps
// its actors, simulation, world palettes and original water across switches.
export function createGraphics(
  { THREE: T, scene, cam, renderer, water, bankG, deco, sun, hemi, N, stones, tones, dark },
  world,
  look,
) {
  // look: which of the four sets of banks, trees and gates to build. Worlds without one keep their own scenery
  const valley = !!look,
    mode = { night: 2, fire: 1, forest: 0, snow: 3 }[look] ?? 0;
  let frames = 0;
  const V = (...a) => new T.Vector3(...a),
    C = (x) => new T.Color(x),
    P = Math.PI;
  const refl = new T.WebGLRenderTarget(236, 472);
  const mirror = cam.clone();
  const base = water.material,
    geo = new T.IcosahedronGeometry(1, 0),
    soft = new T.IcosahedronGeometry(1, 1),
    box = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 9);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  let ctx = sprite.getContext('2d'),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  ['#ffffffff', '#ffffff70', '#ffffff30', '#ffffff10', '#ffffff00'].forEach((c, i) =>
    grad.addColorStop([0, 0.12, 0.29, 0.57, 1][i], c),
  );
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const glowMap = new T.CanvasTexture(sprite);
  const points = stones.slice(0, 18).map((s) => V(s.x, s.z, s.r));
  while (points.length < 18) points.push(V(50, 50, 1));
  const fragment =
    base.fragmentShader.split('void main()')[0] +
    `
uniform sampler2D reflection;uniform vec3 pebs[18];uniform vec3 flare;uniform vec2 screen;uniform float night;
void main(){
vec2 p=w.xz,uv=gl_FragCoord.xy/screen;
float nn=n(p*vec2(1.4,6.)+3.+vec2(.24,.64)*t),v=n(p*vec2(4.,14.)+nn+vec2(0.,t*1.6)),f=n(p*vec2(9.,42.)+v+t*.86),r=nn*.47+v*.35+f*.18;
float dist=10.;
for(int i=0;i<18;i++)dist=min(dist,length(p-pebs[i].xy)-pebs[i].z*1.05);
float rim=dist+.08*(nn-.5)+.05*sin(p.y*9.+p.x*12.);
float bank=abs(p.x);
vec2 off=vec2(.005*(v-.5),.034*(r-.5)+.007*(f-.5));
vec3 ref=texture2D(reflection,vec2(uv.x,1.-uv.y)+off).rgb;
vec3 c=mix(deep,water,(.35+.55*n(p*.84)+.1*nn));
float ca=abs(n(p*vec2(2.,3.1)+.6*nn)-.52);
c+=water*(.19*exp(-ca*30.)+.08*nn);
c*=1.-.65*smoothstep(2.1,3.55,bank);
c=mix(c,ref*(.85+night*.25),.19+.49*pow(uv.y,2.));
c*=.43+.57*smoothstep(.0,.51,dist);
float foamLine=1.-smoothstep(.005,.023,abs(rim-.064));
float wave=(1.-smoothstep(.004,.017,abs(rim-.19)))*smoothstep(.45,.7,nn);
c=mix(c,foam,clamp((foamLine*(.26+.48*v)+wave*.47)*(.95-night*.28),0.,1.));
float glint=smoothstep(.69,.835,r)+.42*smoothstep(.75,.91,f)*smoothstep(.52,.8,v);
c+=flare*(glint*(.28+1.9*exp(-pow(abs(p.x-.95)*.86,2.)))+.075*pow(nn,4.));
c+=night*vec3(.005,.21,.38)*exp(-abs(rim)*7.)*(.65+.35*v);
gl_FragColor=vec4(mix(c,fog,smoothstep(14.,31.,d)),1.);
#include <colorspace_fragment>
}`;

  const group = new T.Group();
  let seed = 981,
    rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a) => a[Math.floor(rand() * a.length)],
    night = mode === 2,
    fall = mode === 1;
  const tone = [
    [
      '#39c6bc',
      '#036483',
      '#afffee',
      '#ffe2af',
      '#ffe180',
      '#a9dacf',
      '#4d827a',
      ['#487b42', '#98be43', '#74a335'],
      ['#126752', '#37883c', '#a2c555'],
      ['#738882', '#868980', '#9b998a'],
    ],
    [
      '#14959b',
      '#174265',
      '#ffc583',
      '#ffb978',
      '#ffad55',
      '#ffc18e',
      '#94516d',
      ['#905437', '#e48632', '#ba5b23'],
      ['#ea341d', '#f76422', '#ffae24'],
      ['#907267', '#997764', '#ba9981'],
    ],
    [
      '#236798',
      '#111648',
      '#62edff',
      '#8898f6',
      '#92d8ff',
      '#788df8',
      '#481677',
      ['#205785', '#198988', '#328995'],
      ['#993297', '#ce539e', '#f78eae'],
      ['#43599e', '#526592', '#7075ae'],
    ],
    [
      '#318dbd',
      '#143f69',
      '#fff',
      '#bbd8ff',
      '#dfffff',
      '#e6f8ff',
      '#6688aa',
      ['#8da6c4', '#e8ffff', '#96c0da'],
      ['#c7eeee', '#f1ffff', '#91bccd'],
      ['#7a93af', '#8c9faf', '#aac1df'],
    ],
  ][mode];
  const [a, b, foam, fog, flare, sky, ground, moss, leaf, slate] = tone;
  const edgeLight = new T.PointLight(night ? 0x8afdff : 0xffc357, night ? 12 : 4.7, 4.5);
  edgeLight.position.set(1.32, 2.34, 1.36);
  group.add(edgeLight);
  let key = new T.DirectionalLight(night ? 0x9aafff : 0xffede1, night ? 2.4 : 1.25);
  key.position.set(4, 3, -2);
  group.add(key);
  let mats = {},
    batch = {};

  const scenery = new T.Group();
  const gateParts = [],
    looping = [];
  if (valley) {
    function add(g, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
      const m = new T.Matrix4().compose(
        V(x, y, z),
        new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
        V(sx, sy, sz),
      );
      const k = g.uuid + c;
      (batch[k] ??= { g, c, list: [] }).list.push(m);
    }
    const rock = (...args) => add(geo, ...args),
      orb = (...args) => add(soft, ...args),
      block = (...args) => add(box, ...args);
    function glow(x, y, z, size, hue, op) {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: glowMap,
          color: hue,
          transparent: true,
          opacity: op,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
      s.position.set(x, y, z);
      s.scale.setScalar(size);
      group.add(s);
    }
    const bark = night ? '#291637' : '#4b2827',
      vermilion = night ? '#c43151' : '#c32d1a',
      gold = night ? '!#ffb053' : '#f8ae38';
    function lamp(x, y, z, s) {
      add(tube, '!#ff9b37', x, y, z, 0.146 * s, 0.4 * s, 0.146 * s);
      for (let j of [-1, 1]) block(bark, x, y + j * 0.21 * s, z, 0.27 * s, 0.055 * s, 0.27 * s);
      for (let j of [-1, 1]) block(bark, x + j * 0.102 * s, y, z - 0.091 * s, 0.016 * s, 0.41 * s, 0.014 * s);
      glow(x, y, z - 0.12 * s, 1.45 * s, 0xff650e, night ? 1 : 0.53);
    }
    function gate(z, w, y) {
      for (let s of [-1, 1]) {
        add(tube, vermilion, s * w * 0.5, y * 0.5, z, 0.192, y, 0.192);
        add(tube, bark, s * w * 0.5, 0.33, z, 0.248, 0.72, 0.248);
        for (let h of [0.73, y * 0.73]) add(tube, gold, s * w * 0.5, h, z, 0.209, 0.075, 0.209);
        block(bark, s * w * 0.72, y + 0.114, z, 0.83, 0.2, 0.44, 0, 0, s * 0.16);
        lamp(s * w * 0.38, y * 0.73 - 0.4, z, 1.25);
      }
      block(vermilion, 0, y * 0.75, z, w * 1.34, 0.154, 0.21);
      block(vermilion, 0, y - 0.1, z, w * 1.48, 0.22, 0.32);
      block(bark, 0, y + 0.035, z, w * 1.41, 0.18, 0.482);
      block(gold, 0, y - 0.012, z - 0.238, w * 1.38, 0.036, 0.03);
      block(bark, 0, y * 0.866, z - 0.185, 0.42, 0.65, 0.104);
      block(gold, 0, y * 0.866, z - 0.25, 0.194, 0.194, 0.04, 0, 0, P / 4);
    }

    const other = batch;
    batch = {};
    gate(11.75, 5.94, 3.16);
    const gateway = batch;
    batch = other;
    for (let s of [-1, 1]) {
      block(moss[0], s * 6.6, 0.06, 8, 6.55, 0.44, 45);
      for (let i = 0; i < 95; i++) {
        let x = s * (3.23 + rand() * 0.77),
          z = rand() * 25 - 4,
          y = rand() * 0.27,
          k = 0.12 + rand() * 0.45;
        rock(pick(slate), x, y, z, k, k * 0.81, k * 1.23, 0.33, rand() * 6);
        orb(pick(moss), x, y + k * 0.59, z, k * 0.86, k * 0.33, k * 0.94);
      }
      for (let i = 0; i < 29; i++) {
        let x = s * (3.43 + rand() * 2.3),
          z = rand() * 22 - 1,
          y = 1.6 + rand() * 3;
        if (i % 3 === 0) {
          add(tube, bark, x, y / 2, z, 0.116, y, 0.116);
          for (let j = 0; j < 10; j++) {
            let k = 0.35 + rand() * 0.62;
            orb(
              pick(leaf),
              x + rand() * 2 - 1,
              y + rand() * 1.1 - 0.5,
              z + rand() * 2 - 1,
              k,
              k * 0.68,
              k * 0.94,
              rand() * 0.45,
            );
          }
        } else {
          add(tube, moss[0], x, y / 2, z, 0.062, y, 0.062);
          for (let j = 0.56; j < y; j += 0.54) {
            add(tube, moss[1], x, j, z, 0.072, 0.053, 0.072);
            for (let k of [-1, 1])
              rock(pick(leaf), x + k * 0.21, j + 0.08, z, 0.302, 0.05, 0.102, 0, rand() * 0.53, k * 0.39);
          }
        }
      }
      for (let z of [2.2, 6.8, 15.3]) {
        let x = s * 3.02;
        block(bark, x, 0.97, z, 0.092, 1.91, 0.092);
        block(bark, x - s * 0.21, 1.86, z, 0.77, 0.088, 0.088);
        lamp(x - s * 0.46, 1.51, z, 1.15);
      }
      for (let j = 0; j < 38; j++) {
        let x = s * (2.72 + rand() * 0.54),
          z = rand() * 14 - 2,
          k = 0.06 + 0.084 * rand();
        orb(moss[1], x, 0.018, z, k, 0.019, k * 0.95);
        if (j % 4 === 0)
          for (let f = 0; f < 6; f++)
            orb('#ffaec1', x + 0.05 * Math.cos(f), 0.063, z + 0.05 * Math.sin(f), 0.033, 0.056, 0.032);
      }
    }
    for (let i = 0; i < 124; i++) {
      let x = rand() * 6.3 - 3.15,
        z = rand() * 14 - 2,
        y = rand() < 0.75 ? 0.032 : 0.24 + rand() * 2.15;
      if (night && i % 2 === 0) {
        orb('!#70ffff', x, y, z, 0.011, 0.012, 0.012);
      } else
        rock(
          fall ? pick(['#ffb125', '#ff5618', '#ef2d0d']) : night ? '!#fc84c0' : pick(['#ffd9da', '#ff9db9']),
          x,
          y,
          z,
          0.051,
          0.008,
          0.025,
          rand() * 0.6,
          rand() * 5,
          0.17,
        );
    }

    for (const bucket of [batch, gateway]) {
      for (let { g, c, list } of Object.values(bucket)) {
        const m = (mats[c] ??=
          c[0] === '!'
            ? new T.MeshBasicMaterial({ color: c.slice(1) })
            : new T.MeshStandardMaterial({ color: c, roughness: 0.83 }));
        const inst = new T.InstancedMesh(g, m, list.length);
        list.forEach((a, i) => inst.setMatrixAt(i, a));
        inst.castShadow = g === box;
        inst.receiveShadow = true;
        scenery.add(inst);
        inst.frustumCulled = false;
        if (bucket === gateway) gateParts.push(inst);
        else looping.push(inst);
      }
    }

    group.add(scenery);
  }
  const lights = [];
  if (night)
    for (let x of [-2.5, 2.5]) {
      const light = new T.PointLight(0xff6523, 4.8, 4.5);
      light.position.set(x, 1.12, 2.3);
      group.add(light);
      lights.push(light);
    }
  const colors = slate.map((color) => new T.MeshStandardMaterial({ color, roughness: 0.88 }));
  const mossG = new T.InstancedMesh(soft, new T.MeshStandardMaterial({ color: moss[1] }), 144);
  mossG.frustumCulled = false;
  group.add(mossG);
  const dot = new T.Object3D();
  const shadow = new T.Mesh(
    new T.PlaneGeometry(2.38, 1.96),
    new T.MeshBasicMaterial({ map: glowMap, color: 0x10092d, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  group.add(shadow);
  const sparks = group.children.filter((o) => o.isSprite);
  const liquid = new T.ShaderMaterial({
    vertexShader: base.vertexShader,
    fragmentShader: fall
      ? fragment.replace(
          'gl_FragColor=vec4(mix(c,fog',
          'c=mix(c,floor(c*15.+.5)/15.,.52);gl_FragColor=vec4(mix(c,fog',
        )
      : fragment,
    uniforms: {
      water: { value: C(a) },
      deep: { value: C(b) },
      foam: { value: C(foam) },
      fog: { value: C(fog) },
      flare: { value: C(flare) },
      t: { value: 0 },
      night: { value: +night },
      screen: { value: renderer.getDrawingBufferSize(new T.Vector2()) },
      pebs: { value: points },
      reflection: { value: refl.texture },
    },
  });

  const move = (z, start, period = 24) => z + period * Math.ceil((start - z) / period);
  const aim = V(),
    fogHD = new T.Fog(fog, night ? 13 : 14, night ? 28 : 30);
  const savedSky = C(),
    savedGround = C(),
    savedSun = C(),
    hidden = [],
    materials = [],
    rings = [];
  function render(t, arena) {
    const background = scene.background,
      haze = scene.fog,
      bank = bankG.visible,
      visible = water.visible;
    const intensity = hemi.intensity,
      power = sun.intensity,
      bias = sun.shadow.bias,
      target = renderer.getRenderTarget();
    savedSky.copy(hemi.color);
    savedGround.copy(hemi.groundColor);
    savedSun.copy(sun.color);
    scene.add(group);
    try {
      water.material = liquid;
      if (valley) {
        scene.background = fogHD.color;
        scene.fog = fogHD;
        hemi.color.set(sky);
        hemi.groundColor.set(ground);
        hemi.intensity = night ? 1.21 : 1.65;
        sun.color.set(night ? '#a9c6ff' : fall ? '#ffd1a4' : '#fff0c8');
        sun.intensity = night ? 1.55 : 2.6;
        bankG.visible = false;
        for (const o of deco)
          if (o.visible) {
            hidden.push(o);
            o.visible = false;
          }
      } else {
        // Retain chapter-specific sets, lava, ice and the game's animated color transitions.
        const u = liquid.uniforms;
        for (const k of ['water', 'deep', 'foam', 'fog']) u[k].value.copy(base.uniforms[k].value);
        u.flare.value.copy(u.foam.value);
        u.night.value = +!!dark;
        edgeLight.color.copy(u.foam.value);
        edgeLight.intensity = 6;
        key.intensity = 0.68;
      }
      sun.shadow.bias = -0.00045;
      const z = N.position.z;
      edgeLight.position.set(N.position.x + 1.32, 2.34, z + 1.36);
      for (const l of lights) l.position.z = z + 2.3;
      shadow.position.set(N.position.x + 0.12, 0.355, z - 0.03);
      shadow.visible = N.position.y > 0.2 && N.position.y < 0.62;
      let count = 0,
        slot = 0;
      for (const s of stones) {
        if (s.f.visible) {
          rings.push(s.f);
          s.f.visible = false;
        }

        if (valley && tones.includes(s.m.material)) {
          materials.push(s.m.material);
          s.m.material = colors[s.i % 3];
        } else materials.push(null);
        if (s.z < z - 4 || s.z > z + 19 || s.sink > 0.6) continue;
        if (slot < 18) points[slot++].set(s.x, s.z, s.r);

        if (!valley || s.sinks || s.ice || s.vent || s.z > z + 12) continue;
        for (let j = 0; j < 8 && count < 144; j++) {
          const a = s.ph * 5 + j * 0.19,
            k = 0.072 + 0.046 * Math.sin(s.i + 3 * j);
          dot.position.set(
            s.x + Math.cos(a) * s.r * 0.925,
            0.221 + s.m.position.y,
            s.z + Math.sin(a) * s.r * 0.925,
          );
          dot.scale.set(k, k * 0.39, k);
          dot.updateMatrix();
          mossG.setMatrixAt(count++, dot.matrix);
        }
      }
      for (; slot < 18; slot++) points[slot].set(88, 99, 1);
      mossG.count = count;
      mossG.instanceMatrix.needsUpdate = true;

      if (valley) {
        scenery.position.z = 0;
        for (const o of gateParts) {
          o.visible = !arena;
          o.position.z = move(11.75, z + 6) - 11.75;
        }
        for (const o of sparks) {
          o.userData.z ??= o.position.z;
          const gate = Math.abs(o.userData.z - 11.6) < 0.01;
          o.visible = !gate || !arena;
          o.position.z = move(o.userData.z, z + (gate ? 6 : -4));
        }
        for (const o of looping) {
          if (o.geometry === box && o.count === 2 && Math.abs(o.instanceMatrix.array[12]) > 6) {
            o.position.z = z;
            continue;
          }
          const arr = o.instanceMatrix.array;
          let dirty = false;
          for (let j = 14; j < arr.length; j += 16)
            if (arr[j] < z - 4 || arr[j] > z + 20) {
              arr[j] = move(arr[j], z - 4);
              dirty = true;
            }
          if (dirty) o.instanceMatrix.needsUpdate = true;
        }
      }
      liquid.uniforms.t.value = t;
      renderer.getDrawingBufferSize(liquid.uniforms.screen.value);
      // Reuse the low resolution reflection for two frames.
      if (frames++ % 3 === 0) {
        cam.getWorldDirection(aim);
        aim.y *= -1;
        mirror.copy(cam);
        mirror.position.y *= -1;
        mirror.lookAt(aim.add(mirror.position));
        mirror.updateMatrixWorld();
        water.visible = false;
        renderer.setRenderTarget(refl);
        renderer.render(scene, mirror);
        renderer.setRenderTarget(target);
        water.visible = visible;
      }
      renderer.render(scene, cam);
    } finally {
      renderer.setRenderTarget(target);
      water.visible = visible;
      water.material = base;
      bankG.visible = bank;
      scene.remove(group);
      scene.background = background;
      scene.fog = haze;
      hemi.color.copy(savedSky);
      hemi.groundColor.copy(savedGround);
      hemi.intensity = intensity;
      sun.color.copy(savedSun);
      sun.intensity = power;
      sun.shadow.bias = bias;
      for (const o of hidden) o.visible = true;
      for (const o of rings) o.visible = true;
      for (let i = 0; i < materials.length; i++) if (materials[i]) stones[i].m.material = materials[i];
      hidden.length = rings.length = materials.length = 0;
    }
  }
  function dispose() {
    const owned = new Set([geo, soft, box, tube, liquid, refl, glowMap, ...colors]);
    group.traverse((o) => {
      if (o.isInstancedMesh) owned.add(o);
      if (o.material) owned.add(o.material);
      if (o.isMesh) owned.add(o.geometry);
    });
    for (const r of owned) r.dispose();
  }
  return { render, dispose, world, look };
}
