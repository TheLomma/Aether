// Aether – Mystischer Zeiger
// Nutzt den Kompass des Geräts, zeigt aber zunächst keine konkrete Richtung.

let isActive = false;
let targetDirection = 0; // 0=N, 90=E, 180=S, 270=W
let currentHeading = 0;
let permissionGranted = false;
let logoTapCount = 0;
let logoTapTimer = null;
let lastTapTime = 0;
let searching = false;

const pointer = document.getElementById('pointer');
const logo = document.getElementById('logo');
const hint = document.getElementById('hint');

// Letzte Richtung laden
if (localStorage.getItem('aetherDirection')) {
  targetDirection = parseInt(localStorage.getItem('aetherDirection'), 10) || 0;
}

function saveDirection() {
  localStorage.setItem('aetherDirection', targetDirection);
}

// --- Kompass-Heading ermitteln (iOS + Android) ---
function getHeading(event) {
  if (event.webkitCompassHeading != null && !isNaN(event.webkitCompassHeading)) {
    return event.webkitCompassHeading;
  }
  if (event.alpha == null) return currentHeading;
  if (event.absolute) {
    return (360 - event.alpha) % 360;
  }
  return (360 - event.alpha) % 360;
}

function onOrientation(event) {
  currentHeading = getHeading(event);
  if (isActive && !searching) {
    updatePointer();
  }
}

let offset = 0; // manueller Kalibrierungs-Offset in Grad

// Offset laden
if (localStorage.getItem('aetherOffset')) {
  offset = parseFloat(localStorage.getItem('aetherOffset')) || 0;
}

function saveOffset() {
  localStorage.setItem('aetherOffset', offset);
}

function updatePointer() {
  let angle = (targetDirection - currentHeading + offset + 360) % 360;
  pointer.style.transform = `rotate(${angle}deg)`;
}

// Dezente Bestätigung
function subtleConfirm() {
  pointer.style.filter = 'drop-shadow(0 0 22px rgba(201, 168, 108, 0.8))';
  setTimeout(() => {
    if (isActive) {
      pointer.style.filter = 'drop-shadow(0 0 16px rgba(201, 168, 108, 0.55))';
    } else {
      pointer.style.filter = 'drop-shadow(0 0 10px rgba(201, 168, 108, 0.35))';
    }
  }, 350);
}

// --- Berechtigung anfordern (iOS) ---
async function requestPermission() {
  if (permissionGranted) return true;

  if (typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const response = await DeviceOrientationEvent.requestPermission();
      if (response === 'granted') {
        permissionGranted = true;
        window.addEventListener('deviceorientationabsolute', onOrientation, true);
        window.addEventListener('deviceorientation', onOrientation, true);
        return true;
      }
    } catch (e) {
      console.warn('Permission denied or error', e);
    }
    return false;
  } else {
    permissionGranted = true;
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    return true;
  }
}

