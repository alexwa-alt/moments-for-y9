(function () {
  var h = UI.h, root = ACTIVITY.root;
  var NEED = 5;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: '<b>moment = force &times; distance from the pivot</b>' }),
    h('p', { html: 'If the distance is in <b>metres</b>, the moment is in <b>N m</b>. If the distance is in <b>centimetres</b>, the moment is in <b>N cm</b>.' }),
    h('p', { class: 'sub', html: 'Worked example: 5.0 N acting 1.5 m from a pivot. moment = 5.0 N &times; 1.5 m = 7.5 N m' })
  ));
  var contexts = [
    'A force of {F} N acts {d} from a pivot.',
    'A child pushes a door with {F} N, {d} from the hinge.',
    'A mass with a weight of {F} N hangs {d} from the middle of a balance beam.',
    'A mechanic pulls a spanner with {F} N, {d} from the centre of the nut.',
    'A rower pulls an oar with {F} N, {d} from the pivot.'
  ];
  var score = 0, wrong = 0, q;
  var scoreEl = h('span', { class: 'pill' });
  var qEl = h('p', { style: 'font-size:1.1rem' });
  var input = h('input', { type: 'text', inputmode: 'decimal', class: 'ans', autocomplete: 'off', 'aria-label': 'answer' });
  var unit = h('select', { 'aria-label': 'unit' }, h('option', { value: '' }, 'unit...'), ['N m', 'N cm', 'N/m', 'N'].map(function (u) { return h('option', { value: u }, u); }));
  var btn = h('button', { type: 'button' }, 'Check');
  var fb = h('div', { class: 'fb' });
  var card = h('div', { class: 'card' }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, 'Question'), scoreEl), qEl,
    h('div', { class: 'row' }, h('span', {}, 'moment ='), input, unit, btn), fb);
  root.appendChild(card);

  function newQ() {
    var metres = Math.random() < 0.5;
    var F = UI.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40, 50, 80, 120, 300]);
    var d = metres ? UI.pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.5]) : UI.pick([4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50]);
    q = { F: F, d: d, metres: metres, ans: UI.round(F * d, 3), unit: metres ? 'N m' : 'N cm' };
    qEl.innerHTML = UI.pick(contexts).replace('{F}', F).replace('{d}', d + (metres ? ' m' : ' cm')) + ' Calculate the moment.';
    input.value = ''; unit.value = ''; input.className = 'ans'; unit.className = ''; wrong = 0;
    input.focus();
  }
  function setScore() { scoreEl.textContent = score + ' / ' + NEED + ' correct'; }
  btn.addEventListener('click', function () {
    if (score >= NEED) return;
    var v = UI.parseNum(input.value);
    var numOk = UI.near(v, q.ans), unitOk = unit.value === q.unit;
    input.classList.toggle('ok', numOk); input.classList.toggle('no', !numOk);
    unit.classList.toggle('ok', unitOk); unit.classList.toggle('no', !unitOk);
    if (numOk && unitOk) {
      score++; setScore();
      UI.feedback(fb, 'good', 'Correct! ' + q.F + ' &times; ' + q.d + ' = ' + UI.fmt(q.ans) + ' ' + q.unit);
      if (score >= NEED) { btn.disabled = true; ACTIVITY.finish(); return; }
      setTimeout(newQ, 1300);
      return;
    }
    wrong++;
    var msg = !numOk ? 'Check your calculation: multiply the force by the distance.' : '';
    if (!unitOk) msg += (msg ? ' ' : '') + 'Check your unit: the distance is in ' + (q.metres ? 'metres' : 'centimetres') + '.';
    if (wrong >= 2) {
      UI.feedback(fb, 'bad', 'The answer was ' + q.F + ' &times; ' + q.d + ' = <b>' + UI.fmt(q.ans) + ' ' + q.unit + '</b>. Here is a new question.');
      setTimeout(newQ, 2600);
    } else UI.feedback(fb, 'bad', msg + ' Try again.');
  });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') btn.click(); });
  setScore(); newQ();
})();
