// Installing to the home screen, offline play, and keeping the phone awake during a game.
// The iPhone app (ios/) listens here. On the website this is empty
const app = self.webkit?.messageHandlers?.riverblade;

export function setupPwa({ T, button, message }) {
  const standalone = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let prompt = null;
  // iPhone has no install dialog, so the button explains how to do it by hand
  button.hidden = !!app || standalone || !ios;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; button.hidden = false; });
  addEventListener('appinstalled', () => { button.hidden = true; });
  button.onclick = async () => {
    if (!prompt) { message.textContent = T('להתקנה: לחץ על כפתור השיתוף של הדפדפן ואז ״הוסף למסך הבית״.'); return; }
    prompt.prompt(); await prompt.userChoice; prompt = null; button.hidden = true;
  };

  let lock = null;
  const awake = async () => { try { if (!lock && navigator.wakeLock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; } } catch { } };
  addEventListener('pointerup', awake);
}

// Saves the game on the device once it is up, so that this does not compete with the first load.
// idle: is it fine to load the page again? A new version shows up at once, unless the player already touched something.
// Then it waits for the next quiet moment: the function returned here is called on each return to the home page,
// and coming back to a game that was left open in the background counts as well
export function goOffline(idle) {
  const sw = navigator.serviceWorker; if (!sw) return () => { }; let touched = false;
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { touched = true; }, { once: true, capture: true });
  const show = () => { if (!touched && idle()) self.renew(); }; show();
  // The new worker takes over first and clears the old copy a moment later
  sw.addEventListener('controllerchange', () => { show(); sw.controller?.addEventListener('statechange', show); });
  // Registering the same file again does not look for a new version, so ask for it
  const look = () => sw.register('./sw.js').then(r => r?.update()).catch(e => console.warn(e)), calm = () => { if (idle()) self.renew(); };
  setTimeout(look, 2500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { touched = false; calm(); look(); } });
  return calm;
}

export const buzz = pattern => { try { if (app) app.postMessage({ buzz: pattern }); else navigator.vibrate?.(pattern); } catch { } };
