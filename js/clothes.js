// Гардероб: усі речі, їхні назви та пози. Порядок не можна змінювати: номери речей зберігаються в посиланнях.
const Clothes = (() => {
  const { INK, circle, ellipse, star, heart, leopard, stitch } = Pen;

  const LOOKS = {
    hat: { title: 'Шапка', names: ['Циліндр', 'Ковпак', 'Відро', 'Вушанка', 'Леопардова', 'Корона', 'Віночок', 'Навушники', 'Роги'] },
    eyes: { title: 'Очі', names: ['Звичайні', 'Окуляри', 'Щасливі', 'Закохані', 'З віями', 'Підморг'] },
    nose: { title: 'Ніс', names: ['Морквина', 'Шишка', 'Льодяник', 'Ґудзик', 'Серце'] },
    scarf: { title: 'Шарф', names: ['Червоний', 'Зелений', 'Синій', 'Рожевий', 'Леопардовий', 'Вишитий', 'Картатий', 'Метелик'] },
    body: { title: 'Одяг', names: ['Ґудзики', 'Вишиванка', 'Шубка', 'Жилет', 'Тільняшка', 'Светр'] },
    hands: { title: 'Ручки', names: ['Гілочки', 'Рукавиці', 'Леопардові', 'Вогники', 'Тростинка', 'Мітла', 'Кулька'] },
    pose: { title: 'Поза', names: ['Спокійна', 'Привіт!', 'Руки в боки', 'Ура!', 'Танець', 'Деб', 'Обійми'] },
  };

  // Поза: лікоть і кисть кожної руки від плеча (x назовні, y вниз), нахил тіла й голови, підскок.
  function pose(kind, t, wave) {
    const s = Math.sin(t * 1.7), calm = [26, -4, 52, -16 + s * 3], w = Math.sin(t * 9);
    const hi = [28, -12, 42 + w * 11, -48 + Math.abs(w) * 4], base = { l: calm, r: calm, tilt: 0, head: 0, up: 0 };
    if (kind === 0) return wave ? { ...base, r: hi } : base;
    if (kind === 1) return { ...base, r: hi, head: 0.06 };
    if (kind === 2) return { ...base, l: [38, 6, 10, 32], r: [38, 6, 10, 32], head: s * 0.03 };
    if (kind === 3) { const j = Math.abs(Math.sin(t * 5)); return { ...base, l: [25, -18, 38, -56 - j * 5], r: [25, -18, 38, -56 - j * 5], up: j * 9 }; }
    if (kind === 4) {
      const d = Math.sin(t * 5), arm = (k) => [30, -6 - k * 12, 50 - k * 4, -14 - k * 34];
      return { l: arm(d), r: arm(-d), tilt: d * 0.07, head: -d * 0.12, up: Math.abs(Math.cos(t * 5)) * 5 };
    }
    if (kind === 5) return { ...base, l: [32, -30, -14, -50], r: [30, -22, 60, -46], head: -0.24, tilt: 0.04, front: true };
    return { ...base, l: [32, 8, 64, -4 + s * 3], r: [32, 8, 64, -4 + s * 3], head: s * 0.05 };
  }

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
      g.fillStyle = '#fff'; circle(g, 45, -21, 9); g.fill();
      g.fillStyle = '#cfe4ef'; circle(g, 47, -18, 5.5); g.fill(); g.fillStyle = '#fff'; circle(g, 44, -22, 6); g.fill();
    } else if (kind === 2) {
      g.save(); g.rotate(-0.12);
      const m = g.createLinearGradient(-30, 0, 30, 0);
      m.addColorStop(0, '#7f98a8'); m.addColorStop(0.3, '#dbe8ee'); m.addColorStop(1, '#6b8394');
      g.strokeStyle = '#5d7484'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 4, 32, 0.15, Math.PI - 0.15); g.stroke();
      g.fillStyle = m; g.beginPath(); g.moveTo(-32, 5); g.lineTo(-23, -38); g.quadraticCurveTo(0, -44, 23, -38); g.lineTo(32, 5); g.quadraticCurveTo(0, 14, -32, 5); g.fill();
      g.strokeStyle = 'rgba(50,75,95,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-29, -8); g.quadraticCurveTo(0, 0, 29, -8); g.stroke();
      g.restore();
    } else if (kind === 3) {
      g.fillStyle = '#5b3a2c'; g.beginPath(); g.moveTo(-31, 8); g.bezierCurveTo(-36, -36, 36, -36, 31, 8); g.fill();
      g.fillStyle = '#8a5b43';
      for (const s of [-1, 1]) { ellipse(g, s * 33, 23, 10, 20, s * -0.15); g.fill(); }
      g.beginPath(); g.roundRect(-34, -10, 68, 21, 10); g.fill();
      g.fillStyle = '#a87659'; g.beginPath(); g.roundRect(-30, -9, 60, 8, 4); g.fill();
      star(g, 0, 1, 7, '#d92f3a');
    } else if (kind === 4) { // леопардова з вушками
      for (const s of [-1, 1]) {
        g.fillStyle = '#6b3f22'; g.beginPath(); g.moveTo(s * 10, -24); g.quadraticCurveTo(s * 24, -50, s * 32, -48); g.quadraticCurveTo(s * 38, -28, s * 29, -8); g.fill();
        g.fillStyle = '#ff9db0'; g.beginPath(); g.moveTo(s * 18, -26); g.quadraticCurveTo(s * 26, -42, s * 30, -41); g.quadraticCurveTo(s * 32, -27, s * 27, -16); g.fill();
      }
      g.save(); g.beginPath(); g.moveTo(-32, 8); g.bezierCurveTo(-36, -44, 36, -44, 32, 8); g.clip();
      leopard(g, -36, -36, 74, 48); g.fillStyle = 'rgba(70,30,10,.2)'; ellipse(g, 34, -4, 20, 40, 0.3); g.fill(); g.restore();
      g.fillStyle = '#4a2a1a'; g.beginPath(); g.roundRect(-35, 0, 70, 13, 6.5); g.fill();
      g.fillStyle = '#6b4029'; g.beginPath(); g.roundRect(-31, 2, 62, 4, 2); g.fill();
    } else if (kind === 5) { // корона
      g.fillStyle = '#c98a17'; ellipse(g, 0, 3, 29, 7); g.fill();
      g.fillStyle = '#ffcf4d'; g.beginPath(); g.moveTo(-29, 4); g.lineTo(-34, -32); g.lineTo(-16, -14); g.lineTo(0, -40); g.lineTo(16, -14); g.lineTo(34, -32); g.lineTo(29, 4); g.quadraticCurveTo(0, 15, -29, 4); g.fill();
      g.fillStyle = '#e9ad2c'; g.beginPath(); g.moveTo(8, 8); g.lineTo(16, -14); g.lineTo(34, -32); g.lineTo(29, 4); g.quadraticCurveTo(20, 8, 8, 8); g.fill();
      for (const [x, y, c] of [[-34, -33, '#ff5a7a'], [0, -41, '#4db8ff'], [34, -33, '#ff5a7a']]) { g.fillStyle = c; circle(g, x, y, 4.5); g.fill(); }
      for (const [x, y, c] of [[-17, 0, '#4db8ff'], [0, 3, '#e0353c'], [17, 0, '#4db8ff']]) { g.fillStyle = c; ellipse(g, x, y, 4, 5); g.fill(); }
    } else if (kind === 6) { // віночок зі стрічками
      g.lineWidth = 4.5; g.lineCap = 'round';
      ['#e0353c', '#ffd23f', '#2f7fe0', '#fff', '#2fa866'].forEach((c, i) => {
        g.strokeStyle = c; g.beginPath(); g.moveTo(31, 10); g.quadraticCurveTo(38 + i * 5, 30, 36 + i * 4.5, 58 - i * 5); g.stroke();
      });
      const at = (k) => [k * 35, 13 - 20 * Math.sqrt(Math.max(0, 1 - k * k * 0.95))];
      g.fillStyle = '#2f8f55';
      for (let i = 0; i < 14; i++) { const [x, y] = at(-1 + i / 6.5); ellipse(g, x, y + (i % 2 ? 6 : -7), 7, 3.4, i); g.fill(); }
      ['#ffd23f', '#e0353c', '#fff', '#3d8bea', '#e0353c', '#fff', '#ffd23f'].forEach((c, i) => {
        const [x, y] = at(-1 + i / 3), r = i === 3 ? 6 : 5;
        g.fillStyle = c; for (let a = 0; a < 5; a++) { circle(g, x + Math.cos(a * 1.257) * r, y + Math.sin(a * 1.257) * r, r * 0.78); g.fill(); }
        g.fillStyle = c === '#ffd23f' ? '#a85a1c' : '#ffc933'; circle(g, x, y, r * 0.55); g.fill();
      });
    } else if (kind === 7) { // навушники
      g.strokeStyle = '#ff6f98'; g.lineWidth = 7; g.beginPath(); g.arc(0, 32, 37, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
      g.strokeStyle = '#ffb3c7'; g.lineWidth = 2; g.beginPath(); g.arc(0, 32, 38, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
      for (const s of [-1, 1]) {
        g.fillStyle = '#ff9dba';
        for (let a = 0; a < 9; a++) { circle(g, s * 36 + Math.cos(a * 0.7) * 8, 30 + Math.sin(a * 0.7) * 10, 5); g.fill(); }
        g.fillStyle = '#ffc6d7'; ellipse(g, s * 36 - 2, 28, 7, 9); g.fill();
      }
    } else { // оленячі роги
      g.lineCap = 'round';
      for (const s of [-1, 1]) {
        g.strokeStyle = '#8a5a3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 13, 0); g.quadraticCurveTo(s * 16, -24, s * 32, -44); g.stroke();
        g.lineWidth = 4.5; g.beginPath(); g.moveTo(s * 17, -20); g.lineTo(s * 34, -24); g.moveTo(s * 22, -31); g.lineTo(s * 17, -48); g.stroke();
        g.fillStyle = '#8a5a3c'; ellipse(g, s * 31, 3, 11, 6, s * -0.4); g.fill(); g.fillStyle = '#ffb6bf'; ellipse(g, s * 32, 3, 7, 3, s * -0.4); g.fill();
      }
      g.strokeStyle = '#d92f3a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 34, 34, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
      g.fillStyle = '#ffd166'; circle(g, 0, 2, 4.5); g.fill();
    }
  }

  const SCARVES = [['#d92f3a', '#fff1e6'], ['#1f8a5b', '#ffd166'], ['#2456b8', '#bfe3ff'], ['#ff7a9c', '#fff1e6'], ['#6b3f22'], ['#fffaf0'], ['#c8323c'], ['#d92f3a']];

  function scarf(g, kind, time) {
    // Початок координат — шия.
    const [a, b] = SCARVES[kind], sway = Math.sin(time * 2.2) * 3;
    if (kind === 7) {
      for (const s of [-1, 1]) {
        g.fillStyle = a; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(s * 12, -10, s * 30, -14, s * 31, -4); g.lineTo(s * 31, 18); g.bezierCurveTo(s * 30, 26, s * 12, 22, 0, 9); g.fill();
        g.fillStyle = '#a81f30'; g.beginPath(); g.moveTo(s * 5, 7); g.lineTo(s * 22, 2); g.lineTo(s * 22, 12); g.fill();
        g.fillStyle = '#fff'; for (const [x, y] of [[26, -4], [27, 8], [22, 17]]) { circle(g, s * x, y, 1.9); g.fill(); }
      }
      g.fillStyle = '#f0525c'; g.beginPath(); g.roundRect(-7, -1, 14, 16, 5); g.fill(); return;
    }
    // Візерунок для готової форми: спершу обрізаємо, потім малюємо.
    const print = (x, y, w, h) => {
      if (kind === 4) leopard(g, x, y, w, h, 9);
      if (kind === 6) {
        g.fillStyle = 'rgba(30,20,40,.45)'; for (let k = x; k < x + w; k += 12) g.fillRect(k, y, 5, h); for (let k = y; k < y + h; k += 12) g.fillRect(x, k, w, 5);
        g.fillStyle = 'rgba(255,240,200,.75)'; for (let k = x + 8; k < x + w; k += 12) g.fillRect(k, y, 1.3, h); for (let k = y + 8; k < y + h; k += 12) g.fillRect(x, k, w, 1.3);
      }
    };
    const tail = (x, len, sw) => {
      g.save(); g.translate(x, 6); g.rotate(-0.12 + sw * 0.02);
      g.strokeStyle = kind === 5 ? '#cf2434' : a; g.lineWidth = 2.4;
      for (let k = -6; k <= 7; k += 4.3) { g.beginPath(); g.moveTo(k, len - 1); g.lineTo(k, len + 6); g.stroke(); }
      g.beginPath(); g.roundRect(-8, 0, 17, len, 3); g.fillStyle = a; g.fill(); g.clip(); print(-8, 0, 17, len);
      if (b) { g.fillStyle = b; g.fillRect(-8, len - 20, 17, 5); g.fillRect(-8, len - 11, 17, 5); }
      if (kind === 5) { stitch(g, -8, len - 8, 18, 6); stitch(g, -8, len - 16, 18, 6); }
      g.restore();
    };
    tail(22, 40, sway); tail(14, 52, -sway);
    g.save(); g.beginPath(); g.moveTo(-32, -8); g.quadraticCurveTo(0, 9, 32, -8); g.quadraticCurveTo(39, 2, 33, 10); g.quadraticCurveTo(0, 27, -33, 10); g.quadraticCurveTo(-39, 2, -32, -8);
    g.fillStyle = a; g.fill(); g.clip(); print(-40, -12, 80, 40);
    if (b) { g.strokeStyle = b; g.lineWidth = 5; for (let x = -28; x < 40; x += 16) { g.beginPath(); g.moveTo(x - 3, -14); g.lineTo(x + 2, 28); g.stroke(); } }
    if (kind === 5) for (let x = -33; x < 36; x += 7.4) stitch(g, x - 3, 9 - x * x * 0.0085, 7, 7);
    g.fillStyle = 'rgba(20,30,60,.16)'; g.beginPath(); g.moveTo(-40, 8); g.quadraticCurveTo(0, 22, 40, 6); g.lineTo(40, 30); g.lineTo(-40, 30); g.fill();
    g.restore();
    g.save(); g.beginPath(); g.roundRect(9, 0, 20, 19, 7); g.fillStyle = a; g.fill(); g.clip(); print(9, 0, 20, 19);
    g.fillStyle = kind === 5 ? 'rgba(30,50,90,.14)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.roundRect(11, 2, 8, 14, 4); g.fill(); g.restore();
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
    } else if (kind === 2) {
      g.fillStyle = '#e0353c'; circle(g, 1, 1, 9.5); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.beginPath();
      for (let a = 0; a < 11; a += 0.3) g.lineTo(1 + Math.cos(a) * a * 0.78, 1 + Math.sin(a) * a * 0.78);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,.6)'; ellipse(g, -3, -4, 2.6, 1.6, -0.6); g.fill();
    } else if (kind === 3) {
      g.fillStyle = '#1c5fae'; circle(g, 1, 2, 9.5); g.fill(); g.fillStyle = '#3f8be0'; circle(g, 1, 1, 8.8); g.fill();
      g.strokeStyle = '#1c5fae'; g.lineWidth = 1.4; circle(g, 1, 1, 6.2); g.stroke();
      g.fillStyle = '#123d73'; for (const [x, y] of [[-1, -1], [3, -1], [-1, 3], [3, 3]]) { circle(g, x, y, 1.2); g.fill(); }
    } else {
      heart(g, 1, 1, 9, '#e0353c'); g.fillStyle = 'rgba(255,255,255,.6)'; ellipse(g, -3.5, -2.5, 2.4, 1.5, -0.6); g.fill();
    }
  }

  // Одне око: side -1 ліве, 1 праве.
  function eye(g, kind, side, blink) {
    const open = () => {
      g.fillStyle = INK; ellipse(g, 0, 0, 4.6, blink ? 0.8 : 5.8); g.fill();
      if (!blink) { g.fillStyle = '#fff'; circle(g, -1.4, -2, 1.7); g.fill(); }
    };
    const arc = () => { g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, 3, 6, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); };
    if (kind === 1) {
      g.strokeStyle = '#1b2230'; g.lineWidth = 3; g.beginPath(); g.moveTo(-side * 14, -3); g.lineTo(side * 20, -4); g.stroke();
      g.fillStyle = '#1b2230'; g.beginPath(); g.roundRect(-10, -7, 20, 15, [3, 3, 8, 8]); g.fill();
      g.fillStyle = 'rgba(150,215,255,.55)'; g.beginPath(); g.moveTo(-6, -5); g.lineTo(0, -5); g.lineTo(-5, 4); g.lineTo(-8, 1); g.fill();
    } else if (kind === 2) arc();
    else if (kind === 3) { heart(g, 0, 0, 7.5, '#e0353c'); g.fillStyle = 'rgba(255,255,255,.7)'; circle(g, -3.2, -2.8, 1.5); g.fill(); }
    else if (kind === 4) {
      g.fillStyle = '#7fb4ff'; g.beginPath(); g.ellipse(0, -1.5, 7.5, 8.5, 0, Math.PI, 0); g.fill(); open();
      g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round';
      for (const [x, y] of [[4, -10], [8, -7], [10, -3]]) { g.beginPath(); g.moveTo(side * x * 0.45, y * 0.5); g.lineTo(side * x, y); g.stroke(); }
    } else if (kind === 5 && side > 0) arc();
    else open();
  }

  // Одяг на середній кулі: початок координат — її центр.
  function coat(g, kind, r) {
    const button = (y, c) => { g.fillStyle = c; circle(g, 1, y, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; circle(g, -0.5, y - 1.7, 1.5); g.fill(); };
    if (kind) {
      g.save(); circle(g, 0, 0, r + 1.5); g.clip();
      const open = (paint) => { // розстебнуті поли
        for (const s of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(s * 20, -r - 4); g.quadraticCurveTo(s * 5, -6, s * 9, r + 4); g.lineTo(s * (r + 6), r + 4); g.lineTo(s * (r + 6), -r - 4); g.clip(); paint(); g.restore(); }
      };
      if (kind === 1) {
        g.fillStyle = '#fffaf0'; g.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8);
        for (const x of [-9, 0, 9]) stitch(g, x, -r, r * 2, 9, true);
        for (const s of [-1, 1]) stitch(g, s * (r - 9), -r, r * 2, 9, true);
      } else if (kind === 2) {
        open(() => leopard(g, -r - 4, -r - 4, r * 2 + 8, r * 2 + 8, 13));
        g.fillStyle = '#6b4029';
        for (const s of [-1, 1]) for (let y = -r; y < r + 4; y += 8) { const k = (y + 4) / r; circle(g, s * (7 + (k < 0 ? k * k * 13 : k * 3)), y, 5); g.fill(); }
      } else if (kind === 3) {
        open(() => { g.fillStyle = '#c42b38'; g.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8); g.fillStyle = '#ffcf4d'; for (const s of [-1, 1]) g.fillRect(s * 28 - 8, 14, 16, 3); });
      } else if (kind === 4) {
        g.fillStyle = '#fff'; g.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8);
        g.strokeStyle = '#1f4f96'; g.lineWidth = 6; for (let y = -r - 8; y < r; y += 14) { g.beginPath(); g.moveTo(-r - 4, y); g.quadraticCurveTo(0, y + 16, r + 4, y); g.stroke(); }
      } else {
        g.fillStyle = '#1f7f5c'; g.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8);
        g.strokeStyle = '#fff3df'; g.lineWidth = 3.4; g.lineJoin = 'round';
        for (const y of [-13, 31]) { g.beginPath(); for (let i = 0; i < 13; i++) g.lineTo(-r - 3 + i * 8.4, y + (i % 2 ? 6 : 0)); g.stroke(); }
        heart(g, 0, 12, 11, '#e0353c'); star(g, -27, 12, 7, '#ffd166'); star(g, 27, 12, 7, '#ffd166');
      }
      const f = g.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.2, 0, 0, r + 2);
      f.addColorStop(0, 'rgba(255,255,255,.18)'); f.addColorStop(0.55, 'rgba(20,50,90,0)'); f.addColorStop(1, 'rgba(20,40,80,.32)');
      g.fillStyle = f; g.fillRect(-r - 4, -r - 4, r * 2 + 8, r * 2 + 8); g.restore();
    }
    if (kind === 0 || kind === 2) for (const y of [4, 25]) button(y, INK);
    if (kind === 3) for (const y of [2, 20]) button(y, '#e0a021');
  }

  // Рука від плеча; a = [лікоть x, y, кисть x, y].
  function arm(g, side, a, kind, time) {
    const [ex, ey, hx, hy] = a;
    g.save(); g.scale(side, 1); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#6b4433'; g.lineWidth = 6; g.beginPath(); g.moveTo(-4, 1); g.quadraticCurveTo(ex * 0.55, ey * 0.7, ex, ey); g.lineTo(hx, hy); g.stroke();
    g.translate(hx, hy);
    if (side > 0 || kind === 3) { g.save(); held(g, kind, time); g.restore(); }
    g.rotate(Math.atan2(hy - ey, hx - ex));
    if (kind === 1 || kind === 2) {
      const c = kind === 1 ? '#d92f3a' : '#eab765';
      g.fillStyle = c; ellipse(g, 5, -9, 5, 8, 0.5); g.fill();
      g.save(); ellipse(g, 10, 0, 14, 10.5); g.fill(); g.clip(); if (kind === 2) leopard(g, -6, -12, 34, 26, 8); else { heart(g, 11, 0, 4.5, '#fff1e6'); } g.restore();
      g.fillStyle = kind === 1 ? '#fff' : '#4a2a1a'; g.beginPath(); g.roundRect(-9, -9, 9, 18, 4); g.fill();
    } else {
      g.lineWidth = 4; g.beginPath(); g.moveTo(-5, 0); g.lineTo(9, -11); g.moveTo(0, 0); g.lineTo(15, 0); g.moveTo(-3, 0); g.lineTo(9, 10); g.stroke();
    }
    g.restore();
  }

  // Те, що сніговик тримає в руці.
  function held(g, kind, time) {
    if (kind === 3) {
      g.strokeStyle = '#6d7780'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, 8); g.lineTo(5, -30); g.stroke();
      const n = Math.floor(time * 12);
      g.strokeStyle = '#ffb52e'; g.lineWidth = 1.8; g.beginPath();
      for (let i = 0; i < 12; i++) { const q = i * 0.5236 + n * 0.7, r = 9 + ((i * 7 + n * 5) % 9); g.moveTo(5 + Math.cos(q) * 4, -31 + Math.sin(q) * 4); g.lineTo(5 + Math.cos(q) * r, -31 + Math.sin(q) * r); }
      g.stroke(); star(g, 5, -31, 7, '#fff3b0');
    } else if (kind === 4) {
      const cane = () => { g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -26); g.bezierCurveTo(0, -46, 24, -46, 24, -27); };
      g.strokeStyle = '#c9a9ae'; g.lineWidth = 10; cane(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 8.5; cane(); g.stroke();
      g.save(); g.lineCap = 'butt'; g.setLineDash([6, 7]); g.strokeStyle = '#d92f3a'; cane(); g.stroke(); g.restore();
    } else if (kind === 5) {
      g.strokeStyle = '#a8713d'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 78); g.lineTo(0, -30); g.stroke();
      g.fillStyle = '#e3b04b'; g.beginPath(); g.moveTo(-5, -28); g.quadraticCurveTo(-20, -48, -15, -70); g.lineTo(15, -70); g.quadraticCurveTo(20, -48, 5, -28); g.fill();
      g.strokeStyle = '#b57f28'; g.lineWidth = 1.6; for (const x of [-8, 0, 8]) { g.beginPath(); g.moveTo(x * 0.4, -32); g.lineTo(x, -68); g.stroke(); }
      g.strokeStyle = '#d92f3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-7, -34); g.lineTo(7, -34); g.stroke();
    } else if (kind === 6) {
      const x = 8 + Math.sin(time * 1.5) * 5;
      g.strokeStyle = '#4d6b7d'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(-4, -20, x, -44); g.stroke();
      heart(g, x, -62, 19, '#e8384a'); g.fillStyle = 'rgba(255,255,255,.6)'; ellipse(g, x - 9, -71, 5, 3, -0.7); g.fill();
    }
  }

  return { LOOKS, pose, hat, scarf, nose, eye, coat, arm };
})();
