(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'A group of pupils recorded these <b>balanced</b> results with a balance beam.' }),
    h('p', { html: 'Calculate <b>force &times; distance</b> for each side, then decide what rule the results show.' })
  ));
  var rows = [[1, 10, 1, 10], [2, 10, 4, 5], [2, 15, 3, 10], [4, 15, 8, 7.5], [5, 12, 10, 6]];
  var items = [];
  var tbody = h('tbody');
  rows.forEach(function (r) {
    var a = mk(r[0] * r[1]), b = mk(r[2] * r[3]);
    tbody.appendChild(h('tr', {}, h('td', {}, String(r[0])), h('td', {}, String(r[1])), h('td', {}, a.input), h('td', {}, String(r[2])), h('td', {}, String(r[3])), h('td', {}, b.input)));
    items.push(a, b);
  });
  function mk(ans) {
    var input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'force times distance' });
    return { input: input, check: function () { var ok = UI.near(UI.parseNum(input.value), ans); input.classList.toggle('ok', ok); input.classList.toggle('no', !ok); if (ok) input.readOnly = true; return ok; } };
  }
  var fb = h('div', { class: 'fb' });
  var btn = h('button', { type: 'button' }, 'Check table');
  root.appendChild(h('div', { class: 'card' },
    h('div', { class: 'table-scroll' }, h('table', { class: 'data' },
      h('thead', {},
        h('tr', {}, h('th', { colspan: 3, style: 'color:var(--left)' }, 'Left side'), h('th', { colspan: 3, style: 'color:var(--right)' }, 'Right side')),
        h('tr', {}, h('th', {}, 'force (N)'), h('th', {}, 'distance (cm)'), h('th', {}, 'force × distance (N cm)'), h('th', {}, 'force (N)'), h('th', {}, 'distance (cm)'), h('th', {}, 'force × distance (N cm)'))),
      tbody)),
    h('div', { class: 'row', style: 'margin-top:12px' }, btn), fb));
  var shown = false;
  btn.addEventListener('click', function () {
    var n = 0; items.forEach(function (it) { if (it.check()) n++; });
    if (n === items.length) { UI.feedback(fb, 'good', 'Table complete!'); btn.disabled = true; if (!shown) { shown = true; next(); } }
    else UI.feedback(fb, 'bad', n + ' of ' + items.length + ' correct. Multiply the force by the distance for each red box.');
  });
  function next() {
    UI.questionSet(root, [
      UI.mcq({ q: 'What conclusion can you make from this balance beam data?', options: [
        'It balances when the distances are the same.',
        'It balances when the forces on each side are the same.',
        'It balances when the force multiplied by the distance is the same on each side.'
      ], correct: 2, noShuffle: true, hints: ['Look at row 2: the distances are 10 cm and 5 cm, but it still balances.', 'Look at row 3: the forces are 2 N and 3 N, but it still balances.'] }),
      UI.numQ({ q: 'Using the rule, the pupils put 6 N on the left at 10 cm. What distance should 4 N be on the right to balance it?', answer: 15, unit: 'cm', hint: '6 &times; 10 = 60 N cm. What distance &times; 4 gives 60?' })
    ], ACTIVITY.finish);
  }
})();
