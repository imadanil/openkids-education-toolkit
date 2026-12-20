const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');
const WORDS = require('../js/words.js');

const SEEDS = Array.from({ length: 2000 }, (_, i) => i + 1);
function each(make, check) {
  for (const level of core.LEVELS) for (const seed of SEEDS) check(make(level, core.makeRandom(seed)), level);
}
function goodOptions(q) {
  assert.equal(q.options.length, 4);
  assert.equal(new Set(q.options).size, 4, 'options are all different');
  assert.equal(q.options.filter((o) => o === q.answer).length, 1, 'exactly one option is right');
}

test('the same seed gives the same numbers', () => {
  const [a, b] = [core.makeRandom(42), core.makeRandom(42)];
  for (let i = 0; i < 50; i++) assert.equal(a(), b());
});

test('counting stays in range for the level', () => {
  const range = { easy: [1, 5], medium: [4, 10], hard: [9, 20] };
  each(core.count, (q, level) => {
    goodOptions(q);
    assert.ok(q.answer >= range[level][0] && q.answer <= range[level][1]);
    assert.ok(q.options.every((n) => n >= 1));
  });
});

test('patterns repeat their unit, and the answer continues it', () => {
  each(core.pattern, (q) => {
    goodOptions(q);
    assert.ok(q.sequence.length >= q.unit.length * 2);
    [...q.sequence, q.answer].forEach((s, i) => assert.equal(s, q.unit[i % q.unit.length]));
  });
});

test('sums are right, never negative, and within the level', () => {
  const max = { easy: 10, medium: 20, hard: 100 };
  each(core.sum, (q, level) => {
    goodOptions(q);
    assert.equal(q.answer, q.op === '+' ? q.a + q.b : q.a - q.b);
    assert.ok(q.answer >= 0 && Math.max(q.a, q.answer) <= max[level]);
    if (level === 'easy') assert.equal(q.op, '+');
  });
});

test('times tables are right', () => {
  each(core.times, (q) => { goodOptions(q); assert.equal(q.answer, q.a * q.b); });
});

test('clock words', () => {
  assert.equal(core.clockWords(3, 0), "3 o'clock");
  assert.equal(core.clockWords(12, 30), 'half past 12');
  assert.equal(core.clockWords(12, 45), 'quarter to 1');
  assert.equal(core.clockWords(11, 35), '25 to 12');
  assert.equal(core.clockWords(7, 10), '10 past 7');
  each(core.clock, (q) => { goodOptions(q); assert.equal(q.answer, core.clockWords(q.hour, q.minute)); });
});

test('spelling letters are the word, mixed up', () => {
  each((level, rand) => core.spelling(level, rand, WORDS), (q) => {
    assert.notEqual(q.letters.join(''), q.answer);
    assert.equal([...q.letters].sort().join(''), [...q.answer].sort().join(''));
  });
  assert.deepEqual(core.checkSpelling('egg', ['g', 'g', 'e']), [false, true, false]);
});

test('a spelling round of ten never repeats a word', () => {
  for (const level of core.LEVELS) {
    const rand = core.makeRandom(7);
    const used = [];
    for (let i = 0; i < 10; i++) used.push(core.spelling(level, rand, WORDS, used).answer);
    assert.equal(new Set(used).size, 10);
  }
});

test('every memory card has exactly one partner', () => {
  const pairs = { easy: 4, medium: 6, hard: 8 };
  each((level, rand) => core.memory(level, rand, WORDS), (cards, level) => {
    assert.equal(cards.length, pairs[level] * 2);
    for (const card of cards) assert.equal(cards.filter((c) => c.word === card.word && c.kind !== card.kind).length, 1);
  });
});

test('worksheets repeat by number and do not repeat questions', () => {
  for (const kind of ['add', 'subtract', 'times', 'clock']) for (const level of core.LEVELS) {
    const howMany = kind === 'clock' ? 12 : 20;
    const sheet = core.worksheet(kind, level, howMany, 123);
    assert.deepEqual(sheet, core.worksheet(kind, level, howMany, 123));
    assert.equal(sheet.length, howMany);
    const ids = sheet.map((q) => (kind === 'clock' ? q.answer : q.a + q.op + q.b));
    assert.equal(new Set(ids).size, howMany, kind + ' ' + level);
  }
});

test('word lists follow the rules for each level', () => {
  const fits = { easy: (n) => n === 3, medium: (n) => n === 4 || n === 5, hard: (n) => n >= 6 };
  const all = Object.values(WORDS).flat();
  for (const level of core.LEVELS) for (const [, word] of WORDS[level]) {
    assert.match(word, /^[a-z]+$/);
    assert.ok(fits[level](word.length), word + ' is in the wrong list');
  }
  assert.equal(new Set(all.map(([, word]) => word)).size, all.length, 'no word twice');
  assert.equal(new Set(all.map(([picture]) => picture)).size, all.length, 'no picture twice');
});

test('bad levels and worksheets are refused', () => {
  assert.throws(() => core.count('impossible', Math.random));
  assert.throws(() => core.worksheet('toString', 'easy', 5, 1));
});
