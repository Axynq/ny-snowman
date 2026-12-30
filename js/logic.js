// Чистая игровая логика: без DOM, поэтому её можно тестировать в Node.
const Logic = {
  START_R: 12,
  BALLS: [
    { r: 62, name: 'Большой шар' },
    { r: 47, name: 'Средний шар' },
    { r: 34, name: 'Маленький шар' },
  ],
  GROWTH: 0.06,
  LIVES: ['hat', 'scarf', 'nose'],
  ITEMS: {
    gift: { points: 10 },
    carrot: { points: 5 },
    icicle: { points: 0, bad: true },
  },

  // Снежное поле: сетка клеток, где 1 — свежий снег, 0 — всё собрано.
  createField(w, h, cell = 7) {
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    return { w, h, cell, cols, rows, snow: new Float32Array(cols * rows).fill(1) };
  },

  // Собирает снег под шаром и возвращает площадь собранного.
  scoop(f, x, y, r) {
    const R = r * 0.8, soft = f.cell * 1.3, out = R + soft;
    const c0 = Math.max(0, Math.floor((x - out) / f.cell)), c1 = Math.min(f.cols - 1, Math.floor((x + out) / f.cell));
    const r0 = Math.max(0, Math.floor((y - out) / f.cell)), r1 = Math.min(f.rows - 1, Math.floor((y + out) / f.cell));
    let got = 0;
    for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
      const d = Math.hypot((i + 0.5) * f.cell - x, (j + 0.5) * f.cell - y);
      const left = Math.max(0, Math.min(1, (d - R) / soft));
      const k = j * f.cols + i;
      if (f.snow[k] > left) { got += f.snow[k] - left; f.snow[k] = left; }
    }
    return got * f.cell * f.cell;
  },

  // Снег понемногу нарастает, поэтому собрать всё «в ноль» и застрять нельзя.
  snowfall(f, dt, rate = 0.025) {
    for (let k = 0; k < f.snow.length; k++) f.snow[k] = Math.min(1, f.snow[k] + rate * dt);
  },

  grow(r, area, max) {
    return Math.min(max, Math.sqrt(r * r + area * Logic.GROWTH));
  },

  // Ставим шар сверху: null — промахнулись, иначе смещение, при котором он не упадёт.
  placeBall(dx, lowerR) {
    if (Math.abs(dx) > lowerR * 1.3) return null;
    const lim = lowerR * 0.42;
    return Math.max(-lim, Math.min(lim, dx));
  },

  // Насколько ровный снеговик, в процентах.
  evenness(offsets, radii) {
    const worst = offsets.reduce((s, o, i) => s + Math.abs(o) / (radii[i] * 0.42), 0) / offsets.length;
    return Math.round(100 * (1 - worst));
  },

  // Сложность мини-игры плавно растёт со временем.
  difficulty(t) {
    return {
      speed: Math.min(520, 190 + t * 5),
      every: Math.max(0.36, 0.95 - t * 0.011),
      bad: Math.min(0.5, 0.2 + t * 0.005),
    };
  },

  pickItem(t, rnd) {
    if (rnd < Logic.difficulty(t).bad) return 'icicle';
    return rnd > 0.72 ? 'gift' : 'carrot';
  },

  catchItem(state, kind) {
    const it = Logic.ITEMS[kind];
    const hits = state.hits + (it.bad ? 1 : 0);
    return { score: state.score + it.points, hits, over: hits >= Logic.LIVES.length };
  },

  parseBest(s) {
    const n = Number.parseInt(s, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },

  // До лета поздравляем с наступившим годом, потом с наступающим.
  newYear(date) {
    return date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0);
  },
};
if (typeof module !== 'undefined') module.exports = Logic;
