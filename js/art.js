// Усе малювання. Функції отримують контекст g і нічого не знають про етапи гри.
const Art = (() => {
  const TAU = Math.PI * 2;
  const INK = '#17324a';
  const R = Logic.BALLS.map((b) => b.r);

  const HATS = ['Циліндр', 'Ковпак', 'Відро', 'Вушанка'];
  const SCARVES = [
    { name: 'Червоний', a: '#d92f3a', b: '#fff1e6' },
    { name: 'Зелений', a: '#1f8a5b', b: '#ffd166' },
    { name: 'Синій', a: '#2456b8', b: '#bfe3ff' },
    { name: 'Рожевий', a: '#ff7a9c', b: '#fff1e6' },
  ];
  const NOSES = ['Морквина', 'Шишка', 'Льодяник'];

  // Повторювана «випадковість», щоб сцена не стрибала під час перемальовування.
  function seeded(s) {
    return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }

  function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); }
  function ellipse(g, x, y, a, b, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, TAU); }

  // ---------- Сцена ----------
  function hill(g, w, y, amp, seed, color, bottom) {
    const rnd = seeded(seed), n = 5, step = w / n;
    g.fillStyle = color;
    g.beginPath(); g.moveTo(0, bottom); g.lineTo(0, y);
    let py = y;
    for (let i = 0; i < n; i++) {
      const ny = y + (rnd() - 0.5) * amp;
      g.bezierCurveTo((i + 0.5) * step, py - amp * 0.5, (i + 0.5) * step, ny - amp * 0.4, (i + 1) * step, ny);
      py = ny;
    }
    g.lineTo(w, bottom); g.fill();
  }

  function fir(g, x, y, s, body, shade, snow) {
    g.fillStyle = '#5a3d33'; g.fillRect(x - s * 0.05, y - s * 0.12, s * 0.1, s * 0.13);
    for (let i = 0; i < 3; i++) {
      const by = y - s * (0.08 + i * 0.27), ww = s * (0.36 - i * 0.085), hh = s * 0.42;
      const tier = () => {
        g.beginPath(); g.moveTo(x, by - hh);
        g.quadraticCurveTo(x + ww * 0.35, by - hh * 0.35, x + ww, by);
        g.quadraticCurveTo(x, by + s * 0.07, x - ww, by);
        g.quadraticCurveTo(x - ww * 0.35, by - hh * 0.35, x, by - hh);
      };
      g.fillStyle = body; tier(); g.fill();
      g.save(); tier(); g.clip();
      g.fillStyle = shade; g.fillRect(x + ww * 0.12, by - hh, ww, hh * 1.3);
      g.fillStyle = snow;
      g.beginPath(); g.moveTo(x, by - hh);
      g.quadraticCurveTo(x - ww * 0.35, by - hh * 0.35, x - ww, by);
      g.quadraticCurveTo(x - ww * 0.3, by - hh * 0.22, x + ww * 0.1, by - hh * 0.6); g.fill();
      g.restore();
    }
  }

  function house(g, x, y, s, wall) {
    const w = s, h = s * 0.55;
    g.fillStyle = wall; g.fillRect(x, y - h, w, h);
    g.fillStyle = 'rgba(20,40,70,.25)'; g.fillRect(x + w * 0.66, y - h, w * 0.34, h);
    g.fillStyle = '#74493f'; g.fillRect(x + w * 0.68, y - h - s * 0.5, s * 0.13, s * 0.35);
    g.fillStyle = '#f4fbff'; g.fillRect(x + w * 0.66, y - h - s * 0.54, s * 0.17, s * 0.07);
    g.beginPath(); g.moveTo(x - s * 0.1, y - h + s * 0.03);
    g.quadraticCurveTo(x + w * 0.3, y - h - s * 0.2, x + w * 0.5, y - h - s * 0.5);
    g.quadraticCurveTo(x + w * 0.7, y - h - s * 0.2, x + w + s * 0.1, y - h + s * 0.03);
    g.closePath(); g.fill();
    g.fillStyle = '#ffd98a';
    for (const k of [0.14, 0.58]) g.fillRect(x + w * k, y - h * 0.72, w * 0.24, h * 0.4);
    g.fillStyle = wall;
    for (const k of [0.25, 0.69]) g.fillRect(x + w * k, y - h * 0.72, w * 0.025, h * 0.4);
  }

  // Ялинка з гірляндою: сцена знає її місце, щоб вогники могли блимати окремо.
  function treeSpot(w, hor) {
    const s = hor * (w < 700 ? 0.53 : 0.85);
    return { x: w * 0.85, y: hor + s * 0.13, s };
  }

  function scene(g, w, h, hor) {
    const rnd = seeded(77);
    const sky = g.createLinearGradient(0, 0, 0, hor);
    sky.addColorStop(0, '#0f3b5f'); sky.addColorStop(0.6, '#3b86a8'); sky.addColorStop(1, '#ffc9b3');
    g.fillStyle = sky; g.fillRect(0, 0, w, hor + 40);
    g.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.25 + rnd() * 0.7;
      circle(g, rnd() * w, rnd() * hor * 0.6, 0.5 + rnd() * 1.2); g.fill();
    }
    g.globalAlpha = 1;
    const mr = Math.min(34, hor * 0.13), mx = w * 0.16, my = hor * (w < 700 ? 0.69 : 0.5);
    const glow = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 4);
    glow.addColorStop(0, 'rgba(255,244,220,.5)'); glow.addColorStop(1, 'rgba(255,244,220,0)');
    g.fillStyle = glow; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    g.fillStyle = '#fff6e0'; circle(g, mx, my, mr); g.fill();
    g.fillStyle = '#f0dfc4';
    for (const [a, b, c] of [[-0.3, -0.2, 0.2], [0.35, 0.25, 0.26], [-0.1, 0.5, 0.13]]) { circle(g, mx + a * mr, my + b * mr, c * mr); g.fill(); }

    hill(g, w, hor - hor * 0.16, hor * 0.3, 5, '#a9cbd8', hor + 40);
    hill(g, w, hor - hor * 0.05, hor * 0.18, 13, '#c4dfe9', hor + 40);
    const step = Math.max(24, hor * 0.13);
    for (let x = -10; x < w + 20; x += step * (0.7 + rnd() * 0.7))
      fir(g, x, hor + 5 + rnd() * 5, hor * (0.18 + rnd() * 0.14), '#3f7f86', '#2f6a75', '#dcf0f6');
    const hs = Math.min(hor * 0.24, 62);
    house(g, w * 0.3, hor + 7, hs, '#c65a4c');
    house(g, w * 0.3 + hs * 1.5, hor + 9, hs * 0.85, '#e0a05a');
    if (w > 700) house(g, w * 0.6, hor + 8, hs * 0.95, '#4c8fa5');

    const snow = g.createLinearGradient(0, hor, 0, h);
    snow.addColorStop(0, '#d5ebf4'); snow.addColorStop(0.25, '#f2fafd'); snow.addColorStop(1, '#e2f1f8');
    g.fillStyle = snow;
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, hor + 4);
    g.bezierCurveTo(w * 0.3, hor - 6, w * 0.6, hor + 14, w, hor); g.lineTo(w, h); g.fill();
    g.fillStyle = '#c3deea';
    for (let i = 0; i < 46; i++) { ellipse(g, rnd() * w, hor + 24 + rnd() * (h - hor), 3 + rnd() * 9, 1.2); g.fill(); }

    const t = treeSpot(w, hor);
    g.fillStyle = 'rgba(80,130,165,.35)'; ellipse(g, t.x + t.s * 0.14, t.y, t.s * 0.45, t.s * 0.06); g.fill();
    fir(g, t.x, t.y, t.s, '#1f7a5a', '#155f4b', '#f4fbff');
  }

  function garland(g, w, hor, time) {
    const t = treeSpot(w, hor), cols = ['#ff5a5f', '#ffd166', '#8fd8ff', '#ff9ec0'];
    let n = 0;
    for (let i = 0; i < 3; i++) for (let k = -2 + (i > 1); k <= 2 - (i > 1); k++) {
      const ww = t.s * (0.36 - i * 0.085) * 0.72;
      g.globalAlpha = 0.55 + 0.45 * Math.sin(time * 2.4 + n * 1.9);
      g.fillStyle = cols[n++ % 4];
      circle(g, t.x + k / 2 * ww, t.y - t.s * (0.13 + i * 0.27) + (2 - Math.abs(k)) * t.s * 0.015, t.s * 0.021); g.fill();
    }
    g.globalAlpha = 1;
    star(g, t.x, t.y - t.s * 1.04, t.s * 0.075, '#ffd166');
  }

  function star(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath(); g.fill();
  }

  // ---------- Снігова куля ----------
  function makeDents() {
    const rnd = seeded(4242);
    return Array.from({ length: 54 }, () => {
      const z = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - z * z);
      return { x: Math.cos(a) * q, y: Math.sin(a) * q, z, s: 0.06 + rnd() * 0.1 };
    });
  }

  // Повертає вм'ятинки так, ніби куля прокотилася на (dx, dy).
  function rollDents(dents, dx, dy, r) {
    const d = Math.hypot(dx, dy); if (d < 1e-4) return;
    const ax = -dy / d, ay = dx / d, c = Math.cos(d / r), s = Math.sin(d / r);
    for (const p of dents) {
      const dot = (ax * p.x + ay * p.y) * (1 - c), { x, y, z } = p;
      p.x = x * c + ay * z * s + ax * dot;
      p.y = y * c - ax * z * s + ay * dot;
      p.z = z * c + (ax * y - ay * x) * s;
    }
  }

  function ball(g, x, y, r, dents) {
    const f = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r);
    f.addColorStop(0, '#ffffff'); f.addColorStop(0.5, '#edf7fc'); f.addColorStop(0.85, '#bcdaea'); f.addColorStop(1, '#a3c8dd');
    g.fillStyle = f; circle(g, x, y, r); g.fill();
    if (!dents) return;
    for (const p of dents) {
      if (p.z < 0.08) continue;
      const a = Math.atan2(p.y, p.x), px = x + p.x * r * 0.95, py = y + p.y * r * 0.95;
      g.globalAlpha = Math.min(1, p.z * 1.6) * 0.55;
      g.fillStyle = '#9fc4d9'; ellipse(g, px, py, p.s * r * p.z, p.s * r, a); g.fill();
      g.fillStyle = '#fff'; ellipse(g, px + r * 0.025, py + r * 0.03, p.s * r * p.z * 0.75, p.s * r * 0.75, a); g.fill();
    }
    g.globalAlpha = 1;
  }

  function shadow(g, x, y, r) {
    g.fillStyle = 'rgba(70,125,165,.35)';
    ellipse(g, x + r * 0.28, y, r * 1.05, r * 0.26); g.fill();
  }

  // ---------- Одяг ----------
  function hat(g, kind) {
    // Початок координат — маківка, одиниця — одиниця розміру кулі.
    if (kind === 0) {
      g.fillStyle = '#22303f'; g.beginPath(); g.moveTo(-21, 4); g.lineTo(-24, -42); g.quadraticCurveTo(0, -48, 24, -42); g.lineTo(21, 4); g.fill();
      g.fillStyle = '#3c5166'; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-20, -41); g.lineTo(-13, -43); g.lineTo(-12, 3); g.fill();
      g.fillStyle = '#d92f3a'; g.beginPath(); g.moveTo(-22, -10); g.quadraticCurveTo(0, -4, 22, -10); g.lineTo(21.5, 2); g.quadraticCurveTo(0, 8, -21.5, 2); g.fill();
      g.fillStyle = '#22303f'; ellipse(g, 0, 5, 37, 7); g.fill();
      g.fillStyle = '#1f8a5b'; ellipse(g, 11, -5, 8, 3.5, -0.5); g.fill(); ellipse(g, 20, -7, 7, 3.2, 0.5); g.fill();
      g.fillStyle = '#ffd166'; circle(g, 15, -5, 3); g.fill();
    } else if (kind === 1) {
      g.fillStyle = '#d92f3a'; g.beginPath(); g.moveTo(-31, 8); g.bezierCurveTo(-26, -36, 8, -56, 42, -26); g.bezierCurveTo(26, -28, 28, -8, 31, 8); g.fill();
      g.fillStyle = '#ab1f31'; g.beginPath(); g.moveTo(12, 6); g.bezierCurveTo(16, -18, 22, -30, 42, -26); g.bezierCurveTo(26, -28, 28, -8, 31, 8); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-36, 1, 72, 15, 7.5); g.fill();
      g.fillStyle = '#cfe4ef'; g.beginPath(); g.roundRect(-30, 10, 62, 6, 3); g.fill();
      ball(g, 45, -21, 9);
    } else if (kind === 2) {
      g.save(); g.rotate(-0.12);
      const m = g.createLinearGradient(-30, 0, 30, 0);
      m.addColorStop(0, '#7f98a8'); m.addColorStop(0.3, '#dbe8ee'); m.addColorStop(1, '#6b8394');
      g.strokeStyle = '#5d7484'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 4, 32, 0.15, Math.PI - 0.15); g.stroke();
      g.fillStyle = m; g.beginPath(); g.moveTo(-32, 5); g.lineTo(-23, -38); g.quadraticCurveTo(0, -44, 23, -38); g.lineTo(32, 5); g.quadraticCurveTo(0, 14, -32, 5); g.fill();
      g.strokeStyle = 'rgba(50,75,95,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-29, -8); g.quadraticCurveTo(0, 0, 29, -8); g.stroke();
      g.restore();
    } else {
      g.fillStyle = '#5b3a2c'; g.beginPath(); g.moveTo(-31, 8); g.bezierCurveTo(-36, -36, 36, -36, 31, 8); g.fill();
      g.fillStyle = '#8a5b43';
      for (const s of [-1, 1]) { ellipse(g, s * 33, 23, 10, 20, s * -0.15); g.fill(); }
      g.beginPath(); g.roundRect(-34, -10, 68, 21, 10); g.fill();
      g.fillStyle = '#a87659'; g.beginPath(); g.roundRect(-30, -9, 60, 8, 4); g.fill();
      star(g, 0, 1, 7, '#d92f3a');
    }
  }

  function scarf(g, i, time) {
    // Початок координат — шия.
    const { a, b } = SCARVES[i], sway = Math.sin(time * 2.2) * 3;
    const tail = (x, len, sw) => {
      g.save(); g.translate(x, 6); g.rotate(-0.12 + sw * 0.02);
      g.fillStyle = a; g.beginPath(); g.roundRect(-8, 0, 17, len, 3); g.fill();
      g.fillStyle = b; g.fillRect(-8, len - 20, 17, 5); g.fillRect(-8, len - 11, 17, 5);
      g.strokeStyle = a; g.lineWidth = 2.4;
      for (let k = -6; k <= 7; k += 4.3) { g.beginPath(); g.moveTo(k, len - 1); g.lineTo(k, len + 6); g.stroke(); }
      g.restore();
    };
    tail(22, 40, sway); tail(14, 52, -sway);
    const band = () => { g.beginPath(); g.moveTo(-32, -8); g.quadraticCurveTo(0, 9, 32, -8); g.quadraticCurveTo(39, 2, 33, 10); g.quadraticCurveTo(0, 27, -33, 10); g.quadraticCurveTo(-39, 2, -32, -8); };
    g.fillStyle = a; band(); g.fill();
    g.save(); band(); g.clip();
    g.strokeStyle = b; g.lineWidth = 5;
    for (let x = -28; x < 40; x += 16) { g.beginPath(); g.moveTo(x - 3, -14); g.lineTo(x + 2, 28); g.stroke(); }
    g.fillStyle = 'rgba(20,30,60,.16)'; g.beginPath(); g.moveTo(-40, 8); g.quadraticCurveTo(0, 22, 40, 6); g.lineTo(40, 30); g.lineTo(-40, 30); g.fill();
    g.restore();
    g.fillStyle = a; g.beginPath(); g.roundRect(9, 0, 20, 19, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(11, 2, 8, 14, 4); g.fill();
  }

  function nose(g, kind) {
    if (kind === 0) {
      g.fillStyle = '#ff8a3c'; g.beginPath(); g.moveTo(-3, -6); g.quadraticCurveTo(12, -7, 34, 5); g.quadraticCurveTo(12, 9, -3, 7); g.quadraticCurveTo(-8, 0, -3, -6); g.fill();
      g.fillStyle = '#e06a25'; g.beginPath(); g.moveTo(-4, 4); g.quadraticCurveTo(12, 6, 34, 5); g.quadraticCurveTo(12, 9, -3, 7); g.fill();
      g.strokeStyle = '#c9581b'; g.lineWidth = 1.2;
      for (const x of [4, 11, 18]) { g.beginPath(); g.moveTo(x, -5 + x * 0.25); g.lineTo(x + 1, -1 + x * 0.2); g.stroke(); }
    } else if (kind === 1) {
      g.fillStyle = '#7b4a30'; ellipse(g, 2, 1, 9, 11); g.fill();
      g.fillStyle = '#a96d47';
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j % 2); i++) { ellipse(g, -3 + i * 5 + (j % 2) * 2.5, -5 + j * 6, 2.8, 2.2); g.fill(); }
    } else {
      g.fillStyle = '#e0353c'; circle(g, 1, 1, 9.5); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath();
      for (let a = 0; a < 11; a += 0.3) g.lineTo(1 + Math.cos(a) * a * 0.78, 1 + Math.sin(a) * a * 0.78);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.6)'; ellipse(g, -3, -4, 2.6, 1.6, -0.6); g.fill();
    }
  }

  function arm(g, side, lift) {
    g.save(); g.scale(side, 1); g.rotate(-lift);
    g.strokeStyle = '#6b4433'; g.lineCap = 'round';
    g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(26, -4, 52, -16); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(40, -11); g.lineTo(50, -30); g.moveTo(50, -15); g.lineTo(66, -12); g.moveTo(51, -15); g.lineTo(62, -28); g.stroke();
    g.restore();
  }

  // Центри трьох куль відносно точки, де стоїть сніговик.
  function centers(dx) {
    const y0 = -R[0] * 0.94, y1 = y0 - (R[0] + R[1]) * 0.8, y2 = y1 - (R[1] + R[2]) * 0.8;
    return [{ x: 0, y: y0 }, { x: dx[0], y: y1 }, { x: dx[0] + dx[1], y: y2 }];
  }

  const FULL = { eyes: 1, nose: 1, mouth: 1, buttons: 1, scarf: 1, hat: 1, arms: 1 };

  // man: {dx, hat, scarf, nose}; p: масштаб кожної деталі 0..1; o: {time, wave, blink}
  function snowman(g, man, p, o) {
    const [a, b, c] = centers(man.dx), t = o.time;
    const at = (x, y, s, fn) => { if (s > 0) { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); } };
    shadow(g, 0, -4, R[0]);
    ball(g, a.x, a.y, R[0], man.dents);
    at(b.x - R[1] * 0.8, b.y - 6, p.arms, () => arm(g, -1, 0.1 + Math.sin(t * 1.7) * 0.05));
    at(b.x + R[1] * 0.8, b.y - 6, p.arms, () => arm(g, 1, o.wave ? 0.65 + Math.sin(t * 9) * 0.32 : 0.1 + Math.sin(t * 1.7 + 1) * 0.05));
    ball(g, b.x, b.y, R[1], man.dents);
    for (const y of [4, 25]) at(b.x + 1, b.y + y, p.buttons, () => {
      g.fillStyle = INK; circle(g, 0, 0, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; circle(g, -1.5, -1.7, 1.5); g.fill();
    });
    ball(g, c.x, c.y, R[2], man.dents);
    at((b.x + c.x) / 2, c.y + R[2] * 0.8, p.scarf, () => scarf(g, man.scarf, t));
    for (const s of [-1, 1]) at(c.x + s * 12, c.y - 7, p.eyes, () => {
      g.fillStyle = INK; ellipse(g, 0, 0, 4.6, o.blink ? 0.8 : 5.8); g.fill();
      if (!o.blink) { g.fillStyle = '#fff'; circle(g, -1.4, -2, 1.7); g.fill(); }
    });
    at(c.x, c.y + 8, p.mouth, () => {
      g.fillStyle = 'rgba(255,120,130,.45)';
      for (const s of [-1, 1]) { ellipse(g, s * 21, -3, 5.5, 3.6); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath();
      g.arc(0, 0, 13, 0.35, Math.PI - 0.35);
      g.stroke();
    });
    at(c.x, c.y + 1, p.nose, () => nose(g, man.nose));
    at(c.x, c.y - R[2] * 0.98, p.hat, () => hat(g, man.hat));
  }

  // ---------- Стенд ----------
  function text(g, str, x, y, size, outline) {
    g.font = `800 ${size}px "Shantell Sans", "Comic Sans MS", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round';
    if (outline) { g.strokeStyle = '#12405f'; g.lineWidth = size * 0.2; g.strokeText(str, x, y); }
    g.fillStyle = outline ? '#fff' : INK; g.fillText(str, x, y);
  }

  // Порожнє місце для другого сніговика.
  function ghost(g, time) {
    g.save(); g.strokeStyle = '#6fa3bf'; g.lineWidth = 3; g.setLineDash([9, 9]); g.lineDashOffset = -time * 14;
    centers([0, 0]).forEach((c, i) => { circle(g, c.x, c.y, R[i] - 2); g.stroke(); });
    g.restore();
  }

  // Поміст на двох: початок координат — середина його верхнього краю.
  const HALF = 212, SLOT = 106;
  function stand(g, names, time) {
    g.fillStyle = 'rgba(70,125,165,.35)'; ellipse(g, 14, 62, HALF + 8, 12); g.fill();
    for (const s of [-1, 1]) { // стовпи
      g.fillStyle = '#7a4a38'; g.fillRect(s * (HALF - 8) - 5, -318, 10, 320);
      g.fillStyle = '#5d3629'; g.fillRect(s * (HALF - 8) + 1, -318, 4, 320);
      g.fillStyle = '#f4fbff'; ellipse(g, s * (HALF - 8), -319, 11, 6); g.fill();
    }
    const cols = ['#ff5a5f', '#ffd166', '#3fb6e8', '#ff9ec0'], line = (k) => -308 + 26 * (1 - k * k);
    g.strokeStyle = '#23465c'; g.lineWidth = 2; g.beginPath();
    for (let k = -1; k <= 1.001; k += 0.1) g.lineTo(k * (HALF - 8), line(k));
    g.stroke();
    for (let i = 0; i < 13; i++) {
      const k = -0.92 + i * 1.84 / 12;
      g.globalAlpha = 0.65 + 0.35 * Math.sin(time * 2.6 + i * 1.7); g.fillStyle = cols[i % 4];
      ellipse(g, k * (HALF - 8), line(k) + 8, 4.6, 6.6); g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#b3423c'; g.beginPath(); g.roundRect(-HALF, -4, HALF * 2, 66, 6); g.fill();
    g.fillStyle = '#92302f'; g.fillRect(-HALF, 27, HALF * 2, 3); g.fillRect(-HALF, 54, HALF * 2, 8);
    g.fillStyle = '#f7fcff'; g.beginPath(); g.moveTo(-HALF - 6, 2); g.quadraticCurveTo(-HALF - 4, -12, -HALF + 14, -12); g.lineTo(HALF - 14, -12); g.quadraticCurveTo(HALF + 4, -12, HALF + 6, 2);
    for (let i = 0; i < 12; i++) { const x = HALF + 6 - (i + 1) * (HALF * 2 + 12) / 12; g.quadraticCurveTo(x + 18, i % 2 ? 15 : 9, x, 2); }
    g.fill();
    names.forEach((n, i) => {
      const x = i ? SLOT : -SLOT;
      g.fillStyle = '#ffe9c4'; g.beginPath(); g.roundRect(x - 88, 17, 176, 32, 8); g.fill();
      let size = 19; text(g, '', 0, 0, size);
      const w = g.measureText(n).width; if (w > 162) size *= 162 / w;
      text(g, n, x, 33 + size * 0.34, size);
    });
  }

  return { HATS, SCARVES, NOSES, R, FULL, SLOT, scene, garland, makeDents, rollDents, ball, shadow, centers, snowman, hat, scarf, nose, ghost, stand, text, star, circle };
})();
