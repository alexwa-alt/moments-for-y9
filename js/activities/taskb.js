(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'Pupils have completed an experiment with a balance beam.' }),
    h('p', { html: 'Calculate the missing <b>moments</b> and add them to the table. Then state whether the beam is <b>balanced</b> in each case.' })
  ));
  var rows = [[2, 10, 4, 5, true], [3, 15, 4, 10], [4, 12, 3, 16], [8, 5.5, 4, 11], [12, 5, 6, 9]];
  var items = [], tbody = h('tbody');
  rows.forEach(function (r) {
    var mL = UI.round(r[0] * r[1], 3), mR = UI.round(r[2] * r[3], 3), bal = mL === mR;
    var cL, cR, cB;
    if (r[4]) { cL = String(mL); cR = String(mR); cB = 'yes'; }
    else {
      var a = num(mL), b = num(mR), s = yn(bal);
      items.push(a, b, s); cL = a.input; cR = b.input; cB = s.input;
    }
    tbody.appendChild(h('tr', {}, h('td', {}, String(r[0])), h('td', {}, String(r[1])), h('td', {}, cL), h('td', {}, String(r[2])), h('td', {}, String(r[3])), h('td', {}, cR), h('td', {}, cB)));
  });
  function num(ans) {
    var input = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'moment' });
    return { input: input, check: function () { var ok = UI.near(UI.parseNum(input.value), ans); input.classList.toggle('ok', ok); input.classList.toggle('no', !ok); if (ok) input.readOnly = true; return ok; } };
  }
  function yn(ans) {
    var s = h('select', { 'aria-label': 'balanced?' }, h('option', { value: '' }, '...'), h('option', { value: 'yes' }, 'yes'), h('option', { value: 'no' }, 'no'));
    return { input: s, check: function () { var ok = s.value === (ans ? 'yes' : 'no'); s.classList.toggle('ok', ok); s.classList.toggle('no', !ok); if (ok) s.disabled = true; return ok; } };
  }
  var fb = h('div', { class: 'fb' });
  var btn = h('button', { type: 'button' }, 'Check table');
  root.appendChild(h('div', { class: 'card' },
    h('div', { class: 'table-scroll' }, h('table', { class: 'data' },
      h('thead', {},
        h('tr', {}, h('th', { colspan: 3, style: 'color:var(--left)' }, 'Left side'), h('th', { colspan: 3, style: 'color:var(--right)' }, 'Right side'), h('th', {}, 'Balanced?')),
        h('tr', {}, h('th', {}, 'force (N)'), h('th', {}, 'distance (cm)'), h('th', {}, 'moment (N cm)'), h('th', {}, 'force (N)'), h('th', {}, 'distance (cm)'), h('th', {}, 'moment (N cm)'), h('th', {}, 'yes or no'))),
      tbody)),
    h('div', { class: 'row', style: 'margin-top:12px' }, btn), fb));
  var shown = false;
  btn.addEventListener('click', function () {
    var n = 0; items.forEach(function (it) { if (it.check()) n++; });
    if (n === items.length) { btn.disabled = true; UI.feedback(fb, 'good', 'Table complete!'); if (!shown) { shown = true; more(); } }
    else UI.feedback(fb, 'bad', n + ' of ' + items.length + ' correct. Moment = force &times; distance. It is balanced only if both moments are equal.');
  });
  function more() {
    UI.questionSet(root, [
      UI.selectQ({ q: 'In row 2 (3 N at 15 cm vs 4 N at 10 cm), which side goes down?', options: ['left side', 'right side'], correct: 0, hint: 'Which moment is bigger: 45 or 40 N cm?' }),
      UI.numQ({ q: 'In row 5, how far from the pivot should the 6 N force be to balance the beam?', answer: 10, unit: 'cm', hint: 'The left moment is 60 N cm. 6 &times; ? = 60' })
    ], ACTIVITY.finish);
  }
})();
