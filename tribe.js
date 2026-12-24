// The clan screen: the very first thing a new player sees, before the story. Four bands, in each the ninja of a clan runs with the clan's
// beast behind. The beast of the chosen clan is a gift, once. This is a plain script, not a module: it works while the game is still loading.
// The pictures are sheets of 16 frames made by tools/tribes/bake.js. index.html gives the gift, see join there.
self.tribe = (() => {
  const KEY = 'nahal-tribe', en = (() => { try { return localStorage.getItem('ninjahump.lang') === 'en'; } catch { return false; } })(), t = (he, e) => en ? e : he;
  // beat: seconds for one cycle of the beast's movement
  const CLANS = [
    { id: 'night', beast: 'whale', name: t('לילה', 'Night'), pet: t('לוויתן הירח', 'Moon Whale'), note: t('גל ענק מביא אליך את כל המטבעות', 'A giant wave brings you all the coins'), a: '#4a3fa8', b: '#1b1748', beat: 1.5 },
    { id: 'fire', beast: 'phoenix', name: t('אש', 'Fire'), pet: t('עוף החול', 'Phoenix'), note: t('יורה כדורי אש על כל האויבים שלפניך', 'Shoots fireballs at the enemies ahead'), a: '#ffb02c', b: '#8a1a14', beat: 0.9 },
    { id: 'forest', beast: 'turtle', name: t('יער', 'Forest'), pet: t('צב הכוכבים', 'Star Turtle'), note: t('שומר עליך: לא נופלים ולא נפגעים', 'Guards you: no falls and no harm'), a: '#7ac86a', b: '#1c4a34', beat: 1.6 },
    { id: 'snow', beast: 'tiger', name: t('שלג', 'Snow'), pet: t('נמר הברק', 'Lightning Tiger'), note: t('מזנק עם ברק מאויב לאויב', 'Leaps with lightning from enemy to enemy'), a: '#bfe8ff', b: '#2f7ab8', beat: 0.62 }
  ];
  let picked = '', box = null, end; const done = new Promise(ok => end = ok);
  try { picked = localStorage.getItem(KEY) || (JSON.parse(localStorage.getItem('nahal-bank') || '{}') || {}).tribe || ''; } catch { }
  if (!CLANS.some(c => c.id === picked)) picked = '';
  const api = { done, get open() { return !!box; }, get picked() { return picked; }, clan: id => CLANS.find(c => c.id === id), close: id => { if (id) picked = id; if (box) { box.remove(); box = null; document.querySelector('main').inert = false; } end(picked); } };
  if (picked) { end(picked); return api; }

  const style = document.createElement('style'); style.textContent = `
#tribe{position:fixed;inset:0;height:var(--page,100%);z-index:50;display:flex;flex-direction:column;overflow:hidden;background:#17152e;color:#fff;font:700 16px/1.35 Rubik,Arial,sans-serif;touch-action:manipulation}
#tribe h2{flex:none;margin:0;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 8px;text-align:center;font:italic 900 clamp(23px,7.4vw,32px)/1.15 'Dela Gothic One',Rubik,sans-serif;-webkit-text-stroke:5px #17152e;paint-order:stroke fill;text-shadow:3px 3px 0 #e5342b}
#tribe .bands{flex:1;min-height:0;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom,0px)}
#tribe .band{--s:26px;position:relative;flex:1 1 0;min-height:0;margin-top:calc(8px - var(--s));overflow:hidden;clip-path:polygon(0 var(--s),100% 0,100% calc(100% - var(--s)),0 100%);background:var(--b);transition:flex-grow .38s cubic-bezier(.3,1.25,.5,1),filter .25s}
#tribe .band:nth-child(even){clip-path:polygon(0 0,100% var(--s),100% 100%,0 calc(100% - var(--s)))}
#tribe .band:first-child{margin-top:0;clip-path:polygon(0 0,100% 0,100% calc(100% - var(--s)),0 100%)}
#tribe .band:last-child{clip-path:polygon(0 0,100% var(--s),100% 100%,0 100%)}
#tribe .rays{position:absolute;inset:-60%;background:repeating-conic-gradient(from 0deg at 50% 50%,#ffffff26 0 5deg,#0000 5deg 13deg),radial-gradient(closest-side,var(--a),var(--b) 78%);animation:tribe-turn 40s linear infinite}
#tribe .tap{position:absolute;inset:0;z-index:3;width:100%;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#tribe .tap:focus-visible{outline:4px solid #ffe14a;outline-offset:-9px}
#tribe .art{position:absolute;pointer-events:none;background-size:400% 400%;opacity:0;transition:opacity .3s;animation:tribe-x calc(var(--t)/4) steps(4,jump-none) infinite,tribe-y var(--t) steps(4,jump-none) infinite}
#tribe .art.on{opacity:1}
#tribe .beast{--t:var(--beat);height:122%;aspect-ratio:440/340;top:-9%;left:52%;translate:-50% 0;filter:drop-shadow(0 6px 0 #17152e59)}
#tribe .ninja{--t:.6s;height:96%;aspect-ratio:250/330;bottom:3%;left:17%;translate:-50% 0;filter:drop-shadow(0 5px 0 #17152e66)}
#tribe .band:nth-child(even) .beast{left:44%;scale:-1 1}
#tribe .band:nth-child(even) .ninja{left:80%;scale:-1 1}
#tribe .name{position:absolute;z-index:2;right:12px;bottom:34px;pointer-events:none;display:grid;padding:2px 12px 5px;border:3px solid #17152e;background:#ffe45c;color:#17152e;box-shadow:3px 3px 0 #17152e;text-align:start}
#tribe .band:nth-child(even) .name{right:auto;left:12px}
#tribe .name b{font:italic 900 21px/1.2 'Dela Gothic One',Rubik,sans-serif}
#tribe .name small{font-size:13px;line-height:1.2}
#tribe .more{position:absolute;z-index:4;inset:auto 0 30px;display:none;justify-items:center;gap:9px;padding:0 16px;pointer-events:none}
#tribe .more p{margin:0;padding:3px 12px;background:#17152e;font-size:15px;text-align:center}
#tribe .more button{pointer-events:auto;min-height:52px;padding:4px 28px 7px;border:4px solid #17152e;background:#e5342b;color:#fff;font:italic 900 22px/1.2 'Dela Gothic One',Rubik,sans-serif;box-shadow:4px 4px 0 #17152e;cursor:pointer;rotate:-1.5deg}
#tribe .more button:active{translate:2px 2px;box-shadow:2px 2px 0 #17152e}
#tribe .more button:focus-visible{outline:4px solid #ffe14a}
#tribe .sel .band:not(.on){flex-grow:.62;filter:brightness(.62) saturate(.8)}
#tribe .sel .band.on{flex-grow:2.9}
#tribe .on .more{display:grid;animation:tribe-in .3s .12s backwards}
/* Up close the beast looks away from the ninja, who would hide its face */
#tribe .on .beast{height:88%;top:-1%;scale:-1 1}#tribe .band.on:nth-child(even) .beast{scale:1 1}
#tribe .on .ninja{height:66%;bottom:29%}
#tribe .on .name{bottom:auto;top:32px}
#tribe .sel .band:not(.on) .name{bottom:calc(50% - 15px)}#tribe .sel .band:not(.on) .name small{display:none}
#tribe.won h2,#tribe.won .more{display:none}
#tribe.won .band:not(.on){flex-grow:0;margin:0}
#tribe.won .band.on{clip-path:none;margin:0}
#tribe.won .on .beast{height:min(70%,96vw);top:12%;left:50%;animation-duration:calc(var(--t)/4),var(--t);transition:height .4s}
#tribe.won .on .ninja{height:44%;bottom:12%;left:50%}
#tribe.won .on .name{top:calc(24px + env(safe-area-inset-top,0px));inset-inline:0;margin:auto;width:fit-content;text-align:center;scale:1.35}
#tribe.won:after{content:"";position:absolute;inset:0;z-index:9;background:#fff;animation:tribe-flash .5s both;pointer-events:none}
#tribe.out{opacity:0;transition:opacity .3s}
@keyframes tribe-x{from{background-position-x:0}to{background-position-x:100%}}
@keyframes tribe-y{from{background-position-y:0}to{background-position-y:100%}}
@keyframes tribe-turn{to{rotate:360deg}}
@keyframes tribe-in{from{opacity:0;transform:translateY(16px)}}
@keyframes tribe-flash{to{opacity:0}}
@media (orientation:landscape) and (min-aspect-ratio:1){#tribe .bands{flex-direction:row}#tribe .band,#tribe .band:nth-child(n){clip-path:none;margin:0;border-inline-end:6px solid #17152e}#tribe .band .beast,#tribe .band:nth-child(even) .beast{height:min(80%,24vw);top:4%;left:50%}#tribe .band .ninja,#tribe .band:nth-child(even) .ninja{height:min(56%,24vw);bottom:16%;left:50%}#tribe .on .more{inset-block-end:12px}#tribe .on .ninja{bottom:30%!important}}
@media (prefers-reduced-motion:reduce){#tribe *,#tribe:after{animation:none!important;transition:none!important}#tribe.won:after{display:none}}`;
  document.head.append(style);
  box = document.createElement('div'); box.id = 'tribe'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'tribe-title');
  box.innerHTML = `<h2 id="tribe-title">${t('בחר את השבט שלך', 'Choose your clan')}</h2><div class="bands">${CLANS.map(c => `<div class="band" data-id="${c.id}" style="--a:${c.a};--b:${c.b};--beat:${c.beat}s"><i class="rays"></i><i class="art beast"></i><i class="art ninja"></i>
    <button class="tap" aria-expanded="false" aria-label="${t('שבט ' + c.name, c.name + ' clan')}, ${c.pet}. ${c.note}"></button><div class="name"><b>${c.name}</b><small>${c.pet}</small></div><div class="more"><p>${c.note}</p><button class="join">${t('הצטרף לשבט', 'Join the clan')}</button></div></div>`).join('')}</div>`;
  document.body.append(box); document.querySelector('main').inert = true;
  // A picture shows up once all of it is here. After a failure the names and the colours are enough to choose by
  for (const band of box.querySelectorAll('.band')) { const c = api.clan(band.dataset.id); for (const [k, name] of [['ninja', c.id], ['beast', c.beast]]) { const el = band.querySelector('.' + k), img = new Image(), src = `menu/tribe-${name}.webp`; img.onload = () => { el.style.backgroundImage = `url(${src})`; el.classList.add('on'); }; img.src = src; } }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, sound = n => { try { self.game?.audio.sfx(n); } catch { } };
  box.addEventListener('click', e => {
    const band = e.target.closest('.band'); if (!band || picked) return;
    if (!e.target.closest('.join')) { box.querySelector('.bands').classList.add('sel'); for (const b of box.querySelectorAll('.band')) { b.classList.toggle('on', b === band); b.querySelector('.tap').setAttribute('aria-expanded', b === band); } return sound('swap'); }
    picked = band.dataset.id; try { localStorage.setItem(KEY, picked); } catch { }
    band.querySelector('.name b').textContent = t('שבט ' + api.clan(picked).name + '!', api.clan(picked).name + ' clan!'); box.classList.add('won'); sound('roar'); try { navigator.vibrate?.([30, 30, 80]); } catch { }
    setTimeout(() => { box?.classList.add('out'); setTimeout(() => api.close(), calm ? 0 : 300); }, 1500);
  });
  // The keys belong to this screen while it is open, not to the game behind it
  for (const type of ['keydown', 'keyup']) addEventListener(type, e => { if (box) e.stopImmediatePropagation(); }, true);
  return api;
})();
