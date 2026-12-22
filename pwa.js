// Installing to the home screen, offline play, and keeping the phone awake during a game.
export function setupPwa({ T, button, message }) {
  const standalone = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let prompt = null;
  // iPhone has no install dialog, so the button explains how to do it by hand
  button.hidden = standalone || !ios;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; button.hidden = false; });
  addEventListener('appinstalled', () => { button.hidden = true; });
  button.onclick = async () => {
    if (!prompt) { message.textContent = T('להתקנה: לחץ על כפתור השיתוף של הדפדפן ואז ״הוסף למסך הבית״.'); return; }
    prompt.prompt(); await prompt.userChoice; prompt = null; button.hidden = true;
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(e => console.warn(e));
  }

  let lock = null;
  const awake = async () => { try { if (!lock && navigator.wakeLock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.onrelease = () => { lock = null; }; } } catch { } };
  addEventListener('pointerup', awake);
}

export const buzz = pattern => { try { navigator.vibrate?.(pattern); } catch { } };
