// Дрібні інструменти малювання, спільні для сцени й одягу.
const Pen = {
  INK: '#17324a',
  // Повторювана «випадковість», щоб малюнок не стрибав під час перемальовування.
  seeded(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; },
  circle(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); },
  ellipse(g, x, y, a, b, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, Math.PI * 2); },
  star(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath(); g.fill();
  },
  heart(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath(); g.moveTo(x, y + r);
    g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4);
    g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); g.fill();
  },
  // Леопардові плями на прямокутнику; форму задає clip.
  leopard(g, x, y, w, h, step = 11) {
    const rnd = Pen.seeded(99);
    g.fillStyle = '#eab765'; g.fillRect(x, y, w, h);
    g.strokeStyle = '#3d2417'; g.lineWidth = step * 0.2; g.lineCap = 'round';
    for (let j = 0; j * step < h + step; j++) for (let i = 0; i * step < w + step; i++) {
      const px = x + (i + (j % 2) / 2 + (rnd() - 0.5) * 0.35) * step, py = y + (j + (rnd() - 0.5) * 0.35) * step;
      const r = step * (0.24 + rnd() * 0.1), a = rnd() * 6;
      g.fillStyle = '#c07f38'; Pen.ellipse(g, px, py, r, r * 0.8, a); g.fill();
      g.beginPath(); g.arc(px, py, r, a, a + 2.1); g.stroke();
      g.beginPath(); g.arc(px, py, r, a + 3, a + 4.8); g.stroke();
    }
  },
  // Рядок вишивки хрестиком: червоні ромби з чорними цятками.
  stitch(g, x, y, w, size, vertical) {
    for (let k = size / 2; k < w; k += size) {
      const px = vertical ? x : x + k, py = vertical ? y + k : y, q = size * 0.46;
      g.fillStyle = '#cf2434'; g.beginPath(); g.moveTo(px, py - q); g.lineTo(px + q, py); g.lineTo(px, py + q); g.lineTo(px - q, py); g.fill();
      g.fillStyle = '#1d1a22'; g.fillRect(px - size * 0.12, py - size * 0.12, size * 0.24, size * 0.24);
    }
  },
};
