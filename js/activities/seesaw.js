(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', {}, 'Three pupils have ideas about what makes a seesaw balance:'),
    h('ul', {},
      h('li', {}, 'Amir: "It will balance when the weight on each side is the same."'),
      h('li', {}, 'Bea: "Just the position of the people is important."'),
      h('li', {}, 'Chen: "Both the weight and the position affect the balance."')),
    h('p', { html: 'Use the model seesaw to test their ideas. Complete all three experiments, pressing <b>Record</b> each time.' })
  ));
  var card = h('div', { class: 'card' }); root.appendChild(card);
  var st = { lw: 400, ld: 2, rw: 400, rd: 2 };
  var beam = Beam.create(card, { maxX: 3, seesaw: true, maxTilt: 14, showDims: false, height: 260, py: 150 });
  function loads() {
    return [
      { kind: 'person', x: -st.ld, F: st.lw, label: st.lw + ' N', size: 0.7 + st.lw / 1000 },
      { kind: 'person', x: st.rd, F: st.rw, label: st.rw + ' N', size: 0.7 + st.rw / 1000 }
    ];
  }
  function update() { beam.setLoads(loads()); status.textContent = ''; }
  function slider(label, key, min, max, step, unit, colour) {
    var out = h('span', { class: 'readout' }, st[key] + ' ' + unit);
    var inp = h('input', { type: 'range', min: min, max: max, step: step, value: st[key], 'aria-label': label });
    inp.addEventListener('input', function () { st[key] = parseFloat(inp.value); out.textContent = st[key] + ' ' + unit; update(); });
    return h('div', { class: 'slider-row' }, h('label', { style: 'color:' + colour + ';font-weight:600' }, label), inp, out);
  }
  card.appendChild(h('div', { class: 'stack', style: 'margin-top:12px' },
    slider('Left weight', 'lw', 200, 600, 100, 'N', 'var(--left)'),
    slider('Left distance', 'ld', 0.5, 3, 0.5, 'm', 'var(--left)'),
    slider('Right weight', 'rw', 200, 600, 100, 'N', 'var(--right)'),
    slider('Right distance', 'rd', 0.5, 3, 0.5, 'm', 'var(--right)')
  ));
  var rec = h('button', { type: 'button' }, 'Record');
  var status = h('div', { class: 'fb' });
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, rec));
  card.appendChild(status);
  update();

  var exps = [
    { text: 'Experiment 1: <b>same weights</b> on each side, but at <b>different distances</b>.', test: function () { return st.lw === st.rw && st.ld !== st.rd; } },
    { text: 'Experiment 2: <b>different weights</b> on each side, at the <b>same distance</b>.', test: function () { return st.lw !== st.rw && st.ld === st.rd; } },
    { text: 'Experiment 3: <b>different weights</b> and <b>different distances</b> - but make it <b>balance</b>!', test: function () { return st.lw !== st.rw && st.ld !== st.rd && beam.balanced(); } }
  ];
  var done = [false, false, false];
  var li = exps.map(function (e) { return h('li', { html: e.text }); });
  var tbody = h('tbody');
  root.appendChild(h('div', { class: 'card' }, h('b', {}, 'Experiments'), h('ul', {}, li),
    h('div', { class: 'table-scroll' }, h('table', { class: 'data' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Experiment'), h('th', {}, 'Left'), h('th', {}, 'Right'), h('th', {}, 'Result'))), tbody))));

  rec.addEventListener('click', function () {
    var found = -1;
    exps.forEach(function (e, i) { if (found < 0 && !done[i] && e.test()) found = i; });
    if (found < 0) {
      var next = done.indexOf(false);
      UI.feedback(status, 'bad', next < 0 ? 'All experiments recorded!' : 'This set-up doesn’t match an experiment you still need. ' + exps[next].text.replace(/<[^>]+>/g, ''));
      return;
    }
    done[found] = true;
    li[found].innerHTML = '&#10003; ' + exps[found].text; li[found].style.color = 'var(--good)';
    var res = beam.balanced() ? 'balanced' : (beam.net() > 0 ? 'tips to the right' : 'tips to the left');
    tbody.appendChild(h('tr', {}, h('td', {}, String(found + 1)), h('td', {}, st.lw + ' N at ' + st.ld + ' m'), h('td', {}, st.rw + ' N at ' + st.rd + ' m'), h('td', {}, res)));
    UI.feedback(status, 'good', 'Recorded experiment ' + (found + 1) + ': the seesaw ' + res + '.');
    if (done.every(Boolean)) showQs();
  });

  function showQs() {
    root.appendChild(h('div', { class: 'card note' }, 'Use your results to decide whose idea is correct.'));
    UI.questionSet(root, [
      UI.mcq({ q: 'In experiment 1 the weights were the same. Did the seesaw balance?', options: ['No - so Amir’s idea is wrong.', 'Yes - so Amir’s idea is right.'], correct: 0, noShuffle: true,
        hint: 'Look at the result in your table for experiment 1.' }),
      UI.mcq({ q: 'In experiment 2 the distances were the same. Did the seesaw balance?', options: ['No - so Bea’s idea is wrong.', 'Yes - so Bea’s idea is right.'], correct: 0, noShuffle: true,
        hint: 'Look at the result in your table for experiment 2.' }),
      UI.mcq({ q: 'Whose idea is correct?', options: [
        'Amir: it balances when the weight on each side is the same.',
        'Bea: just the position of the people is important.',
        'Chen: both the weight and the position affect the balance.'
      ], correct: 2, noShuffle: true, hint: 'In experiment 3 you balanced different weights by changing their positions.' })
    ], ACTIVITY.finish);
  }
})();
