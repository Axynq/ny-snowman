{
  const $ = (id) => document.getElementById(id);
  const cv = $('game'), g = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { R, FULL } = Art;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const back = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
  // Адреса сторінки на claude.ai: зсередини рамки її не видно.
  const PAGE = 'https://claude.ai/artifact/LKhYeQYHqnRTSrNR2zF4w8';
  const YEAR = Logic.newYear(new Date());

  let W, H, hor, dpr, fs, S, groundY; // розміри екрана, горизонт, масштаби поля і сніговика
  let field, mask, tintA, tintB;
  const back2 = document.createElement('canvas'); // готове тло
  let stage, since = 0, time = 0, blinkAt = 2;

  const man = { dx: [0, 0], ...Object.fromEntries(Object.keys(Logic.STYLES).map((k) => [k, 0])), name: '', dents: Art.makeDents() };
  let mine = false, other = null; // чи є мій сніговик на стенді; сніговик друга з посилання
  let parts = { ...FULL };
  const pointer = { down: false, x: 0, y: 0 };
  const keys = new Set();
  let bits = []; // частинки: сніг, іскри, салют

  const roll = { i: 0, r: 0, x: 0, y: 0, dents: Art.makeDents(), done: 0 };
  let stack = [], placed = 0, grab = null;
  let wave = 0, hop = 0;

  // ---------- Розміри ----------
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
  }

  // ---------- Написи ----------
  function say(h, p = '') {
    $('title').querySelector('h1').textContent = h;
    $('title').querySelector('p').textContent = p;
  }

  function go(name) {
    stage = name; since = 0; grab = null; document.body.dataset.stage = name;
    $('balls').hidden = name !== 'roll' && name !== 'stack';
    $('toStand').hidden = name !== 'roll' || !mine;
    $('dress').hidden = true;
    $('stand').hidden = name !== 'stand';
    Sound.roll(0);
    enter[name]();
  }

  const enter = {
    roll() { roll.i = 0; field.snow.fill(1); parts = { ...FULL }; nextBall(); },
    stack() {
      placed = 0; man.dx = [0, 0];
      stack = R.map((r, i) => ({ i, r, ...home(i), y: -500 - i * 160, vy: 0, set: i === 0, sq: 0, landed: false }));
      say('Збери сніговика', 'Постав середню кулю на велику');
    },
    alive() {
      parts = { eyes: 0, nose: 0, mouth: 0, buttons: 0, scarf: 0, hat: 0, arms: 0 };
      const e = Logic.evenness(man.dx, R);
      say(e > 90 ? 'Ідеально рівний!' : e > 50 ? 'Чудовий сніговик!' : 'Кривенький, зате свій!', `Рівність: ${e}%`);
      Object.assign(view, { x: W / 2, y: groundY, s: S });
    },
    dress() { parts = { ...FULL }; $('dress').hidden = false; showLooks(true); say('Наряди його'); },
    stand() {
      parts = { ...FULL }; wave = 2.5;
      say(`З Новим ${YEAR} роком!`, other ? 'Ваші сніговики разом' : 'Надішли посилання, і поруч стане другий сніговик');
      Sound.jingle();
    },
  };

  // ---------- 1. Котимо ----------
  function nextBall() {
    Object.assign(roll, { r: Logic.START_R, x: W / 2 / fs, y: (H - hor) * 0.5 / fs, done: 0 });
    const t = Logic.BALLS[roll.i];
    say(roll.i ? t.name : 'Зліпи сніговика', roll.i ? 'Шукай місце, де сніг ще свіжий' : 'Води пальцем по снігу й коти велику кулю');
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
      say(['Оце брила!', 'Чудово!', 'Усі кулі готові!'][roll.i]);
      sparkle(roll.x * fs, hor + roll.y * fs, 26);
    }
  }

  // Слід малюється просто із сітки снігу, тому картинка завжди збігається з логікою.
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

  // ---------- 2. Збираємо ----------
  function home(i) {
    const half = Math.min(W / 2 / S, 230);
    return [{ x: 0, y: -R[0] * 0.94 }, { x: -half + R[1] + 6, y: -R[1] + 26 }, { x: half - R[2] - 6, y: -R[2] + 26 }][i];
  }

  function rest(q) { return q.set ? Art.centers(man.dx)[q.i] : home(q.i); }

  function drop(q) {
    if (q.i !== placed + 1) { say('Спочатку середня', 'Маленька куля стане головою'); return; }
    const low = Art.centers(man.dx)[placed];
    const off = q.y < low.y + R[placed] * 0.2 ? Logic.placeBall(q.x - low.x, R[placed]) : null;
    if (off === null) { say('Трішки повз', 'Відпусти кулю над сніговиком'); return; }
    man.dx[placed] = off; placed++; q.set = true; q.landed = false; q.vy = 0;
    say(placed === 1 ? 'Тепер голову' : 'Готово!', placed === 1 ? 'Постав маленьку кулю нагору' : '');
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
    if (!grab && placed < 2 && stack[placed + 1].landed) { // підказка, куди ставити
      const low = Art.centers(man.dx)[placed], r = R[placed + 1];
      g.save(); g.translate(W / 2, groundY); g.scale(S, S);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([9, 9]); g.lineDashOffset = -time * 20;
      Art.circle(g, low.x, low.y - (R[placed] + r) * 0.8, r); g.stroke(); g.restore();
    }
  }

  // ---------- 3. Оживає і вбирається ----------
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

  // Шафа: полиця на кожну частину вбрання, на полиці всі варіанти.
  const CHEVRON = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  $('shelves').innerHTML = Object.entries(Art.LOOKS).map(([k, { title, names }]) => `
    <div class="shelf" data-cat="${k}" role="group" aria-label="${title}">
      <p><small>${title}</small><b></b></p>
      <button type="button" class="arrow" data-step="-1" aria-label="${title}: попередній варіант">${CHEVRON('M15 5l-7 7 7 7')}</button>
      <div class="rail">${names.map((n, i) => `<button type="button" class="thing" data-i="${i}" aria-label="${title}: ${n}"><canvas width="120" height="120"></canvas></button>`).join('')}</div>
      <button type="button" class="arrow" data-step="1" aria-label="${title}: наступний варіант">${CHEVRON('M9 5l7 7-7 7')}</button>
    </div>`).join('');
  for (const c of $('shelves').querySelectorAll('canvas')) {
    const t = c.getContext('2d'), b = c.parentElement;
    t.scale(2, 2); t.translate(30, 30); Art.thumb(t, b.closest('.shelf').dataset.cat, +b.dataset.i);
  }
  $('shelves').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const cat = b.closest('.shelf').dataset.cat;
    wear(cat, b.dataset.i ? +b.dataset.i : man[cat] + +b.dataset.step);
  };

  function showLooks(jump) {
    for (const el of $('shelves').children) {
      const i = man[el.dataset.cat], rail = el.querySelector('.rail'), things = rail.children;
      el.querySelector('b').textContent = Art.LOOKS[el.dataset.cat].names[i];
      [...things].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      rail.scrollTo({ left: things[i].offsetLeft - (rail.clientWidth - things[i].offsetWidth) / 2, behavior: jump || calm ? 'auto' : 'smooth' });
    }
  }

  const pops = {}; // коротка анімація щойно вдягненої речі
  const PART = { hands: 'arms', body: 'buttons' };
  function wear(cat, i) {
    const n = Logic.STYLES[cat];
    man[cat] = (i + n) % n; pops[PART[cat] || cat] = 0;
    Sound.pop(man[cat] % 5); showLooks();
  }

  function shuffle() {
    for (const k in Logic.STYLES) { man[k] = Math.floor(Math.random() * Logic.STYLES[k]); pops[PART[k] || k] = 0; }
    Sound.ding(); showLooks();
  }

  // Де стоїть сніговик: біля шафи він посувається, щоб його було видно повністю.
  const view = { x: 0, y: 0, s: 1 };
  function updateView(dt) {
    const to = { x: W / 2, y: groundY, s: S };
    if (stage === 'dress') {
      const c = $('dress').getBoundingClientRect(), side = W >= 700, w = side ? c.left : W, h = side ? H - 40 : c.top - 16;
      to.x = w / 2; to.s = clamp(Math.min(w / 250, (h - 62) / 330), 0.3, 2); to.y = h - (side ? Math.max(0, h - 62 - 330 * to.s) * 0.4 : 0);
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * 9);
    for (const q in view) view[q] += (to[q] - view[q]) * k;
  }

  function tapMan(px, py) {
    const x = (px - view.x) / view.s, y = (py - view.y) / view.s, [, b, c] = Art.centers(man.dx);
    if (Math.abs(x - c.x) < 48 && y > c.y - 90 && y < c.y - 17) wear('hat', man.hat + 1);
    else if (Math.hypot(x - c.x, y - c.y) < 26) wear('nose', man.nose + 1);
    else if (Math.abs(x - c.x) < 48 && y >= c.y + 14 && y < c.y + 56) wear('scarf', man.scarf + 1);
    else if (Math.hypot(x, y + R[0]) < R[0] || Math.hypot(x - b.x, y - b.y) < R[1]) { hop = 0.45; wave = 1.4; Sound.pop(3); }
  }

  function drawMan(x, y, s, who = man) {
    const p = { ...parts };
    if (stage === 'dress') for (const k in pops) if (k in p) p[k] = 0.6 + 0.4 * back(pops[k] / 0.3);
    const up = calm ? 0 : Math.sin(hop / 0.45 * Math.PI) * 34;
    g.save(); g.translate(x, y - up * s); g.scale(s, s);
    Art.snowman(g, who, p, { time: calm ? 0.17 : who === man ? time : time + 1.3, wave: wave > 0 && !calm, blink: time > blinkAt });
    g.restore();
  }

  // ---------- 4. Стенд на двох ----------
  const MINE = 'Мій сніговик', OTHER = 'Сніговик друга';
  function drawStand() {
    const s = clamp(Math.min(W / 440, (H - 150 - 135) / 390), 0.3, 1.6);
    const y = H - 150 - 66 * s - Math.max(0, H - 285 - 390 * s) * 0.35;
    g.save(); g.translate(W / 2, y); g.scale(s, s);
    Art.stand(g, [man.name || MINE, other ? other.name || OTHER : 'Чекає на друга'], calm ? 0.6 : time);
    if (!other) { g.translate(Art.SLOT, -8); Art.ghost(g, calm ? 0 : time); }
    g.restore();
    drawMan(W / 2 - Art.SLOT * s, y - 6 * s, s);
    if (other) drawMan(W / 2 + Art.SLOT * s, y - 6 * s, s, other);
  }

  // Свій і чужий сніговики зберігаються, щоб стенд не зникав після перезавантаження.
  function store() {
    try {
      if (mine) localStorage.setItem('snowman-mine', Logic.encode([man]));
      if (other) localStorage.setItem('snowman-other', Logic.encode([other]));
    } catch {}
  }
  function load(key) { try { return Logic.decode(localStorage.getItem(key))?.[0]; } catch { return null; } }

  // У посиланні першим іде сніговик того, хто надіслав, другим — того, хто отримує.
  function openLink() {
    const men = Logic.decode(location.hash);
    if (!men) return null;
    // Своє ж посилання відкрили на тому самому телефоні: мій сніговик лишається моїм.
    if (mine && Logic.encode([men[0]]) === Logic.encode([man])) men.reverse();
    else if (men[1]) { Object.assign(man, men[1]); mine = true; }
    if (men.length === 2 || !mine || Logic.encode([men[0]]) !== Logic.encode([man])) other = { ...men[0], dents: man.dents };
    try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    store();
    return men;
  }

  async function send() {
    const base = window.claude ? PAGE : location.href.split('#')[0];
    const url = `${base}#${Logic.encode(other ? [man, other] : [man])}`;
    if (!window.claude && navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: 'Зліпи сніговика', url }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (stage === 'stand') say('Посилання скопійовано', 'Встав його в чат і надішли');
    } catch { $('url').value = url; $('link').showModal(); $('url').select(); }
  }

  // ---------- 5. Салют ----------
  let boom = 0;
  function updateStand(dt) {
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

  // ---------- Частинки та сніг ----------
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
      b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      g.globalAlpha = Math.min(1, b.life * 2.5);
      if (b.type === 'dot') { g.fillStyle = b.color; Art.circle(g, b.x, b.y, b.size); g.fill(); }
      else Art.star(g, b.x, b.y, b.size, b.color);
    }
    g.globalAlpha = 1;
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

  // ---------- Листівка ----------
  let shotBlob = null, shotUrl = '', downloads;
  async function postcard() {
    try { await document.fonts.load('800 80px "Shantell Sans"', 'З Новим роком їєі'); } catch {}
    const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 }), k = c.getContext('2d');
    k.scale(2, 2); // малюємо сцену в розмірі 540×675
    Art.scene(k, 540, 675, 330); Art.garland(k, 540, 330, 0.6);
    k.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) { k.globalAlpha = 0.85; Art.circle(k, (i * 137.5) % 540, (i * 83.3) % 675, 1 + (i % 4) * 0.8); k.fill(); }
    k.globalAlpha = 1;
    if (other) {
      k.save(); k.translate(270, 588); k.scale(1.18, 1.18);
      Art.stand(k, [man.name || MINE, other.name || OTHER], 0.6);
      for (const [who, x] of [[man, -1], [other, 1]]) {
        k.save(); k.translate(x * Art.SLOT, -6); Art.snowman(k, who, FULL, { time: 0.17, wave: true }); k.restore();
      }
    } else { k.save(); k.translate(258, 640); k.scale(1.4, 1.4); Art.snowman(k, man, FULL, { time: 0.17, wave: true }); }
    k.restore();
    Art.text(k, 'З Новим', 270, 78, 64, true); Art.text(k, `${YEAR} роком!`, 270, 144, 64, true);
    shotBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (!shotBlob) return;
    URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(shotBlob);
    $('shot').src = shotUrl;
    $('note').textContent = 'На телефоні можна затримати палець на картинці й зберегти її.';
    if (!$('postcard').open) $('postcard').showModal();
  }

  // Усередині claude.ai звичайне завантаження закрите, там файл віддає сама платформа.
  if (window.claude?.use) {
    $('save').hidden = true;
    window.claude.use('downloads').then((d) => { downloads = d; $('save').hidden = !d; }, () => {});
  }
  async function save() {
    const filename = `snihovyk-${YEAR}.png`;
    if (!downloads) { Object.assign(document.createElement('a'), { href: shotUrl, download: filename }).click(); return; }
    try { await downloads.save({ filename, data: shotBlob }); }
    catch { $('note').textContent = 'Файл не збережено. Спробуй затримати палець на картинці.'; }
  }

  // ---------- Введення ----------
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
    if (e.key.startsWith('Arrow')) { keys.add(e.key); Sound.unlock(); if (!document.querySelector('dialog[open]')) e.preventDefault(); }
    if (e.key === 'Enter' && !e.repeat && stage === 'stack' && placed < 2 && document.activeElement === document.body) {
      const q = stack[placed + 1], low = Art.centers(man.dx)[placed];
      grab = null; q.x = low.x; q.y = low.y - 200; drop(q);
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.key));
  addEventListener('blur', () => { keys.clear(); pointer.down = false; grab = null; });
  addEventListener('resize', () => { resize(); if (stage === 'dress') showLooks(true); });

  document.addEventListener('click', (e) => { if (e.target.closest('button')) Sound.unlock(); }, true);
  $('shuffle').onclick = shuffle;
  const click = (id, fn) => { $(id).onclick = () => { document.activeElement.blur(); fn(); }; };
  click('ready', () => { $('name').value = man.name; $('sign').showModal(); });
  $('sign').querySelector('form').onsubmit = (e) => {
    e.preventDefault(); $('sign').close();
    man.name = Logic.cleanName($('name').value); mine = true; store(); go('stand');
  };
  click('send', send);
  click('edit', () => go('dress'));
  click('fresh', () => go('roll'));
  click('toStand', () => { Object.assign(man, load('snowman-mine')); go('stand'); });
  $('linkClose').onclick = () => $('link').close();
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
    ({ roll: updateRoll, stack: updateStack, alive: updateAlive, stand: updateStand }[stage])?.(dt);

    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back2, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    Art.garland(g, W, hor, calm ? 0.6 : time);
    if (stage === 'roll') drawRoll();
    else if (stage === 'stack') drawStack();
    else if (stage === 'stand') drawStand();
    else { updateView(dt); drawMan(view.x, view.y, view.s); }
    drawFlakes(dt); drawBits(dt);
    requestAnimationFrame(frame);
  }

  // Є обидва сніговики — одразу стенд, інакше спершу ліпимо свого.
  function start() {
    const saved = load('snowman-mine'), friend = load('snowman-other');
    if (saved) { Object.assign(man, saved); mine = true; }
    if (friend) other = { ...friend, dents: man.dents };
    const men = openLink();
    if (men && mine) go('stand');
    else {
      go('roll');
      if (men) say(other.name ? `${other.name} чекає!` : 'На тебе чекають!', 'Води пальцем по снігу і зліпи свого поруч');
    }
  }
  addEventListener('hashchange', () => { if (Logic.decode(location.hash)) start(); });

  resize(); muteUi(); start(); requestAnimationFrame(frame);
}
