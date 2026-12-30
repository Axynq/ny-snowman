// Чиста ігрова логіка: без DOM, тому її можна тестувати в Node.
const Logic = {
  START_R: 12,
  BALLS: [
    { r: 62, name: 'Велика куля' },
    { r: 47, name: 'Середня куля' },
    { r: 34, name: 'Маленька куля' },
  ],
  GROWTH: 0.06,
  NAME_MAX: 12,
  // Скільки речей на кожній полиці. Нові полиці дописуємо лише в кінець: порядок є частиною посилання.
  STYLES: { hat: 9, scarf: 8, nose: 5, eyes: 6, hands: 7, pose: 7, body: 6 },

  // Снігове поле: сітка клітинок, де 1 — свіжий сніг, 0 — усе зібрано.
  createField(w, h, cell = 7) {
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    return { w, h, cell, cols, rows, snow: new Float32Array(cols * rows).fill(1) };
  },

  // Збирає сніг під кулею і повертає зібрану площу.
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

  // Сніг потроху наростає, тому зібрати все «в нуль» і застрягти не можна.
  snowfall(f, dt, rate = 0.025) {
    for (let k = 0; k < f.snow.length; k++) f.snow[k] = Math.min(1, f.snow[k] + rate * dt);
  },

  grow(r, area, max) {
    return Math.min(max, Math.sqrt(r * r + area * Logic.GROWTH));
  },

  // Ставимо кулю зверху: null — промах, інакше зсув, за якого вона не впаде.
  placeBall(dx, lowerR) {
    if (Math.abs(dx) > lowerR * 1.3) return null;
    const lim = lowerR * 0.42;
    return Math.max(-lim, Math.min(lim, dx));
  },

  // Наскільки рівний сніговик, у відсотках.
  evenness(offsets, radii) {
    const worst = offsets.reduce((s, o, i) => s + Math.abs(o) / (radii[i] * 0.42), 0) / offsets.length;
    return Math.round(100 * (1 - worst));
  },

  // Сніговики передаються в самому посиланні: лише латинські літери, цифри й дефіси.
  // snow-<зсуви та вбрання>-<ім'я у hex>, другий сніговик дописується так само.
  encode(men) {
    return 'snow' + men.map((m) => {
      const name = [...m.name].slice(0, Logic.NAME_MAX).join('');
      const hex = name.split('').map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
      return `-${m.dx.map((d) => String(Math.round(d) + 50).padStart(2, '0')).join('')}${Object.keys(Logic.STYLES).map((k) => m[k]).join('')}-${hex || '0'}`;
    }).join('');
  },

  // Посилання могли обрізати або зіпсувати, тоді повертаємо null.
  decode(hash) {
    const h = String(hash || '').replace(/^#/, '');
    // 7 цифр мали перші посилання, де були тільки шапка, шарф і ніс.
    if (!/^snow(-(\d{7}|\d{11})-(0|([0-9a-f]{4}){1,24})){1,2}$/.test(h)) return null;
    const men = [...h.matchAll(/-(\d\d)(\d\d)(\d{3,7})-([0-9a-f]+)/g)].map(([, a, b, look, hex]) => ({
      dx: [a, b].map((v, i) => {
        const lim = Logic.BALLS[i].r * 0.42;
        return Math.max(-lim, Math.min(lim, v - 50));
      }),
      ...Object.fromEntries(Object.keys(Logic.STYLES).map((k, i) => [k, +(look[i] || 0)])),
      name: hex === '0' ? '' : Logic.cleanName(hex.match(/.{4}/g).map((c) => String.fromCharCode(parseInt(c, 16))).join('')),
    }));
    return men.every((m) => Object.entries(Logic.STYLES).every(([k, n]) => m[k] < n)) ? men : null;
  },

  cleanName(s) {
    return [...String(s).replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, Logic.NAME_MAX).join('');
  },

  // До літа вітаємо з роком, що настав, а потім із прийдешнім.
  newYear(date) {
    return date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0);
  },
};
if (typeof module !== 'undefined') module.exports = Logic;
