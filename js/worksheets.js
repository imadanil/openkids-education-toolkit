/* The printable worksheets page. */
(function () {
  const { el, clockFace } = OpenKidsDraw;
  const TITLES = { add: 'Adding', subtract: 'Taking away', times: 'Times tables', clock: 'Telling the time' };
  const field = (id) => document.getElementById(id);
  const [kind, level, seed] = ['kind', 'level', 'seed'].map(field);

  const newNumber = () => 1 + Math.floor(Math.random() * 9999);

  function draw() {
    const number = Math.min(9999, Math.max(1, Math.round(Number(seed.value)) || 1));
    const clock = kind.value === 'clock';
    const questions = OpenKids.worksheet(kind.value, level.value, clock ? 12 : 20, number);
    const title = TITLES[kind.value];
    const foot = () => el('p', { class: 'foot' }, 'OpenKids worksheet ' + number + ', ' + title.toLowerCase() + ', ' + level.value);

    field('sheet').replaceChildren(
      el('h2', {}, title),
      el('p', { class: 'name' }, 'Name', el('span', {}), 'Date', el('span', {})),
      el('ol', { class: clock ? 'clocks' : 'sums' }, questions.map((q) => (clock
        ? el('li', {}, clockFace(q.hour, q.minute), el('span', { class: 'line' }))
        : el('li', {}, q.a + ' ' + q.op + ' ' + q.b + ' =', el('span', { class: 'line' }))))),
      foot());
    field('answers').replaceChildren(
      el('h2', {}, title + ': answers'),
      el('ol', { class: 'answers' }, questions.map((q) => el('li', {}, clock ? q.answer : q.a + ' ' + q.op + ' ' + q.b + ' = ' + q.answer))),
      foot());
  }

  seed.value = newNumber();
  for (const input of [kind, level, seed]) input.addEventListener('change', draw);
  seed.addEventListener('blur', () => { seed.value = Math.min(9999, Math.max(1, Math.round(Number(seed.value)) || 1)); draw(); });
  field('choices').addEventListener('submit', (event) => { event.preventDefault(); draw(); });
  field('new').addEventListener('click', () => { seed.value = newNumber(); draw(); });
  field('print').addEventListener('click', () => window.print());
  draw();
})();
