const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

test('по свежему снегу шар растёт, по тому же месту почти нет', () => {
  const f = L.createField(400, 400);
  const first = L.scoop(f, 200, 200, 30);
  assert.ok(first > 1500);
  assert.ok(L.scoop(f, 200, 200, 30) < 1);
});

test('за краем поля ничего не ломается', () => {
  const f = L.createField(100, 100);
  assert.equal(L.scoop(f, -500, 900, 30), 0);
  assert.ok(L.scoop(f, 0, 0, 30) > 0);
});

test('шар не перерастает цель', () => {
  assert.equal(L.grow(60, 1e9, 62), 62);
  assert.equal(L.grow(20, 0, 62), 20);
});

test('на поле хватает снега на все три шара без нового снегопада', () => {
  const f = L.createField(390, 564);
  let ball = 0, r = L.START_R;
  for (let y = 20; y < 564 && ball < 3; y += 40)
    for (let x = 0; x < 390 && ball < 3; x += 5) {
      r = L.grow(r, L.scoop(f, x, y, r), L.BALLS[ball].r);
      if (r >= L.BALLS[ball].r) { ball++; r = L.START_R; }
    }
  assert.equal(ball, 3);
});

test('снег нарастает, но не выше единицы', () => {
  const f = L.createField(50, 50);
  L.scoop(f, 25, 25, 20);
  L.snowfall(f, 1000);
  assert.ok(f.snow.every((v) => v === 1));
});

test('шар ставится с ограниченным смещением, а промах не считается', () => {
  assert.equal(L.placeBall(5, 60), 5);
  assert.equal(L.placeBall(-70, 60), -60 * 0.42);
  assert.equal(L.placeBall(100, 60), null);
});

test('ровность от 0 до 100', () => {
  assert.equal(L.evenness([0, 0], [62, 47]), 100);
  assert.equal(L.evenness([62 * 0.42, -47 * 0.42], [62, 47]), 0);
});

test('третья сосулька заканчивает игру', () => {
  let s = { score: 0, hits: 0 };
  s = L.catchItem(s, 'gift'); s = L.catchItem(s, 'carrot');
  assert.equal(s.score, 15);
  s = L.catchItem(s, 'icicle'); s = L.catchItem(s, 'icicle');
  assert.equal(s.over, false);
  s = L.catchItem(s, 'icicle');
  assert.equal(s.over, true);
  assert.equal(s.score, 15);
});

test('в любой момент игры выпадают все виды предметов', () => {
  for (const t of [0, 30, 60, 600]) {
    const kinds = new Set();
    for (let i = 0; i < 100; i++) kinds.add(L.pickItem(t, i / 100));
    assert.equal(kinds.size, 3);
  }
});

test('испорченный рекорд читается как ноль', () => {
  for (const v of [null, '', 'abc', '-5']) assert.equal(L.parseBest(v), 0);
  assert.equal(L.parseBest('120'), 120);
});

test('год в поздравлении', () => {
  assert.equal(L.newYear(new Date(2026, 11, 30)), 2027);
  assert.equal(L.newYear(new Date(2027, 0, 3)), 2027);
});
