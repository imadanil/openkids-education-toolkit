/* The activities page. Question making lives in core.js; this file shows the
 * questions and reacts to answers. Nothing is saved and nothing is sent. */
(function () {
  const { el, shape, clockFace } = OpenKidsDraw;
  const core = OpenKids;
  const ROUND = 10;
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  const app = document.getElementById('app');
  const status = document.getElementById('say');

  const say = (text) => { status.textContent = text; };
  const many = (n, one, plural) => n + ' ' + (n === 1 ? one : plural || one + 's');

  /* Counting rods: one square for each unit, so a 7 is always 7 squares long. */
  function rod(n, colour) {
    return el('span', { class: 'rod ' + colour, style: '--n:' + n, 'aria-hidden': 'true' }, String(n));
  }

  function rodHelp(q) {
    if (q.op === '+') {
      return el('div', { class: 'rods' },
        el('div', {}, rod(q.a, 'red'), rod(q.b, 'blue')),
        el('p', {}, 'Put the two rods end to end. How many squares long are they together?'));
    }
    return el('div', { class: 'rods' },
      el('div', {}, rod(q.a, 'red')),
      el('div', {}, rod(q.b, 'blue'), el('span', { class: 'rod gap', style: '--n:' + q.answer }, '?')),
      el('p', {}, 'How many more squares does the blue rod need to be as long as the red one?'));
  }

  function tensHelp({ a, b, op }) {
    const tens = Math.floor(b / 10) * 10;
    const ones = b % 10;
    const word = op === '+' ? 'Add' : 'Take away';
    const halfway = op === '+' ? a + tens : a - tens;
    return el('p', {}, word + ' the tens first: ' + a + ' ' + op + ' ' + tens + ' = ' + halfway + '. ' +
      (ones ? 'Now ' + word.toLowerCase() + ' ' + ones + '.' : 'There are no ones left to do.'));
  }

  const numberButton = (n) => ({ label: String(n) });

  /* Each activity: where it starts by age (which sets its rod length on the home
   * page), and how to make, show and explain one question. */
  const ACTIVITIES = {
    count: {
      title: 'Count', age: 4, colour: 'red',
      make: core.count,
      ask: () => 'How many can you count?',
      show(q) {
        // Tapping a shape numbers it, so children can keep track.
        let tapped = 0;
        return el('div', { class: 'things' }, Array.from({ length: q.answer }, (_, i) => {
          const button = el('button', {
            class: 'thing', type: 'button', 'aria-label': q.shape + ' ' + (i + 1),
            onclick() {
              if (button.dataset.number) return;
              tapped += 1;
              button.dataset.number = tapped;
              say(String(tapped));
            }
          }, shape(q.shape));
          return button;
        }));
      },
      option: numberButton,
      help: () => el('p', {}, 'Tap each shape once. The number on the last one tells you how many there are.')
    },
    memory: { title: 'Memory match', age: 5, colour: 'yellow' },
    patterns: {
      title: 'Patterns', age: 5, colour: 'green',
      make: core.pattern,
      ask: () => 'What comes next?',
      show: (q) => el('div', { class: 'sequence' }, q.sequence.map((s) => shape(s, s)), el('span', { class: 'blank', role: 'img', 'aria-label': 'what goes here?' }, '?')),
      option: (name) => ({ label: 'a ' + name, picture: shape(name) }),
      help: (q) => el('div', { class: 'sequence small' }, el('p', {}, 'This part repeats:'), q.unit.map((s) => shape(s, s)))
    },
    sums: {
      title: 'Add and take away', age: 6, colour: 'purple',
      make: core.sum,
      ask: (q) => q.a + ' ' + q.op + ' ' + q.b,
      spoken: (q) => 'What is ' + q.a + (q.op === '+' ? ' add ' : ' take away ') + q.b + '?',
      big: true,
      option: numberButton,
      help: (q, level) => (level === 'hard' ? tensHelp(q) : rodHelp(q))
    },
    spelling: { title: 'Spelling', age: 6, colour: 'orange' },
    time: {
      title: 'Tell the time', age: 7, colour: 'teal',
      make: core.clock,
      ask: () => 'What time is it?',
      show: (q) => clockFace(q.hour, q.minute),
      option: (words) => ({ label: words }),
      wide: true,
      help: () => el('p', {}, 'The short red hand shows the hour. The long blue hand shows the minutes: start at 12 and count in fives. Past the 6, count how many minutes are left to the next hour.')
    },
    times: {
      title: 'Times tables', age: 8, colour: 'blue',
      make: core.times,
      ask: (q) => q.a + ' × ' + q.b,
      spoken: (q) => 'What is ' + q.a + ' times ' + q.b + '?',
      big: true,
      option: numberButton,
      help: (q) => el('div', { class: 'rods' },
        el('p', {}, many(q.a, 'row') + ' of ' + q.b + '. Count in ' + q.b + 's.'),
        Array.from({ length: q.a }, () => el('div', {}, rod(q.b, 'blue'))))
    }
  };

  /* Reading aloud uses only voices stored on the device. Some browsers also list
   * online voices, which would send the text away, so those are never used. */
  function localVoice() {
    if (!('speechSynthesis' in window)) return null;
    return speechSynthesis.getVoices().find((v) => v.localService && v.lang.startsWith('en')) || null;
  }

  function readButton(text) {
    const voice = localVoice();
    if (!voice) return null;
    return el('button', {
      type: 'button', class: 'read',
      onclick() {
        speechSynthesis.cancel();
        const words = new SpeechSynthesisUtterance(text);
        words.voice = voice;
        words.rate = 0.85;
        speechSynthesis.speak(words);
      }
    }, 'Read it to me');
  }

  function show(title, ...children) {
    document.title = title ? title + ', OpenKids' : 'OpenKids Education Toolkit';
    say('');
    app.replaceChildren(...children.filter(Boolean));
    window.scrollTo(0, 0);
  }

  function home() {
    document.body.className = 'home';
    show('', el('header', {},
      el('h1', {}, 'OpenKids'),
      el('p', {}, 'Pick a rod to start. The number on it is the age it suits, and longer rods are for older children.')),
    el('nav', { 'aria-label': 'Activities' }, el('ul', { class: 'staircase' },
      Object.entries(ACTIVITIES).map(([id, a]) => el('li', {},
        el('a', { href: '#' + id + '-easy', class: 'rod ' + a.colour, style: '--n:' + a.age },
          el('span', {}, a.title),
          el('b', { 'aria-hidden': 'true' }, a.age + '+'), el('span', { class: 'unseen' }, ', from age ' + a.age)))))),
    el('footer', {},
      el('h2', {}, 'For grown-ups'),
      el('p', {}, 'There are no accounts, ads or tracking here. Nothing a child does is saved or sent anywhere.'),
      el('p', {}, el('a', { href: 'worksheets.html' }, 'Print worksheets with answers'))));
  }

  function frame(id, level) {
    document.body.className = 'activity';
    return el('header', {},
      el('a', { class: 'back', href: '#' }, 'All activities'),
      el('h1', {}, ACTIVITIES[id].title),
      el('nav', { class: 'levels', 'aria-label': 'Level' }, core.LEVELS.map((l) =>
        el('a', { href: '#' + id + '-' + l, 'aria-current': l === level ? 'true' : null }, LEVEL_NAMES[l]))));
  }

  /* The ten-square rod at the top fills as the round goes on. */
  function progressRod(results) {
    const first = results.filter((r) => r === 'first').length;
    return el('div', {
      class: 'progress', role: 'img',
      'aria-label': results.length + ' of ' + ROUND + ' done, ' + first + ' right first time'
    }, Array.from({ length: ROUND }, (_, i) => el('span', { class: results[i] || '' })));
  }

  function finished(id, level, results) {
    const first = results.filter((r) => r === 'first').length;
    const harder = core.LEVELS[core.LEVELS.indexOf(level) + 1];
    const heading = el('h2', { tabindex: '-1' }, 'You finished all ' + ROUND + '!');
    show(ACTIVITIES[id].title, frame(id, level), progressRod(results), el('section', { class: 'question' },
      heading,
      el('p', {}, first === ROUND ? 'Every one was right first time.'
        : first === 0 ? 'You kept trying until you got every one.'
          : many(first, 'was', 'were') + ' right first time, and you kept trying until you got the rest.'),
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'main', onclick: () => play(id, level) }, 'Play again'),
        harder && first >= 8 ? el('a', { class: 'button', href: '#' + id + '-' + harder }, 'Try ' + LEVEL_NAMES[harder].toLowerCase()) : null,
        el('a', { class: 'button', href: '#' }, 'All activities'))));
    heading.focus();
  }

  function nextButton(results, go) {
    return el('button', { type: 'button', class: 'main next', onclick: go }, results.length === ROUND ? 'Finish' : 'Next');
  }

  function play(id, level) {
    if (id === 'memory') return playMemory(level);
    if (id === 'spelling') return playSpelling(level);
    const activity = ACTIVITIES[id];
    const rand = core.makeRandom(Date.now());
    const results = [];
    let last = '';

    function ask(moveFocus) {
      let q;
      let key;
      do { q = activity.make(level, rand); key = JSON.stringify([q.a, q.b, q.op, q.answer, q.sequence]); } while (key === last);
      last = key;
      let tries = 0;
      const feedback = el('div', { class: 'feedback' });
      const heading = el('h2', { tabindex: '-1', class: activity.big ? 'big' : null, 'aria-label': activity.spoken ? activity.spoken(q) : null }, activity.ask(q));

      const options = el('div', { class: 'options' + (activity.wide ? ' wide' : '') }, q.options.map((value) => {
        const { label, picture } = activity.option(value);
        const button = el('button', { type: 'button', 'aria-label': picture ? label : null }, picture || label);
        button.addEventListener('click', () => {
          if (value === q.answer) {
            button.classList.add('right');
            for (const each of options.children) each.disabled = true;
            results.push(tries ? 'later' : 'first');
            const next = nextButton(results, () => (results.length === ROUND ? finished(id, level, results) : ask(true)));
            feedback.replaceChildren(el('p', { class: 'yes' }, 'Yes, it’s ' + label + '.'), next);
            app.querySelector('.progress').replaceWith(progressRod(results));
            say('Yes, it’s ' + label + '.');
            next.focus();
          } else {
            tries += 1;
            button.disabled = true;
            button.classList.add('wrong');
            feedback.replaceChildren(el('p', {}, 'It’s not ' + label + '. Have another go.'), activity.help(q, level));
            say(feedback.textContent);
            heading.focus();
          }
        });
        return button;
      }));

      show(activity.title, frame(id, level), progressRod(results), el('section', { class: 'question' },
        heading, readButton(activity.spoken ? activity.spoken(q) : activity.ask(q)),
        activity.show ? activity.show(q) : null, options, feedback));
      if (moveFocus) heading.focus();
    }
    ask(false);
  }

  function playSpelling(level) {
    const rand = core.makeRandom(Date.now());
    const results = [];
    const used = [];

    function ask(moveFocus) {
      const q = core.spelling(level, rand, OpenKidsWords, used);
      used.push(q.answer);
      let tries = 0;
      const typed = Array(q.answer.length).fill(null); // which tile sits in each space
      const locked = Array(q.answer.length).fill(false);
      const heading = el('h2', { tabindex: '-1' }, 'Spell the word');
      const spaces = el('div', { class: 'spaces' });
      const tiles = el('div', { class: 'tiles' });
      const feedback = el('div', { class: 'feedback' });
      const letterAt = (i) => (typed[i] === null ? null : q.letters[typed[i]]);

      function draw(focusTile) {
        spaces.replaceChildren(...typed.map((tile, i) => el('button', {
          type: 'button', disabled: tile === null || locked[i], class: locked[i] ? 'right' : null,
          'aria-label': tile === null ? 'Space ' + (i + 1) + ', empty' : letterAt(i) + (locked[i] ? ', right' : ', take back'),
          onclick() { typed[i] = null; draw(tile); }
        }, letterAt(i) || '')));
        tiles.replaceChildren(...q.letters.map((letter, t) => el('button', {
          type: 'button', disabled: typed.includes(t), onclick: () => place(t)
        }, letter)));
        const target = tiles.children[focusTile];
        if (target && !target.disabled) target.focus();
        else if (focusTile !== undefined) tiles.querySelector('button:not(:disabled)')?.focus();
      }

      function place(tile) {
        typed[typed.indexOf(null)] = tile;
        if (typed.includes(null)) { feedback.replaceChildren(); return draw(tile); }
        const right = core.checkSpelling(q.answer, typed.map((_, i) => letterAt(i)));
        if (right.every(Boolean)) {
          locked.fill(true);
          draw();
          results.push(tries ? 'later' : 'first');
          const next = nextButton(results, () => (results.length === ROUND ? finished('spelling', level, results) : ask(true)));
          feedback.replaceChildren(el('p', { class: 'yes' }, 'Yes, that spells ' + q.answer + '.'), next);
          app.querySelector('.progress').replaceWith(progressRod(results));
          say('Yes, that spells ' + q.answer + '.');
          return next.focus();
        }
        tries += 1;
        right.forEach((ok, i) => { locked[i] = ok; if (!ok) typed[i] = null; });
        const kept = right.filter(Boolean).length;
        const message = (kept ? many(kept, 'letter is', 'letters are') + ' in the right place. ' : 'None of those are in the right place yet. ') +
          (tries > 1 ? 'The word is ' + q.answer + '. Copy it to finish.' : 'Try the others again.');
        feedback.replaceChildren(el('p', {}, message));
        say(message);
        draw(-1);
      }

      draw();
      show('Spelling', frame('spelling', level), progressRod(results), el('section', { class: 'question' },
        heading, readButton(q.answer),
        el('div', { class: 'picture', role: 'img', 'aria-label': 'Picture: ' + q.answer }, q.picture), spaces, tiles, feedback));
      if (moveFocus) heading.focus();
    }
    ask(false);
  }

  function playMemory(level) {
    const cards = core.memory(level, core.makeRandom(Date.now()), OpenKidsWords);
    const pairs = cards.length / 2;
    let open = [];
    let found = 0;
    let turns = 0;
    const note = el('p', {}, 'Turn over two cards. Match each picture to its word.');
    const after = el('div', { class: 'actions' });

    const buttons = cards.map((card, i) => el('button', { type: 'button', class: 'card', onclick: () => turn(i) }));
    function paint(i, state) {
      const up = state !== 'down';
      buttons[i].className = 'card ' + state + ' ' + cards[i].kind;
      buttons[i].textContent = up ? cards[i].face : '';
      buttons[i].setAttribute('aria-label', 'Card ' + (i + 1) + (up ? ', ' + (cards[i].kind === 'picture' ? 'picture of ' : 'word ') + cards[i].word + (state === 'found' ? ', matched' : '') : ', face down'));
    }
    cards.forEach((_, i) => paint(i, 'down'));

    function turn(i) {
      if (open.includes(i) || buttons[i].classList.contains('found')) return;
      // A pair that didn't match stays up until the next tap, so there is no rush.
      if (open.length === 2) { open.forEach((j) => paint(j, 'down')); open = []; }
      open.push(i);
      paint(i, 'up');
      if (open.length === 1) { note.textContent = 'Now find its match.'; return say(cards[i].word + '. Now find its match.'); }
      turns += 1;
      if (cards[open[0]].word === cards[open[1]].word) {
        open.forEach((j) => paint(j, 'found'));
        open = [];
        found += 1;
        note.textContent = 'You matched ' + cards[i].word + '. ' + (found < pairs ? many(pairs - found, 'pair') + ' to go.' : 'That’s every pair, in ' + many(turns, 'turn') + '!');
        if (found === pairs) {
          const again = el('button', { type: 'button', class: 'main', onclick: () => playMemory(level) }, 'Play again');
          after.replaceChildren(again, el('a', { class: 'button', href: '#' }, 'All activities'));
          again.focus();
        }
      } else {
        note.textContent = 'Those don’t match. Remember where they are, then pick another card.';
      }
      say(cards[i].word + '. ' + note.textContent);
    }

    show('Memory match', frame('memory', level), el('section', { class: 'question' },
      el('div', { class: 'note' }, note), el('div', { class: 'cards' }, buttons), after));
  }

  /* Addresses look like #sums-hard, so a teacher can link to one activity. */
  function route() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const [id, level] = location.hash.slice(1).split('-');
    if (Object.hasOwn(ACTIVITIES, id)) play(id, core.LEVELS.includes(level) ? level : 'easy');
    else home();
  }
  window.addEventListener('hashchange', () => { route(); app.focus(); });
  if ('speechSynthesis' in window) speechSynthesis.getVoices(); // starts loading the list
  route();
})();
