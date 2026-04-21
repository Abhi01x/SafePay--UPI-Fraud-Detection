const ctx = () => new (window.AudioContext || window.webkitAudioContext)();

function haptic(pattern) {
  try { navigator.vibrate?.(pattern); } catch {}
}

export function playSuccess() {
  haptic([80]);  // short buzz
  try {
    const a = ctx();
    [0, 0.15].forEach((delay, i) => {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.value = i === 0 ? 660 : 880;
      g.gain.setValueAtTime(0.3, a.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.01, a.currentTime + delay + 0.4);
      o.connect(g).connect(a.destination);
      o.start(a.currentTime + delay);
      o.stop(a.currentTime + delay + 0.4);
    });
  } catch {}
}

export function playFailed() {
  haptic([100, 80, 100]);  // double buzz
  try {
    const a = ctx();
    [0, 0.18].forEach((delay, i) => {
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'square';
      o.frequency.value = i === 0 ? 400 : 280;
      g.gain.setValueAtTime(0.2, a.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(0.01, a.currentTime + delay + 0.35);
      o.connect(g).connect(a.destination);
      o.start(a.currentTime + delay);
      o.stop(a.currentTime + delay + 0.35);
    });
  } catch {}
}
