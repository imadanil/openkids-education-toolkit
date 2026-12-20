/* Question makers. No page code in here, so everything can be tested with Node.
 *
 * Every maker takes a level ('easy', 'medium' or 'hard') and a random function
 * from makeRandom(seed). The same seed always gives the same questions, which is
 * how a worksheet can be printed again from its sheet number.
 */
(function (root) {
  const LEVELS = ['easy', 'medium', 'hard'];
  const SHAPES = ['circle', 'square', 'triangle', 'star', 'hexagon'];

  // mulberry32: small, fast and repeatable. Not for anything secret.
  function makeRandom(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const between = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));
  const pick = (rand, list) => list[Math.floor(rand() * list.length)];

  function shuffle(rand, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function checkLevel(level) {
    if (!LEVELS.includes(level)) throw new Error('Unknown level: ' + level);
  }

  // Four different numbers, in order, one of which is the answer.
  // The wrong ones are near misses, so guessing by size does not work.
  function numberOptions(rand, answer, steps, min) {
    const found = new Set([answer]);
    const near = shuffle(rand, steps.flatMap((s) => [answer - s, answer + s]));
    for (const n of near) {
      if (found.size === 4) break;
      if (n >= min) found.add(n);
    }
    for (let n = answer + 1; found.size < 4; n++) found.add(n);
    return [...found].sort((a, b) => a - b);
  }

  function count(level, rand) {
    checkLevel(level);
    const [min, max] = { easy: [1, 5], medium: [4, 10], hard: [9, 20] }[level];
    const answer = between(rand, min, max);
    return { answer, shape: pick(rand, SHAPES), options: numberOptions(rand, answer, [1, 2, 3], 1) };
  }

  function pattern(level, rand) {
    checkLevel(level);
    const rule = pick(rand, { easy: ['AB'], medium: ['ABC', 'AAB', 'ABB'], hard: ['AABB', 'ABCB', 'AABC', 'ABCD'] }[level]);
    const chosen = shuffle(rand, SHAPES);
    const unit = [...rule].map((letter) => chosen['ABCD'.indexOf(letter)]);
    // Always show at least two whole repeats before the gap.
    const shown = unit.length * 2 + between(rand, 0, unit.length - 1);
    const sequence = Array.from({ length: shown }, (_, i) => unit[i % unit.length]);
    const answer = unit[shown % unit.length];
    const wrong = shuffle(rand, SHAPES.filter((s) => s !== answer));
    const inUnit = wrong.filter((s) => unit.includes(s));
    const others = wrong.filter((s) => !unit.includes(s));
    const options = shuffle(rand, [answer, ...[...inUnit, ...others].slice(0, 3)]);
    return { answer, sequence, unit, options };
  }

  function sum(level, rand, only) {
    checkLevel(level);
    const op = only || (level === 'easy' ? '+' : pick(rand, ['+', '−']));
    const max = { easy: 10, medium: 20, hard: 100 }[level];
    const smallest = level === 'hard' ? 11 : 1;
    const total = between(rand, smallest * 2, max);
    const part = between(rand, smallest, total - smallest);
    const [a, b, answer] = op === '+' ? [part, total - part, total] : [total, part, total - part];
    const steps = level === 'hard' ? [1, 2, 10] : [1, 2, 3];
    return { a, b, op, answer, options: numberOptions(rand, answer, steps, 0) };
  }

  function times(level, rand) {
    checkLevel(level);
    const table = pick(rand, { easy: [2, 5, 10], medium: [3, 4, 6], hard: [7, 8, 9, 11, 12] }[level]);
    const a = between(rand, 2, level === 'hard' ? 12 : 10);
    const answer = a * table;
    return { a, b: table, op: '×', answer, options: numberOptions(rand, answer, [table, a, 1, 2], 1) };
  }

  function clockWords(hour, minute) {
    const next = (hour % 12) + 1;
    if (minute === 0) return hour + " o'clock";
    if (minute === 15) return 'quarter past ' + hour;
    if (minute === 30) return 'half past ' + hour;
    if (minute === 45) return 'quarter to ' + next;
    return minute < 30 ? minute + ' past ' + hour : 60 - minute + ' to ' + next;
  }

  function clock(level, rand) {
    checkLevel(level);
    const minutes = { easy: [0, 30], medium: [0, 15, 30, 45], hard: [5, 10, 20, 25, 35, 40, 50, 55] }[level];
    const hour = between(rand, 1, 12);
    const minute = pick(rand, minutes);
    const answer = clockWords(hour, minute);
    const found = new Set([answer]);
    // First wrong answer mixes up the two hands' most common mistake: the wrong hour.
    found.add(clockWords((hour % 12) + 1, minute));
    while (found.size < 4) found.add(clockWords(between(rand, 1, 12), pick(rand, minutes)));
    return { hour, minute, answer, options: shuffle(rand, [...found]) };
  }

  function spelling(level, rand, words, avoid) {
    checkLevel(level);
    const fresh = words[level].filter(([, word]) => !(avoid || []).includes(word));
    const [picture, word] = pick(rand, fresh.length ? fresh : words[level]);
    let letters;
    do letters = shuffle(rand, [...word]); while (letters.join('') === word);
    return { picture, answer: word, letters };
  }

  // Which typed letters are in the right place.
  const checkSpelling = (word, typed) => [...word].map((letter, i) => typed[i] === letter);

  function memory(level, rand, words) {
    checkLevel(level);
    const pairs = { easy: 4, medium: 6, hard: 8 }[level];
    const chosen = shuffle(rand, words[level]).slice(0, pairs);
    return shuffle(rand, chosen.flatMap(([picture, word]) => [
      { word, face: picture, kind: 'picture' },
      { word, face: word, kind: 'word' }
    ]));
  }

  const SHEETS = {
    add: (level, rand) => sum(level, rand, '+'),
    subtract: (level, rand) => sum(level, rand, '−'),
    times,
    clock
  };

  // A printable sheet. Avoids repeats until the level runs out of questions.
  function worksheet(kind, level, howMany, seed) {
    if (!Object.hasOwn(SHEETS, kind)) throw new Error('Unknown worksheet: ' + kind);
    checkLevel(level);
    const rand = makeRandom(seed);
    const seen = new Set();
    const questions = [];
    for (let tries = 0; questions.length < howMany; tries++) {
      const q = SHEETS[kind](level, rand);
      const id = kind === 'clock' ? q.hour + ':' + q.minute : q.a + q.op + q.b;
      if (seen.has(id) && tries < howMany * 20) continue;
      seen.add(id);
      questions.push(q);
    }
    return questions;
  }

  const api = {
    LEVELS, SHAPES, makeRandom, shuffle, numberOptions, count, pattern, sum, times,
    clock, clockWords, spelling, checkSpelling, memory, worksheet
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OpenKids = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