// Suchen-Animation mit Nachschwingen und Partikeln
async function searchAnimation() {
  searching = true;
  pointer.classList.remove('idle');
  document.getElementById('particles').classList.add('show');
  document.getElementById('bg-glow').classList.add('active');
  document.getElementById('pivot').classList.add('active');

  const start = performance.now();
  const searchDuration = 1400;
  const settleDuration = 1000;
  const startAngle = -35;
  const targetAngle = (targetDirection - currentHeading + offset + 360) % 360;

  function step(now) {
    const elapsed = now - start;
    let angle;

    if (elapsed < searchDuration) {
      const t = elapsed / searchDuration;
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      angle = startAngle + (targetAngle - startAngle) * ease;
    } else if (elapsed < searchDuration + settleDuration) {
      const t = (elapsed - searchDuration) / settleDuration;
      // weicheres Federn
      const overshoot = Math.sin(t * Math.PI * 1.8) * (1 - t) * 6.5;
      angle = targetAngle + overshoot;
    } else {
      searching = false;
      document.getElementById('particles').classList.remove('show');
      updatePointer();
      return;
    }

    pointer.style.transform = `rotate(${angle}deg)`;
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function spawnParticles() {
  const container = document.getElementById('particles');
  container.innerHTML = '';
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = (40 + Math.random() * 20) + '%';
    p.style.top = (35 + Math.random() * 30) + '%';
    p.style.animationDelay = (Math.random() * 2) + 's';
    p.style.animationDuration = (3 + Math.random() * 2) + 's';
    container.appendChild(p);
  }
}

// --- Aktivieren ---
async function activate() {
  if (isActive) return;

  const ok = await requestPermission();
  if (!ok) {
    showHint('Berechtigung benötigt');
    return;
  }

  isActive = true;
  pointer.classList.add('active');
  spawnParticles();
  resetInactivityTimer();

  if (settings.delay > 0) {
    showHint(settings.delay + 's');
    await new Promise(r => setTimeout(r, settings.delay * 1000));
  }

  if (settings.sound) {
    try { new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=').play().catch(()=>{}); } catch(e) {}
  }

  await searchAnimation();
}

// --- Toggle (Doppel-Tipp) ---
function toggleActive() {
  if (isActive) {
    isActive = false;
    pointer.classList.add('idle');
    pointer.classList.remove('active');
    pointer.style.transform = '';
  } else {
    activate();
  }
}

// --- Reset ---
// --- Inaktivitäts-Timer (1 Minute) ---
let inactivityTimer = null;

function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  if (isActive) {
    inactivityTimer = setTimeout(() => {
      reset();
      showHint('zurückgesetzt');
    }, 60000); // 1 Minute
  }
}

function reset() {
  isActive = false;
  targetDirection = 0;
  saveDirection();
  pointer.classList.add('idle');
  pointer.classList.remove('active');
  pointer.style.transform = '';
  document.getElementById('bg-glow').classList.remove('active');
  document.getElementById('pivot').classList.remove('active');
  document.getElementById('particles').classList.remove('show');
  clearTimeout(inactivityTimer);
  showHint('zurückgesetzt');
}

function showHint(text) {
  hint.textContent = text;
  hint.classList.add('show');
  setTimeout(() => hint.classList.remove('show'), 1400);
}

function showStatus() {
  const dirs = {0: 'N', 90: 'O', 180: 'S', 270: 'W'};
  showHint(dirs[targetDirection] || 'N');
}

// --- Hard Reset ---
let hardResetTapCount = 0;
let hardResetTimer = null;

async function hardReset() {
  showHint('neu geladen');
  if ('serviceWorker' in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations();
    for (const reg of regs) {
      await reg.unregister();
    }
  }
  if ('caches' in window) {
    const names = await caches.keys();
    for (const name of names) {
      await caches.delete(name);
    }
  }
  setTimeout(() => {
    window.location.reload(true);
  }, 400);
}

function handlePointer(e) {
  // Zwei- oder Drei-Finger-Tap = Reset
  if (e.touches && e.touches.length >= 2) {
    reset();
    return;
  }

  // Aktivität zurücksetzen
  resetInactivityTimer();

  hardResetTapCount++;
  clearTimeout(hardResetTimer);
  hardResetTimer = setTimeout(() => { hardResetTapCount = 0; }, 3500);
  if (hardResetTapCount >= 10) {
    hardResetTapCount = 0;
    hardReset();
    return;
  }

  const touch = e.touches ? e.touches[0] : e;
  const x = touch.clientX;
  const y = touch.clientY;
  const w = window.innerWidth;
  const h = window.innerHeight;

  const centerX = w / 2;
  const centerY = h / 2;
  const dist = Math.hypot(x - centerX, y - centerY);

  // Mitte
  if (dist < Math.min(w, h) * 0.28) {
    const now = Date.now();
    if (now - lastTapTime < 400) {
      // Doppel-Tipp
      toggleActive();
      lastTapTime = 0;
    } else {
      lastTapTime = now;
      setTimeout(() => {
        if (lastTapTime === now) {
          activate();
        }
      }, 400);
    }
    return;
  }

  // Ränder → Richtung + dezente Bestätigung
  const margin = Math.min(w, h) * 0.22;
  let changed = false;
  if (y < margin) {
    targetDirection = 0;
    changed = true;
  } else if (y > h - margin) {
    targetDirection = 180;
    changed = true;
  } else if (x < margin) {
    targetDirection = 270;
    changed = true;
  } else if (x > w - margin) {
    targetDirection = 90;
    changed = true;
  }

  if (changed) {
    saveDirection();
    subtleConfirm();
    if (isActive) {
      updatePointer();
    }
  }
}

// --- Einstellungen ---
let settings = {
  rotation: 1,
  timeout: 30,
  sway: 3,
  delay: 0,
  sound: false,
  fullscreen: false,
  pivot: 'default'
};

function loadSettings() {
  const saved = localStorage.getItem('aetherSettings');
  if (saved) {
    try { settings = { ...settings, ...JSON.parse(saved) }; } catch(e) {}
  }
  applySettings();
}

function saveSettings() {
  localStorage.setItem('aetherSettings', JSON.stringify(settings));
}

function applySettings() {
  inactivityTimeout = settings.timeout * 1000;
  const pivot = document.getElementById('pivot');
  pivot.className = settings.pivot === 'default' ? '' : settings.pivot;
  if (settings.fullscreen && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

function openSettings() {
  document.getElementById('settings').classList.remove('hidden');
  document.getElementById('setRotation').value = settings.rotation;
  document.getElementById('setTimeout').value = settings.timeout;
  document.getElementById('setSway').value = settings.sway;
  document.getElementById('setDelay').value = settings.delay;
  document.getElementById('setSound').checked = settings.sound;
  document.getElementById('setFullscreen').checked = settings.fullscreen;
  document.getElementById('setPivot').value = settings.pivot;
}

function closeSettings() {
  settings.rotation = parseFloat(document.getElementById('setRotation').value);
  settings.timeout = parseInt(document.getElementById('setTimeout').value, 10);
  settings.sway = parseInt(document.getElementById('setSway').value, 10);
  settings.delay = parseInt(document.getElementById('setDelay').value, 10);
  settings.sound = document.getElementById('setSound').checked;
  settings.fullscreen = document.getElementById('setFullscreen').checked;
  settings.pivot = document.getElementById('setPivot').value;
  saveSettings();
  applySettings();
  document.getElementById('settings').classList.add('hidden');
}

document.getElementById('closeSettings').addEventListener('click', closeSettings);

// Logo 4x = Einstellungen
logo.addEventListener('click', (e) => {
  e.stopPropagation();
  logoTapCount++;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 2000);

  if (logoTapCount >= 7) {
    logoTapCount = 0;
    offset = (currentHeading - targetDirection + 360) % 360;
    saveOffset();
    showHint('kalibriert');
    if (isActive) updatePointer();
  } else if (logoTapCount >= 5) {
    logoTapCount = 0;
    reset();
  } else if (logoTapCount === 4) {
    openSettings();
  } else if (logoTapCount === 3) {
    showStatus();
  }
});

document.addEventListener('touchstart', handlePointer, { passive: true });
document.addEventListener('click', handlePointer);

pointer.classList.add('idle');
loadSettings();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
