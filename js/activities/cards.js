(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'Each <b>challenge card</b> puts some 10 g masses (0.1 N each) on the <b>left</b> of the beam. You can only change the <b>right</b> side.' }),
    h('p', { html: 'Find <b>two different ways</b> to balance each card. Tap pegs on the right to add masses, then press <b>Submit</b>.' })
  ));
  var pool = [[2, 6], [3, 4], [1, 8], [2, 9], [4, 3], [1, 6], [2, 5], [3, 6], [4, 5], [2, 8], [3, 8], [4, 6]];
  var cards = UI.shuffle(pool).slice(0, 3).map(function (c) { return { n: c[0], p: c[1], ways: [] }; });
  var cur = 0, right = {}, mode = 'add';

  var deck = h('div', { class: 'card-deck' });
  root.appendChild(h('div', { class: 'card' }, h('b', {}, 'Your cards'), h('div', { style: 'margin-top:8px' }, deck)));
  var card = h('div', { class: 'card' }); root.appendChild(card);
  var title = h('div', { style: 'font-weight:700;margin-bottom:8px' });
  card.appendChild(title);
  var beam = Beam.create(card, { pegs: 10, massN: 0.1, onTap: tap, height: 300, py: 110 });
  var addB = h('button', { type: 'button' }, 'Add masses');
  var remB = h('button', { type: 'button', class: 'secondary' }, 'Remove masses');
  var clrB = h('button', { type: 'button', class: 'ghost' }, 'Clear right side');
  var subB = h('button', { type: 'button' }, 'Submit');
  var status = h('div', { class: 'status' });
  var msg = h('div', { class: 'fb' });
  var waysEl = h('div', { class: 'sub', style: 'margin-top:8px' });
  addB.onclick = function () { mode = 'add'; addB.className = ''; remB.className = 'secondary'; };
  remB.onclick = function () { mode = 'remove'; remB.className = ''; addB.className = 'secondary'; };
  clrB.onclick = function () { right = {}; update(); };
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, addB, remB, clrB));
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, subB, status));
  card.appendChild(msg); card.appendChild(waysEl);

  function tap(p) {
    if (p < 0) { UI.feedback(msg, 'info', 'The left side is fixed by the card. Change the right side.'); return; }
    var c = right[p] || 0;
    if (mode === 'add') { if (c >= 8) return; right[p] = c + 1; } else if (c > 0) right[p] = c - 1;
    update();
  }
  function loads() {
    var l = [{ x: -cards[cur].p, n: cards[cur].n }];
    for (var k in right) if (right[k] > 0) l.push({ x: +k, n: right[k] });
    return l;
  }
  function sig() { var a = []; for (var p = 1; p <= 10; p++) if (right[p]) a.push(right[p] + '@' + p); return a.join(','); }
  function update() {
    beam.setLoads(loads());
    UI.feedback(msg, '', '');
    var any = sig() !== '';
    if (!any) { status.className = 'status'; status.textContent = ''; }
    else if (beam.balanced()) { status.className = 'status good'; status.textContent = 'Balanced!'; }
    else { status.className = 'status bad'; status.textContent = beam.net() > 0 ? 'Tips to the right' : 'Tips to the left'; }
  }
  function describe(s) {
    return s.split(',').map(function (x) { var q = x.split('@'); return q[0] + ' mass' + (q[0] === '1' ? '' : 'es') + ' on peg ' + q[1]; }).join(' + ');
  }
  function renderDeck() {
    deck.innerHTML = '';
    cards.forEach(function (c, i) {
      var b = h('button', { type: 'button', class: 'cc' + (i === cur ? ' active' : '') + (c.ways.length >= 2 ? ' finished' : '') },
        h('div', {}, 'Card ' + (i + 1)),
        h('div', { style: 'font-size:.9rem' }, c.n + ' × 10 g on left peg ' + c.p),
        h('div', { style: 'font-size:.85rem' }, c.ways.length >= 2 ? '✓ done' : c.ways.length + ' / 2 ways'));
      b.onclick = function () { cur = i; right = {}; renderDeck(); select(); };
      deck.appendChild(b);
    });
  }
  function select() {
    var c = cards[cur];
    title.textContent = 'Card ' + (cur + 1) + ': ' + c.n + ' mass' + (c.n > 1 ? 'es' : '') + ' (' + UI.fmt(c.n * 0.1) + ' N) on the left, ' + c.p + ' cm from the pivot';
    waysEl.innerHTML = c.ways.length ? 'Ways found: <br>' + c.ways.map(function (w, i) { return (i + 1) + '. ' + describe(w); }).join('<br>') : '';
    beam.setLoads(loads(), { level: true });
    update();
  }
  subB.addEventListener('click', function () {
    var c = cards[cur], s = sig();
    if (!s) { UI.feedback(msg, 'bad', 'Add some masses to the right side first.'); return; }
    if (!beam.balanced()) { UI.feedback(msg, 'bad', 'Not balanced yet. Hint: work out force × distance on the left first.'); return; }
    if (c.ways.indexOf(s) !== -1) { UI.feedback(msg, 'bad', 'You already found that way. Find a different one!'); return; }
    if (c.ways.length >= 2) { UI.feedback(msg, 'info', 'This card is finished. Choose another card.'); return; }
    c.ways.push(s);
    renderDeck(); select();
    if (cards.every(function (x) { return x.ways.length >= 2; })) { UI.feedback(msg, 'good', 'All cards complete!'); ACTIVITY.finish(); return; }
    if (c.ways.length >= 2) {
      UI.feedback(msg, 'good', 'Card complete! Choose the next card.');
      for (var i = 0; i < cards.length; i++) if (cards[i].ways.length < 2) { cur = i; right = {}; setTimeout(function () { renderDeck(); select(); UI.feedback(msg, 'good', 'Card complete! Here is the next one.'); }, 900); break; }
    } else UI.feedback(msg, 'good', 'Nice! Now find a second, different way.');
  });
  renderDeck(); select();
})();
