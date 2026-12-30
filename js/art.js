// Усе малювання. Функції отримують контекст g і нічого не знають про етапи гри.
const Art = (() => {
  const TAU = Math.PI * 2;
  const { INK, seeded, circle, ellipse, star } = Pen;
  const { LOOKS, pose, hat, scarf, nose, eye, coat, arm } = Clothes;
  const R = Logic.BALLS.map((b) => b.r);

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

  // Центри трьох куль відносно точки, де стоїть сніговик.
  function centers(dx) {
    const y0 = -R[0] * 0.94, y1 = y0 - (R[0] + R[1]) * 0.8, y2 = y1 - (R[1] + R[2]) * 0.8;
    return [{ x: 0, y: y0 }, { x: dx[0], y: y1 }, { x: dx[0] + dx[1], y: y2 }];
  }

  const FULL = { eyes: 1, nose: 1, mouth: 1, buttons: 1, scarf: 1, hat: 1, arms: 1 };

  // man: зсуви dx і номер речі для кожної полиці; p: масштаб кожної деталі 0..1; o: {time, wave, blink}
  function snowman(g, man, p, o) {
    const [a, b, c] = centers(man.dx), t = o.time, q = pose(man.pose, t, o.wave);
    const at = (x, y, s, fn) => { if (s > 0) { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); } };
    const head = (fn) => { g.save(); g.translate(c.x, c.y + R[2] * 0.8); g.rotate(q.head); g.translate(-c.x, -c.y - R[2] * 0.8); fn(); g.restore(); };
    const hand = (side, k) => at(b.x + side * R[1] * 0.8, b.y - 6, p.arms, () => arm(g, side, k, man.hands, t));
    shadow(g, 0, -4, R[0]);
    g.save(); g.translate(0, -q.up); g.rotate(q.tilt);
    ball(g, a.x, a.y, R[0], man.dents);
    const inFront = man.pose === 2; // долоні лежать на боках
    if (!q.front && !inFront) hand(-1, q.l);
    if (!inFront) hand(1, q.r);
    ball(g, b.x, b.y, R[1], man.dents);
    at(b.x, b.y, p.buttons, () => coat(g, man.body, R[1]));
    if (inFront) { hand(-1, q.l); hand(1, q.r); }
    head(() => ball(g, c.x, c.y, R[2], man.dents));
    at((b.x + c.x) / 2, c.y + R[2] * 0.8, p.scarf, () => scarf(g, man.scarf, t));
    head(() => {
      at(c.x, c.y + 8, p.mouth, () => {
        g.fillStyle = 'rgba(255,120,130,.45)';
        for (const s of [-1, 1]) { ellipse(g, s * 21, -3, 5.5, 3.6); g.fill(); }
        g.strokeStyle = INK; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 13, 0.35, Math.PI - 0.35); g.stroke();
      });
      for (const s of [-1, 1]) at(c.x + s * 12, c.y - 7, p.eyes, () => eye(g, man.eyes, s, o.blink));
      at(c.x, c.y + 1, p.nose, () => nose(g, man.nose));
      at(c.x, c.y - R[2] * 0.98, p.hat, () => hat(g, man.hat));
    });
    if (q.front) hand(-1, q.l);
    g.restore();
  }

  // Ескіз речі для полиці шафи; поле 60×60, початок координат у центрі.
  function thumb(g, cat, i) {
    const fit = (s, y, fn) => { g.save(); g.scale(s, s); g.translate(0, y); fn(); g.restore(); };
    if (cat === 'hat') fit(0.66, [18, 18, 18, 0, 17, 15, -14, -16, 20][i], () => hat(g, i));
    else if (cat === 'nose') fit(1.3, 0, () => { g.translate(i ? -1 : -13, 0); nose(g, i); });
    else if (cat === 'scarf') fit(0.72, i === 7 ? -5 : -26, () => scarf(g, i, 0));
    else if (cat === 'body') fit(0.56, 0, () => { ball(g, 0, 0, R[1]); coat(g, i, R[1]); });
    else if (cat === 'eyes') fit(0.8, 0, () => { ball(g, 0, 0, R[2]); for (const s of [-1, 1]) { g.save(); g.translate(s * 12, -3); g.scale(1.1, 1.1); eye(g, i, s, false); g.restore(); } });
    else if (cat === 'hands') fit([0.95, 0.95, 0.95, 0.85, 0.72, 0.5, 0.6][i], [4, 4, 4, 14, 6, 0, 38][i], () => { g.translate(-10, 0); arm(g, 1, [-10, 8, 8, 0], i, 0.2); });
    else fit(0.235, 172, () => snowman(g, { dx: [0, 0], hat: 1, scarf: 0, nose: 0, eyes: 0, body: 0, hands: 1, pose: i }, FULL, { time: 0.17 }));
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

  return { LOOKS, R, FULL, SLOT, scene, garland, makeDents, rollDents, ball, shadow, centers, snowman, thumb, ghost, stand, text, star, circle };
})();
