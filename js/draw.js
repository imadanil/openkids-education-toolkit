/* Small drawing helpers shared by the activities and the worksheets. */
(function (root) {
  // el('button', { class: 'x', onclick: fn }, 'text', childNode)
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === false || value == null) continue;
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat().filter((c) => c != null));
    return node;
  }

  function svg(tag, props, ...children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(props || {})) node.setAttribute(key, value);
    node.append(...children);
    return node;
  }

  // Each shape has its own colour, so nobody has to rely on colour alone.
  const PATHS = {
    circle: ['#d7263d', 'M50 8a42 42 0 1 0 0 84a42 42 0 1 0 0-84z'],
    square: ['#2463c9', 'M12 12h76v76h-76z'],
    triangle: ['#14746f', 'M50 8L94 88H6z'],
    star: ['#e88a00', 'M50 5l13.5 29.5 32 4-23.700 22 6.200 31.700L50 76.500 22 92.200l6.200-31.700L4.500 38.500l32-4z'],
    hexagon: ['#7b3fa0', 'M50 6l38 22v44L50 94 12 72V28z']
  };

  function shape(name, label) {
    const [colour, d] = PATHS[name];
    const props = { viewBox: '0 0 100 100', class: 'shape' };
    if (label) Object.assign(props, { role: 'img', 'aria-label': label });
    else props['aria-hidden'] = 'true';
    return svg('svg', props, svg('path', { d, fill: colour }));
  }

  function clockFace(hour, minute) {
    const at = (turn, r) => [100 + r * Math.sin(turn * 2 * Math.PI), 100 - r * Math.cos(turn * 2 * Math.PI)];
    const face = svg('svg', { viewBox: '0 0 200 200', class: 'clock', role: 'img', 'aria-label': 'Clock. The short hand is ' + handPlace(hour, minute) + '. The long hand points at ' + (minute / 5 || 12) + '.' });
    face.append(svg('circle', { cx: 100, cy: 100, r: 95, fill: '#fff', stroke: '#1d2a44', 'stroke-width': 5 }));
    for (let i = 0; i < 60; i++) {
      const [x1, y1] = at(i / 60, 92);
      const [x2, y2] = at(i / 60, i % 5 ? 88 : 83);
      face.append(svg('line', { x1, y1, x2, y2, stroke: '#1d2a44', 'stroke-width': i % 5 ? 1 : 3 }));
    }
    for (let n = 1; n <= 12; n++) {
      const [x, y] = at(n / 12, 69);
      face.append(svg('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, fill: '#1d2a44' }, String(n)));
    }
    const hand = (turn, length, width, colour) => {
      const [x2, y2] = at(turn, length);
      return svg('line', { x1: 100, y1: 100, x2, y2, stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
    };
    face.append(hand((hour + minute / 60) / 12, 38, 9, '#d7263d'), hand(minute / 60, 57, 5, '#2463c9'));
    face.append(svg('circle', { cx: 100, cy: 100, r: 6, fill: '#1d2a44' }));
    return face;
  }

  function handPlace(hour, minute) {
    return minute === 0 ? 'on ' + hour : 'between ' + hour + ' and ' + ((hour % 12) + 1);
  }

  root.OpenKidsDraw = { el, shape, clockFace };
})(globalThis);
