const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

test('на свіжому снігу куля росте, на тому самому місці майже ні', () => {
  const f = L.createField(400, 400);
  const first = L.scoop(f, 200, 200, 30);
  assert.ok(first > 1500);
  assert.ok(L.scoop(f, 200, 200, 30) < 1);
});

test('за краєм поля нічого не ламається', () => {
  const f = L.createField(100, 100);
  assert.equal(L.scoop(f, -500, 900, 30), 0);
  assert.ok(L.scoop(f, 0, 0, 30) > 0);
});

test('куля не переростає ціль', () => {
  assert.equal(L.grow(60, 1e9, 62), 62);
  assert.equal(L.grow(20, 0, 62), 20);
});

test('на полі вистачає снігу на всі три кулі без нового снігопаду', () => {
  const f = L.createField(390, 564);
  let ball = 0, r = L.START_R;
  for (let y = 20; y < 564 && ball < 3; y += 40)
    for (let x = 0; x < 390 && ball < 3; x += 5) {
      r = L.grow(r, L.scoop(f, x, y, r), L.BALLS[ball].r);
      if (r >= L.BALLS[ball].r) { ball++; r = L.START_R; }
    }
  assert.equal(ball, 3);
});

test('сніг наростає, але не вище одиниці', () => {
  const f = L.createField(50, 50);
  L.scoop(f, 25, 25, 20);
  L.snowfall(f, 1000);
  assert.ok(f.snow.every((v) => v === 1));
});

test('куля ставиться з обмеженим зсувом, а промах не зараховується', () => {
  assert.equal(L.placeBall(5, 60), 5);
  assert.equal(L.placeBall(-70, 60), -60 * 0.42);
  assert.equal(L.placeBall(100, 60), null);
});

test('рівність від 0 до 100', () => {
  assert.equal(L.evenness([0, 0], [62, 47]), 100);
  assert.equal(L.evenness([62 * 0.42, -47 * 0.42], [62, 47]), 0);
});

const olia = { dx: [12, -9], hat: 1, scarf: 3, nose: 2, eyes: 4, hands: 2, pose: 5, body: 1, name: 'Оля Їжак' };
const plain = { dx: [0, 0], hat: 0, scarf: 0, nose: 0, eyes: 0, hands: 0, pose: 0, body: 0, name: '' };

test('сніговики переживають дорогу через посилання', () => {
  assert.deepEqual(L.decode('#' + L.encode([olia])), [olia]);
  assert.deepEqual(L.decode(L.encode([plain, olia])), [plain, olia]);
  assert.match(L.encode([olia, plain]), /^[a-z0-9-]+$/);
});

test('старі посилання без нових полиць досі працюють', () => {
  assert.deepEqual(L.decode('snow-6241132-041e043b044f-5050000-0'), [
    { ...plain, dx: [12, -9], hat: 1, scarf: 3, nose: 2, name: 'Оля' }, plain]);
});

test('кількість речей у коді й у шафі збігається', () => {
  const src = require('node:fs').readFileSync(require.resolve('../js/clothes.js'), 'utf8');
  const { LOOKS } = new Function('Pen', `${src}; return Clothes;`)({});
  assert.deepEqual(Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, v.names.length])), { ...L.STYLES });
  assert.ok(Object.values(L.STYLES).every((n) => n <= 10));
});

test('крайні зсуви кодуються без втрати формату', () => {
  const [m] = L.decode(L.encode([{ ...plain, dx: [62 * 0.42, -47 * 0.42] }]));
  assert.ok(Math.abs(m.dx[0] - 26) <= 0.5 && Math.abs(m.dx[1] + 20) <= 0.5);
});

test('зіпсоване посилання не ламає гру', () => {
  const ok = L.encode([olia]);
  for (const h of ['', '#', '#abc', null, ok.slice(0, -1), ok + '-', 'snow-5050900-0', 'snow-50500000-0', 'snow-50500000900-0', 'snow-5050000-0'.repeat(3)])
    assert.equal(L.decode(h), null, String(h));
  assert.deepEqual(L.decode('snow-9900000-0')[0].dx, [62 * 0.42, -47 * 0.42]);
});

test("ім'я обрізається і чиститься", () => {
  assert.equal(L.cleanName('  Дуже-дуже довге ім\'я '), 'Дуже-дуже до');
  assert.equal(L.cleanName('А\n\u0000Б'), 'А Б');
  assert.equal([...L.decode(L.encode([{ ...plain, name: '⛄🎄'.repeat(9) }]))[0].name].length, 12);
});

test('рік у привітанні', () => {
  assert.equal(L.newYear(new Date(2026, 11, 30)), 2027);
  assert.equal(L.newYear(new Date(2027, 0, 3)), 2027);
});
