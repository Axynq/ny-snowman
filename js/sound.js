// Звуки синтезируются на лету, поэтому аудиофайлы не нужны.
const Sound = (() => {
  let ctx, out, crunch, muted = false;
  try { muted = localStorage.getItem('snowman-muted') === '1'; } catch {}

  // Браузер разрешает звук только после касания.
  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ctx.destination);
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.12 ? 1 : 0.25);
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 900; lp.Q.value = 0.8;
      crunch = ctx.createGain(); crunch.gain.value = 0;
      src.connect(lp).connect(crunch).connect(out); src.start();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function note(f, at = 0, len = 0.25, vol = 0.25, type = 'triangle', to = f) {
    if (!ctx) return;
    const t = ctx.currentTime + at, o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(v).connect(out); o.start(t); o.stop(t + len + 0.02);
  }

  return {
    unlock,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      if (out) out.gain.value = muted ? 0 : 0.5;
      try { localStorage.setItem('snowman-muted', muted ? '1' : '0'); } catch {}
    },
    roll(v) { if (crunch) crunch.gain.setTargetAtTime(Math.min(0.5, v), ctx.currentTime, 0.05); },
    pop(i = 0) { note(420 * 1.12 ** i, 0, 0.16, 0.3, 'sine', 760 * 1.12 ** i); },
    thump() { note(150, 0, 0.22, 0.6, 'sine', 55); },
    ding() { note(1046, 0, 0.3, 0.2); note(1568, 0.07, 0.35, 0.16); },
    hit() { note(320, 0, 0.35, 0.25, 'sawtooth', 90); },
    // «Jingle Bells», припев (народное достояние)
    jingle() {
      const s = 0.2;
      [[659, 0], [659, 1], [659, 2], [659, 4], [659, 5], [659, 6], [659, 8], [784, 9], [523, 10], [587, 11.5], [659, 12]]
        .forEach(([f, b]) => { note(f, b * s, 0.4, 0.22); note(f * 2, b * s, 0.25, 0.07, 'sine'); });
    },
  };
})();
