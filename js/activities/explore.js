(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'This is a virtual <b>balance beam</b>. The pegs are <b>1 cm apart</b>. Each mass is <b>10 g</b>, which has a weight of <b>0.1 N</b>.' }),
    h('p', { html: '<b>Tap a peg</b> to hang a mass on it. Switch to <b>Remove</b> to take masses off. When the beam is balanced, press <b>Record</b>.' }),
    h('p', { html: 'Record <b>5 different balanced results</b>. At least <b>2</b> of them must have a <b>different number of masses</b> on each side.' })
  ));
  var card = h('div', { class: 'card' }); root.appendChild(card);
  var pegs = {}; // peg (signed) -> count
  var mode = 'add';
  var beam = Beam.create(card, { pegs: 10, massN: 0.1, onTap: tap, height: 300, py: 110 });
  function loads() { var l = []; for (var k in pegs) if (pegs[k] > 0) l.push({ x: +k, n: pegs[k] }); return l; }
  function tap(p) {
    var c = pegs[p] || 0;
    if (mode === 'add') { if (c >= 8) { UI.feedback(msg, 'info', 'That peg is full (8 masses).'); return; } pegs[p] = c + 1; }
    else { if (c > 0) pegs[p] = c - 1; }
    beam.setLoads(loads()); show();
  }
  var addB = h('button', { type: 'button' }, 'Add masses');
  var remB = h('button', { type: 'button', class: 'secondary' }, 'Remove masses');
  var clrB = h('button', { type: 'button', class: 'ghost' }, 'Clear');
  var recB = h('button', { type: 'button' }, 'Record');
  addB.onclick = function () { mode = 'add'; addB.className = ''; remB.className = 'secondary'; };
  remB.onclick = function () { mode = 'remove'; remB.className = ''; addB.className = 'secondary'; };
  clrB.onclick = function () { pegs = {}; beam.setLoads([]); show(); };
  var status = h('div', { class: 'status' });
  var msg = h('div', { class: 'fb' });
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, addB, remB, clrB));
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, recB, status));
  card.appendChild(msg);

  function side(sign) {
    var parts = [], F = 0, M = 0;
    for (var p = 1; p <= 10; p++) { var c = pegs[sign * p] || 0; if (c) { parts.push(UI.fmt(c * 0.1) + ' N at ' + p + ' cm'); F += c * 0.1; M += c * 0.1 * p; } }
    return { text: parts.join(' + '), F: UI.round(F, 2), M: UI.round(M, 2), n: Math.round(F * 10) };
  }
  function show() {
    var L = side(-1), R = side(1);
    UI.feedback(msg, '', '');
    if (!L.n && !R.n) { status.className = 'status'; status.textContent = 'Empty beam'; }
    else if (beam.balanced()) { status.className = 'status good'; status.textContent = 'Balanced!'; }
    else { status.className = 'status bad'; status.textContent = beam.net() > 0 ? 'Tips to the right' : 'Tips to the left'; }
  }
  show();

  var recs = [], sigs = {};
  var tbody = h('tbody');
  var reveal = false;
  var countEl = h('span', { class: 'pill' }, '0 / 5 recorded');
  var revealBtn = h('button', { type: 'button', class: 'hidden' }, 'Calculate force × distance for me');
  root.appendChild(h('div', { class: 'card' },
    h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, 'Results table'), countEl),
    h('div', { class: 'table-scroll', style: 'margin-top:8px' }, h('table', { class: 'data' },
      h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Left side'), h('th', {}, 'Left force × distance (N cm)'), h('th', {}, 'Right side'), h('th', {}, 'Right force × distance (N cm)'))),
      tbody)),
    h('div', { class: 'row', style: 'margin-top:12px' }, revealBtn)));

  function row(r, i) {
    return h('tr', {}, h('td', {}, String(i + 1)), h('td', {}, r.L.text), h('td', {}, reveal ? UI.fmt(r.L.M) : '?'), h('td', {}, r.R.text), h('td', {}, reveal ? UI.fmt(r.R.M) : '?'));
  }
  function redraw() { tbody.innerHTML = ''; recs.forEach(function (r, i) { tbody.appendChild(row(r, i)); }); }

  recB.addEventListener('click', function () {
    var L = side(-1), R = side(1);
    if (!L.n || !R.n) { UI.feedback(msg, 'bad', 'You need masses on both sides.'); return; }
    if (!beam.balanced()) { UI.feedback(msg, 'bad', 'The beam is not balanced yet. Move or add masses until it is level.'); return; }
    var sig = L.text + '|' + R.text, sig2 = R.text + '|' + L.text;
    if (sigs[sig] || sigs[sig2]) { UI.feedback(msg, 'bad', 'You have already recorded that one. Try a different combination.'); return; }
    if (recs.length >= 5) { UI.feedback(msg, 'info', 'You already have 5 results.'); return; }
    var unequalSoFar = recs.filter(function (r) { return r.L.n !== r.R.n; }).length;
    if (L.n === R.n && recs.length - unequalSoFar >= 3) {
      UI.feedback(msg, 'bad', 'Balanced, but remember you need at least 2 results with a <b>different number of masses</b> on each side. Try one of those!'); return;
    }
    sigs[sig] = true;
    recs.push({ L: L, R: R });
    redraw();
    countEl.textContent = recs.length + ' / 5 recorded';
    UI.feedback(msg, 'good', 'Result recorded!' + (L.n !== R.n ? ' Nice - different masses on each side.' : ''));
    if (recs.length === 5) { revealBtn.classList.remove('hidden'); }
  });
  revealBtn.addEventListener('click', function () {
    reveal = true; redraw(); revealBtn.classList.add('hidden');
    root.appendChild(h('div', { class: 'card note' }, 'Look carefully at your table, then answer.'));
    UI.questionSet(root, [
      UI.mcq({ q: 'What do you notice about the balanced results?', options: [
        'Force × distance on the left is equal to force × distance on the right.',
        'The number of masses on each side is always equal.',
        'The masses are always the same distance from the pivot.',
        'Force × distance is always bigger on the left.'
      ], correct: 0, hint: 'Compare the two force × distance columns in each row.' }),
      UI.numQ({ q: 'Imagine 0.2 N hanging 6 cm from the pivot. What is force × distance for that side?', answer: 1.2, unit: 'N cm', hint: '0.2 &times; 6 = ?' }),
      UI.numQ({ q: 'To balance it with <b>three</b> masses (0.3 N) hanging together on the other side, which peg (distance in cm) should they go on?', answer: 4, tol: 0.01, unit: 'cm',
        hint: '0.3 &times; distance must equal 1.2 N cm.', good: 'Correct - 0.3 N &times; 4 cm = 1.2 N cm. Try it on the beam!' })
    ], ACTIVITY.finish);
  });
})();
