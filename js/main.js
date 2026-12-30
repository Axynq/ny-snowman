{
  const $ = (id) => document.getElementById(id);
  const cv = $('game'), g = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { R, FULL } = Art;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const back = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
  const YEAR = Logic.newYear(new Date());

  let W, H, hor, dpr, fs, S, groundY; // размеры экрана, горизонт, масштабы поля и снеговика
  let field, mask, tintA, tintB;
  const back2 = document.createElement('canvas'); // готовый фон
  let stage, since = 0, time = 0, blinkAt = 2;
  let best = 0;
  try { best = Logic.parseBest(localStorage.getItem('snowman-best')); } catch {}

  const man = { dx: [0, 0], hat: 0, scarf: 0, nose: 0, dents: Art.makeDents() };
  let parts = { ...FULL };
  const pointer = { down: false, x: 0, y: 0 };
  const keys = new Set();
  let bits = []; // частицы: снег, искры, слетевшие вещи

  const roll = { i: 0, r: 0, x: 0, y: 0, dents: Art.makeDents(), done: 0 };
  let stack = [], placed = 0, grab = null;
  let wave = 0, hop = 0;
  const run = { score: 0, hits: 0, items: [], next: 0, x: 0, safe: 0, over: 0 };

  // ---------- Размеры ----------
  function resize() {
    const w = innerWidth, h = innerHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    hor = Math.round(H * 0.3);
    back2.width = cv.width; back2.height = cv.height;
    const b = back2.getContext('2d'); b.scale(dpr, dpr); Art.scene(b, W, H, hor);
    const old = fs;
    fs = Math.sqrt(W * (H - hor) / 220000);
    if (old) { roll.x *= old / fs; roll.y *= old / fs; }
    field = Logic.createField(W / fs, (H - hor) / fs);
    [mask, tintA, tintB] = [0, 0, 0].map(() => Object.assign(document.createElement('canvas'), { width: field.cols, height: field.rows }));
    groundY = H - 172;
    S = clamp(Math.min(W / 340, (groundY - 128) / 312), 0.4, 2);
    if (stage === 'stack') for (const q of stack) if (!q.set) Object.assign(q, home(q.i), { vy: 0 });
    run.x = clamp(run.x || W / 2, 30, W - 30);
  }

  // ---------- Надписи ----------
  function say(h, p = '') {
    $('title').querySelector('h1').textContent = h;
    $('title').querySelector('p').textContent = p;
  }

  function go(name) {
    stage = name; since = 0; grab = null;
    $('balls').hidden = name !== 'roll' && name !== 'stack';
    $('score').hidden = name !== 'catch';
    $('dress').hidden = true;
    $('end').hidden = name !== 'end';
    Sound.roll(0);
    enter[name]();
  }

  const enter = {
    roll() { roll.i = 0; field.snow.fill(1); parts = { ...FULL }; nextBall(); },
    stack() {
      placed = 0; man.dx = [0, 0];
      stack = R.map((r, i) => ({ i, r, ...home(i), y: -500 - i * 160, vy: 0, set: i === 0, sq: 0, landed: false }));
      say('Собери снеговика', 'Поставь средний шар на большой');
    },
    alive() {
      parts = { eyes: 0, nose: 0, mouth: 0, buttons: 0, scarf: 0, hat: 0, arms: 0 };
      const e = Logic.evenness(man.dx, R);
      say(e > 90 ? 'Идеально ровный!' : e > 50 ? 'Отличный снеговик!' : 'Кривенький, зато свой!', `Ровность: ${e}%`);
      labels();
    },
    dress() { parts = { ...FULL }; labels(); $('dress').hidden = false; say('Наряди его', 'Тапай по шапке, шарфу и носу'); },
    catch() {
      parts = { ...FULL };
      Object.assign(run, { score: 0, hits: 0, items: [], next: 0.8, x: W / 2, safe: 0, over: 0 });
      pointer.x = W / 2;
      hud(); say('Лови подарки!', 'Берегись сосулек: они сбивают одежду');
    },
    end() {
      parts = { ...FULL }; wave = 1e9;
      const record = run.score > best;
      if (record) { best = run.score; try { localStorage.setItem('snowman-best', best); } catch {} }
      say(`С Новым ${YEAR} годом!`, `Счёт: ${run.score}. ${record ? 'Это новый рекорд!' : `Рекорд: ${best}`}`);
      Sound.jingle();
    },
  };

  // ---------- 1. Катаем ----------
  function nextBall() {
    Object.assign(roll, { r: Logic.START_R, x: W / 2 / fs, y: (H - hor) * 0.5 / fs, done: 0 });
    const t = Logic.BALLS[roll.i];
    say(roll.i ? t.name : 'Слепи снеговика', roll.i ? 'Ищи место, где снег ещё свежий' : 'Води пальцем по снегу и катай большой шар');
    progress();
  }

  function progress() {
    [...$('balls').children].forEach((el, i) => {
      const p = i < roll.i || stage === 'stack' ? 1 : i > roll.i ? 0 : (roll.r - Logic.START_R) / (Logic.BALLS[i].r - Logic.START_R);
      el.style.setProperty('--p', `${Math.round(p * 100)}%`);
    });
  }

  function keyDir() {
    const k = (a, b) => (keys.has(a) ? 1 : 0) - (keys.has(b) ? 1 : 0);
    return [k('ArrowRight', 'ArrowLeft'), k('ArrowDown', 'ArrowUp')];
  }

  function updateRoll(dt) {
    Logic.snowfall(field, dt);
    if (roll.done) {
      roll.done += dt;
      if (roll.done > 1.1) { if (++roll.i < 3) nextBall(); else go('stack'); }
      return;
    }
    const max = Logic.BALLS[roll.i].r, [kx, ky] = keyDir();
    let dx = 0, dy = 0;
    if (kx || ky) { const n = Math.hypot(kx, ky); dx = kx / n * 330 * dt; dy = ky / n * 330 * dt; }
    else if (pointer.down) {
      dx = pointer.x / fs - roll.x; dy = (pointer.y - hor) / fs - roll.y;
      const d = Math.hypot(dx, dy), m = Math.min(d * Math.min(1, dt * 13), 720 * dt);
      if (d > 0.5) { dx *= m / d; dy *= m / d; } else dx = dy = 0;
    }
    const nx = clamp(roll.x + dx, roll.r * 0.6, field.w - roll.r * 0.6), ny = clamp(roll.y + dy, 4, field.h - roll.r * 0.6);
    dx = nx - roll.x; dy = ny - roll.y;
    const dist = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(dist / 5));
    for (let i = 0; i < n && dist > 0.05; i++) {
      roll.x += dx / n; roll.y += dy / n;
      roll.r = Logic.grow(roll.r, Logic.scoop(field, roll.x, roll.y, roll.r), max);
    }
    Art.rollDents(roll.dents, dx, dy, roll.r);
    Sound.roll(dist / dt / 1400);
    if (dist > 2 && Math.random() < 0.5) puff(roll.x * fs, hor + roll.y * fs + roll.r * fs * 0.8, 1, 50);
    progress();
    if (roll.r >= max) {
      roll.done = 0.001; Sound.roll(0); Sound.pop(roll.i); Sound.ding();
      say(['Вот это глыба!', 'Отлично!', 'Все шары готовы!'][roll.i]);
      sparkle(roll.x * fs, hor + roll.y * fs, 26);
    }
  }

  // След рисуется прямо из сетки снега, поэтому картинка всегда совпадает с логикой.
  function drawTrail() {
    const m = mask.getContext('2d'), img = m.createImageData(field.cols, field.rows);
    for (let k = 0; k < field.snow.length; k++) img.data[k * 4 + 3] = (1 - field.snow[k]) * 255;
    m.putImageData(img, 0, 0);
    [[tintA, '#7fb0ca', 0], [tintB, '#c0dcea', 4]].forEach(([c, color, off]) => {
      const t = c.getContext('2d');
      t.globalCompositeOperation = 'copy'; t.drawImage(mask, 0, 0);
      t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, c.width, c.height);
      const cw = field.cols * field.cell * fs, ch = field.rows * field.cell * fs;
      g.save(); g.beginPath(); g.rect(0, hor + 12, W, H); g.clip();
      g.drawImage(c, off * 0.5 * fs, hor + off * fs, cw, ch); g.restore();
    });
  }

  function drawRoll() {
    drawTrail();
    let { x, y, r } = roll; x *= fs; y = hor + y * fs; r *= fs;
    if (roll.done) {
      const k = clamp((roll.done - 0.45) / 0.6, 0, 1), e = k * k, el = $('balls').children[Math.min(2, roll.i)].getBoundingClientRect();
      x += (el.x + el.width / 2 - x) * e; y += (el.y + el.height / 2 - y) * e; r *= 1 - e * 0.85;
      if (!k) r *= 1 + Math.sin(Math.min(1, roll.done / 0.4) * Math.PI) * 0.08;
    }
    if (roll.done < 0.45) Art.shadow(g, x, y + r * 0.88, r);
    Art.ball(g, x, y, r, roll.dents);
  }

  // ---------- 2. Собираем ----------
  function home(i) {
    const half = Math.min(W / 2 / S, 230);
    return [{ x: 0, y: -R[0] * 0.94 }, { x: -half + R[1] + 6, y: -R[1] + 26 }, { x: half - R[2] - 6, y: -R[2] + 26 }][i];
  }

  function rest(q) { return q.set ? Art.centers(man.dx)[q.i] : home(q.i); }

  function drop(q) {
    if (q.i !== placed + 1) { say('Сначала средний', 'Маленький шар станет головой'); return; }
    const low = Art.centers(man.dx)[placed];
    const off = q.y < low.y + R[placed] * 0.2 ? Logic.placeBall(q.x - low.x, R[placed]) : null;
    if (off === null) { say('Чуть-чуть мимо', 'Отпусти шар над снеговиком'); return; }
    man.dx[placed] = off; placed++; q.set = true; q.landed = false; q.vy = 0;
    say(placed === 1 ? 'Теперь голову' : 'Готово!', placed === 1 ? 'Поставь маленький шар наверх' : '');
  }

  function updateStack(dt) {
    for (const q of stack) {
      if (grab && grab.q === q) {
        q.x += ((pointer.x - W / 2) / S + grab.dx - q.x) * Math.min(1, dt * 22);
        q.y += ((pointer.y - groundY) / S + grab.dy - q.y) * Math.min(1, dt * 22);
        q.landed = false; q.vy = 0; continue;
      }
      const t = rest(q);
      q.x += (t.x - q.x) * Math.min(1, dt * 10);
      if (q.landed) q.y = t.y;
      else {
        q.vy += 2600 * dt; q.y += q.vy * dt;
        if (q.y >= t.y) { q.y = t.y; q.landed = true; q.sq = 0.35; Sound.thump(); puff(W / 2 + q.x * S, groundY + (q.y + q.r * 0.8) * S, 10, 150); }
      }
      q.sq = Math.max(0, q.sq - dt);
    }
    if (placed === 2 && stack[2].landed && !stack[2].sq) go('alive');
  }

  function drawStack() {
    g.save(); g.translate(W / 2, groundY); g.scale(S, S);
    for (const q of stack) if (!q.set || q.i === 0) Art.shadow(g, q.x, rest(q).y + q.r * 0.92, q.r * clamp(1 + (q.y - rest(q).y) / 500, 0.3, 1));
    for (const q of [...stack].sort((a, b) => b.set - a.set)) {
      const k = Math.sin(q.sq / 0.35 * Math.PI * 2) * q.sq * 0.35;
      g.save(); g.translate(q.x, q.y + q.r); g.scale(1 + k, 1 - k); Art.ball(g, 0, -q.r, q.r, man.dents); g.restore();
    }
    g.restore();
    if (!grab && placed < 2 && stack[placed + 1].landed) { // подсказка, куда ставить
      const low = Art.centers(man.dx)[placed], r = R[placed + 1];
      g.save(); g.translate(W / 2, groundY); g.scale(S, S);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([9, 9]); g.lineDashOffset = -time * 20;
      Art.circle(g, low.x, low.y - (R[placed] + r) * 0.8, r); g.stroke(); g.restore();
    }
  }

  // ---------- 3. Оживает и наряжается ----------
  const ORDER = ['eyes', 'nose', 'mouth', 'buttons', 'scarf', 'hat', 'arms'];
  let shown = 0;
  function updateAlive() {
    if (since < 0.05) shown = 0;
    ORDER.forEach((k, i) => {
      const t = since - 0.7 - i * 0.45;
      parts[k] = back(t / 0.4);
      if (t > 0 && shown === i) { shown++; Sound.pop(i); }
    });
    if (since > 4.1 && wave <= 0) { wave = 1.8; Sound.ding(); }
    if (since > 5) go('dress');
  }

  function labels() {
    $('hat').lastElementChild.textContent = Art.HATS[man.hat];
    $('scarf').lastElementChild.textContent = Art.SCARVES[man.scarf].name;
    $('nose').lastElementChild.textContent = Art.NOSES[man.nose];
  }

  function change(what) {
    const n = { hat: Art.HATS, scarf: Art.SCARVES, nose: Art.NOSES }[what].length;
    man[what] = (man[what] + 1) % n;
    pops[what] = 0; Sound.pop(man[what]); labels();
  }
  const pops = { hat: 1, scarf: 1, nose: 1 };

  function tapMan(px, py) {
    const x = (px - W / 2) / S, y = (py - groundY) / S, [, b, c] = Art.centers(man.dx);
    if (Math.abs(x - c.x) < 48 && y > c.y - 90 && y < c.y - 17) change('hat');
    else if (Math.hypot(x - c.x, y - c.y) < 26) change('nose');
    else if (Math.abs(x - c.x) < 48 && y >= c.y + 14 && y < c.y + 56) change('scarf');
    else if (Math.hypot(x, y + R[0]) < R[0] || Math.hypot(x - b.x, y - b.y) < R[1]) { hop = 0.45; wave = 1.4; Sound.pop(3); }
  }

  function drawMan(x, y, s, extra = {}) {
    const p = { ...parts };
    if (stage === 'dress') for (const k in pops) p[k] = 0.6 + 0.4 * back(pops[k] / 0.3);
    const up = calm ? 0 : Math.sin(hop / 0.45 * Math.PI) * 34;
    g.save(); g.translate(x, y - up * s); g.scale(s, s); g.rotate(extra.tilt || 0);
    Art.snowman(g, man, p, { time, wave: wave > 0 && !calm, blink: time > blinkAt, sad: extra.sad });
    g.restore();
  }

  // ---------- 4. Ловим подарки ----------
  const cs = () => clamp(Math.min(W / 620, H / 1150), 0.4, 0.75);
  const lane = () => Math.min(W, 780);

  function hud() {
    $('points').textContent = run.score;
    $('best').textContent = best ? `рекорд ${best}` : '';
  }

  let tilt = 0;
  function updateCatch(dt) {
    const s = cs(), gy = H - 34, left = (W - lane()) / 2, [kx] = keyDir();
    if (since > 3 && !run.over) say('');
    if (kx) pointer.x = clamp(run.x + kx * 110, 0, W);
    const old = run.x;
    if (!run.over) run.x += (clamp(pointer.x, left + 40, W - left - 40) - run.x) * Math.min(1, dt * 11);
    tilt += (clamp((run.x - old) / dt / 4500, -0.2, 0.2) - tilt) * Math.min(1, dt * 12);
    run.safe = Math.max(0, run.safe - dt);

    const d = Logic.difficulty(since);
    run.next -= dt;
    if (run.next <= 0 && !run.over) {
      run.next = d.every * (0.8 + Math.random() * 0.4);
      run.items.push({ kind: Logic.pickItem(since, Math.random()), x: left + 30 + Math.random() * (lane() - 60), y: -40, v: d.speed * (0.85 + Math.random() * 0.3) * H / 760, n: Math.floor(Math.random() * 3), a: Math.random() * 6 });
    }
    const top = gy - 290 * s, bottom = gy - 60 * s;
    run.items = run.items.filter((q) => {
      q.y += q.v * dt; q.a += dt * 2;
      if (!run.over && q.y > top && q.y < bottom && Math.abs(q.x - run.x) < 54 * s + 14) {
        const bad = Logic.ITEMS[q.kind].bad;
        if (bad && run.safe) return true;
        Object.assign(run, pick(Logic.catchItem(run, q.kind)));
        if (bad) {
          run.safe = 1.3; Sound.hit(); sparkle(q.x, q.y, 14, ['#6cc6e8', '#fff']);
          const lost = Logic.LIVES[run.hits - 1]; parts[lost] = 0;
          bits.push({ type: lost, x: run.x, y: top + 40 * s, vx: (Math.random() - 0.5) * 300, vy: -420, life: 1.6, s, rot: 0 });
          if (run.over) { run.over = 0.001; say('Ой, раздели!'); }
        } else {
          Sound.ding(); sparkle(q.x, q.y, 10);
          bits.push({ type: 'text', text: `+${Logic.ITEMS[q.kind].points}`, x: q.x, y: q.y - 20, vx: 0, vy: -70, life: 0.9 });
        }
        hud(); return false;
      }
      if (q.y > gy) { puff(q.x, gy, 5, 90); return false; }
      return true;
    });
    if (run.over) { run.over += dt; if (run.over > 1.9) go('end'); }
  }
  const pick = ({ score, hits, over }) => ({ score, hits, over: over ? 1 : 0 });

  function drawCatch() {
    for (const q of run.items) {
      g.save(); g.translate(q.x, q.y); g.scale(1.1, 1.1);
      if (q.kind !== 'icicle') g.rotate(Math.sin(q.a) * 0.25);
      Art.item(g, q.kind, q.n); g.restore();
    }
    g.globalAlpha = run.safe && Math.sin(time * 28) > 0.2 ? 0.45 : 1;
    drawMan(run.x, H - 34, cs(), { tilt, sad: run.over > 0 || run.safe > 0.5 });
    g.globalAlpha = 1;
  }

  // ---------- 5. Салют ----------
  let boom = 0;
  function updateEnd(dt) {
    boom -= dt;
    if (boom <= 0 && !calm) {
      boom = 0.45 + Math.random() * 0.5;
      const x = W * (0.1 + Math.random() * 0.8), y = H * (0.08 + Math.random() * 0.3), c = ['#ff5a5f', '#ffd166', '#8fe3ff', '#ff9ec0', '#9df0b8'][Math.floor(Math.random() * 5)];
      for (let i = 0; i < 44; i++) {
        const a = i / 44 * Math.PI * 2, v = 90 + Math.random() * 130;
        bits.push({ type: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, life: 1.3, size: 2.6, color: c });
      }
    }
  }

  // ---------- Частицы и снег ----------
  function puff(x, y, n, v) {
    for (let i = 0; i < n; i++) bits.push({ type: 'dot', x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * v * 2, vy: -Math.random() * v, g: 400, life: 0.5, size: 2 + Math.random() * 3, color: '#fff' });
  }
  function sparkle(x, y, n, colors = ['#ffd166', '#fff', '#ff9ec0']) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.3, v = 80 + Math.random() * 190;
      bits.push({ type: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 160, life: 0.8, size: 4 + Math.random() * 5, color: colors[i % colors.length] });
    }
  }
  function drawBits(dt) {
    bits = bits.filter((b) => (b.life -= dt) > 0);
    for (const b of bits) {
      b.vy += (b.type === 'text' ? 0 : b.g ?? 900) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      g.globalAlpha = Math.min(1, b.life * 2.5);
      if (b.type === 'dot') { g.fillStyle = b.color; Art.circle(g, b.x, b.y, b.size); g.fill(); }
      else if (b.type === 'star') Art.star(g, b.x, b.y, b.size, b.color);
      else if (b.type === 'text') label(g, b.text, b.x, b.y, 26);
      else {
        g.save(); g.translate(b.x, b.y); g.rotate(b.rot += dt * 5); g.scale(b.s, b.s);
        if (b.type === 'scarf') Art.scarf(g, man.scarf, time); else Art[b.type](g, man[b.type]);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }
  function label(c, text, x, y, size) {
    c.font = `800 ${size}px "Shantell Sans", "Comic Sans MS", sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round';
    c.strokeStyle = '#12405f'; c.lineWidth = size * 0.2; c.strokeText(text, x, y); c.fillStyle = '#fff'; c.fillText(text, x, y);
  }

  const flakes = Array.from({ length: calm ? 25 : 80 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, p: Math.random() * 6 }));
  function drawFlakes(dt) {
    g.fillStyle = '#fff'; g.globalAlpha = 0.85;
    for (const f of flakes) {
      if (!calm) f.y = (f.y + dt * (0.02 + f.r * 0.022)) % 1;
      Art.circle(g, ((f.x + Math.sin(time * 0.5 + f.p) * 0.015 + 1) % 1) * W, f.y * H, f.r); g.fill();
    }
    g.globalAlpha = 1;
  }

  // ---------- Открытка ----------
  let shotBlob = null, shotUrl = '', downloads;
  async function postcard() {
    try { await document.fonts.load('800 80px "Shantell Sans"', 'С Новым годом'); } catch {}
    const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 }), k = c.getContext('2d');
    k.scale(2, 2); // рисуем сцену в размере 540×675
    Art.scene(k, 540, 675, 330); Art.garland(k, 540, 330, 0.6);
    k.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) { k.globalAlpha = 0.85; Art.circle(k, (i * 137.5) % 540, (i * 83.3) % 675, 1 + (i % 4) * 0.8); k.fill(); }
    k.globalAlpha = 1;
    k.save(); k.translate(258, 640); k.scale(1.4, 1.4);
    Art.snowman(k, man, FULL, { time: 0.17, wave: true }); k.restore();
    label(k, 'С Новым', 270, 78, 64); label(k, `${YEAR} годом!`, 270, 144, 64);
    shotBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (!shotBlob) return;
    URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(shotBlob);
    $('shot').src = shotUrl;
    $('note').textContent = 'На телефоне можно задержать палец на картинке и сохранить её.';
    if (!$('postcard').open) $('postcard').showModal();
  }

  // Внутри claude.ai обычная загрузка закрыта, там файл отдаёт сама площадка.
  if (window.claude?.use) {
    $('save').hidden = true;
    window.claude.use('downloads').then((d) => { downloads = d; $('save').hidden = !d; }, () => {});
  }
  async function save() {
    const filename = `snegovik-${YEAR}.png`;
    if (!downloads) { Object.assign(document.createElement('a'), { href: shotUrl, download: filename }).click(); return; }
    try { await downloads.save({ filename, data: shotBlob }); }
    catch { $('note').textContent = 'Файл не сохранён. Попробуй задержать палец на картинке.'; }
  }

  // ---------- Ввод ----------
  function move(e) { pointer.x = e.clientX; pointer.y = e.clientY; }
  cv.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    e.preventDefault(); Sound.unlock(); move(e); pointer.down = true;
    try { cv.setPointerCapture(e.pointerId); } catch {}
    if (stage === 'stack') {
      const x = (e.clientX - W / 2) / S, y = (e.clientY - groundY) / S;
      const q = stack.filter((b) => !b.set && Math.hypot(b.x - x, b.y - y) < b.r + 16).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (q) { grab = { q, dx: q.x - x, dy: q.y - y }; Sound.pop(); }
    } else if (stage === 'dress') tapMan(e.clientX, e.clientY);
  });
  cv.addEventListener('pointermove', (e) => { if (e.isPrimary && (pointer.down || e.pointerType === 'mouse')) move(e); });
  const up = (e) => {
    if (!e.isPrimary) return;
    pointer.down = false;
    if (grab) { const { q } = grab; grab = null; q.vy = 0; if (e.type === 'pointerup') drop(q); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow')) { keys.add(e.key); Sound.unlock(); if (!$('postcard').open) e.preventDefault(); }
    if (e.key === 'Enter' && !e.repeat && stage === 'stack' && placed < 2 && document.activeElement === document.body) {
      const q = stack[placed + 1], low = Art.centers(man.dx)[placed];
      grab = null; q.x = low.x; q.y = low.y - 200; drop(q);
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.key));
  addEventListener('blur', () => { keys.clear(); pointer.down = false; grab = null; });
  addEventListener('resize', resize);

  document.addEventListener('click', (e) => { if (e.target.closest('button')) Sound.unlock(); }, true);
  for (const k of ['hat', 'scarf', 'nose']) $(k).onclick = () => change(k);
  $('play').onclick = $('again').onclick = () => { document.activeElement.blur(); wave = 0; go('catch'); };
  $('fresh').onclick = () => { document.activeElement.blur(); wave = 0; go('roll'); };
  for (const b of document.querySelectorAll('.card')) b.onclick = postcard;
  $('save').onclick = save;
  $('close').onclick = () => $('postcard').close();
  const muteUi = () => $('mute').setAttribute('aria-pressed', String(!Sound.muted));
  $('mute').onclick = () => { Sound.toggle(); muteUi(); $('mute').blur(); };

  // ---------- Цикл ----------
  let last = performance.now();
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.033); last = now;
    time += dt; since += dt; wave = Math.max(0, wave - dt); hop = Math.max(0, hop - dt);
    for (const k in pops) pops[k] += dt;
    if (time > blinkAt + 0.13) blinkAt = time + 1.5 + Math.random() * 3;
    ({ roll: updateRoll, stack: updateStack, alive: updateAlive, catch: updateCatch, end: updateEnd }[stage])?.(dt);

    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back2, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    Art.garland(g, W, hor, calm ? 0.6 : time);
    if (stage === 'roll') drawRoll();
    else if (stage === 'stack') drawStack();
    else if (stage === 'catch') drawCatch();
    else drawMan(W / 2, groundY, S);
    drawFlakes(dt); drawBits(dt);
    requestAnimationFrame(frame);
  }

  resize(); muteUi(); go('roll'); requestAnimationFrame(frame);
}
