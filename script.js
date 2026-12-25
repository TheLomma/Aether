// Aether – Mystisches Pendel
// Nutzt den Kompass des Geräts, zeigt aber zunächst keine konkrete Richtung.

let isActive = false;
let targetDirection = 0; // 0=N, 90=E, 180=S, 270=W
let currentHeading = 0;
let permissionGranted = false;
let logoTapCount = 0;
let logoTapTimer = null;

const pendulum = document.getElementById('pendulum');
const bob = document.getElementById('bob');
const logo = document.getElementById('logo');
const hint = document.getElementById('hint');

// --- Kompass-Heading ermitteln (iOS + Android) ---
function getHeading(event) {
  if (event.webkitCompassHeading != null && !isNaN(event.webkitCompassHeading)) {
    return event.webkitCompassHeading; // iOS: bereits korrekter Heading 0-360
  }
  if (event.alpha == null) return currentHeading;

  // Android / Standard: absolute alpha
  if (event.absolute) {
    return (360 - event.alpha) % 360;
  }

  // Fallback
  return (360 - event.alpha) % 360;
}

function onOrientation(event) {
  currentHeading = getHeading(event);
  if (isActive) {
    updatePendulum();
  }
}

function updatePendulum() {
  // Der Pendel soll relativ zum Bildschirm so rotieren,
  // dass der Bob in Richtung der gewählten Himmelsrichtung zeigt.
  // CSS rotate ist im Uhrzeigersinn positiv.
  let angle = (targetDirection - currentHeading + 360) % 360;
  // Optionaler Feintuning-Offset falls nötig (hier 0)
  pendulum.style.transform = `rotate(${angle}deg)`;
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
    // Android oder ältere Geräte
    permissionGranted = true;
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    return true;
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
  pendulum.classList.remove('idle');
  bob.classList.add('active');
  updatePendulum();
}

// --- Reset ---
function reset() {
  isActive = false;
  targetDirection = 0;
  pendulum.classList.add('idle');
  pendulum.style.transform = '';
  bob.classList.remove('active');
  showHint('zurückgesetzt');
}

function showHint(text) {
  hint.textContent = text;
  hint.classList.add('show');
  setTimeout(() => hint.classList.remove('show'), 1400);
}

// --- Touch / Klick Handling ---
function handlePointer(e) {
  // Zwei-Finger-Tap = Reset
  if (e.touches && e.touches.length >= 2) {
    reset();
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

  // Mitte tippen → aktivieren
  if (dist < Math.min(w, h) * 0.28) {
    activate();
    return;
  }

  // Ränder tippen → Richtung festlegen (unauffällig)
  const margin = Math.min(w, h) * 0.22;
  if (y < margin) {
    targetDirection = 0; // Norden
  } else if (y > h - margin) {
    targetDirection = 180; // Süden
  } else if (x < margin) {
    targetDirection = 270; // Westen
  } else if (x > w - margin) {
    targetDirection = 90; // Osten
  }

  // Wenn schon aktiv, sofort aktualisieren
  if (isActive) {
    updatePendulum();
  }
}

// Logo 5x tippen = Reset mit Hinweis
logo.addEventListener('click', (e) => {
  e.stopPropagation();
  logoTapCount++;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 2000);

  if (logoTapCount >= 5) {
    logoTapCount = 0;
    reset();
  }
});

// Events
document.addEventListener('touchstart', handlePointer, { passive: true });
document.addEventListener('click', handlePointer);

// Startzustand
pendulum.classList.add('idle');

// Optional: Service Worker registrieren für bessere PWA-Erfahrung
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
