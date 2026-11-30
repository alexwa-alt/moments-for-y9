(function () {
  var h = UI.h, root = ACTIVITY.root;
  var NEED = 12; // N m needed to open the door
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'You are looking <b>down from above</b> at a heavy fire door. The hinge is the pivot. The door needs a turning effect of <b>' + NEED + ' N m</b> to open.' }),
    h('p', { html: 'Use the sliders to choose how hard you push and how far from the hinge you push, then press <b>Push!</b>' })
  ));

  var card = h('div', { class: 'card' });
  root.appendChild(card);
  var svgNS = 'http://www.w3.org/2000/svg';
  var wrap = h('div', { class: 'sim-wrap' });
  var svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 640 360'); svg.setAttribute('class', 'sim');
  wrap.appendChild(svg); card.appendChild(wrap);

  var F = 20, d = 0.3, ang = 0, anim = null;
  var HX = 80, HY = 175, LEN = 450; // hinge position, door length in px for 1.0 m
  function draw() {
    var s = [];
    s.push('<rect x="20" y="' + (HY - 10) + '" width="52" height="20" style="fill:var(--pivot)"/>');
    s.push('<rect x="' + (HX + LEN + 6) + '" y="' + (HY - 10) + '" width="60" height="20" style="fill:var(--pivot)"/>');
    s.push('<text x="' + (HX + LEN / 2) + '" y="' + (HY + 50) + '" text-anchor="middle" font-size="14" style="fill:var(--muted)">doorway</text>');
    var r = ang * Math.PI / 180;
    s.push('<g transform="rotate(' + ang + ' ' + HX + ' ' + HY + ')">');
    s.push('<rect x="' + HX + '" y="' + (HY - 8) + '" width="' + LEN + '" height="16" rx="3" style="fill:var(--beam)"/>');
    s.push('<circle cx="' + (HX + LEN * 0.9) + '" cy="' + (HY - 14) + '" r="6" style="fill:var(--ink)"/>');
    for (var i = 1; i <= 9; i++) {
      var x = HX + LEN * i / 10;
      s.push('<line x1="' + x + '" y1="' + (HY + 8) + '" x2="' + x + '" y2="' + (HY + 14) + '" style="stroke:var(--ink);opacity:.5"/>');
      s.push('<text x="' + x + '" y="' + (HY + 28) + '" text-anchor="middle" font-size="11" style="fill:var(--muted)">' + (i / 10).toFixed(1) + ' m</text>');
    }
    var px = HX + LEN * d, alen = 30 + F * 2;
    s.push('<line x1="' + px + '" y1="' + (HY - 10 - alen) + '" x2="' + px + '" y2="' + (HY - 18) + '" style="stroke:var(--left);stroke-width:5;stroke-linecap:round"/>');
    s.push('<polygon points="' + px + ',' + (HY - 9) + ' ' + (px - 9) + ',' + (HY - 24) + ' ' + (px + 9) + ',' + (HY - 24) + '" style="fill:var(--left)"/>');
    s.push('<text x="' + (px + 10) + '" y="' + (HY - 20 - alen / 2) + '" font-size="15" font-weight="700" style="fill:var(--left)">' + F + ' N</text>');
    s.push('</g>');
    s.push('<circle cx="' + HX + '" cy="' + HY + '" r="9" style="fill:var(--ink)"/>');
    s.push('<text x="' + HX + '" y="' + (HY + 45) + '" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--ink)">hinge</text>');
    svg.innerHTML = s.join('');
  }
  function animate(to) {
    if (anim) cancelAnimationFrame(anim);
    var from = ang, t0 = null;
    function step(t) { if (t0 == null) t0 = t; var f = Math.min(1, (t - t0) / 800); ang = from + (to - from) * (1 - Math.pow(1 - f, 3)); draw(); if (f < 1) anim = requestAnimationFrame(step); }
    anim = requestAnimationFrame(step);
  }

  function slider(label, min, max, step, val, fmtv, on) {
    var out = h('span', { class: 'readout' }, fmtv(val));
    var inp = h('input', { type: 'range', min: min, max: max, step: step, value: val, 'aria-label': label });
    inp.addEventListener('input', function () { var v = parseFloat(inp.value); out.textContent = fmtv(v); on(v); });
    return h('div', { class: 'slider-row' }, h('label', {}, label), inp, out);
  }
  card.appendChild(h('div', { class: 'stack', style: 'margin-top:12px' },
    slider('Push force', 5, 60, 5, F, function (v) { return v + ' N'; }, function (v) { F = v; ang = 0; draw(); status.textContent = ''; }),
    slider('Distance from hinge', 0.1, 0.9, 0.1, d, function (v) { return v.toFixed(1) + ' m'; }, function (v) { d = Math.round(v * 10) / 10; ang = 0; draw(); status.textContent = ''; })
  ));
  var status = h('div', { class: 'status', style: 'margin-top:10px;min-height:1.5em' });
  var pushBtn = h('button', { type: 'button' }, 'Push!');
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, pushBtn));
  card.appendChild(status);
  draw();

  var goals = [
    { text: 'Open the door by pushing at the <b>handle</b> (0.9 m from the hinge).', test: function (f, dd, ok) { return ok && dd === 0.9; } },
    { text: 'Open the door by pushing at <b>0.2 m</b> from the hinge.', test: function (f, dd, ok) { return ok && dd === 0.2; } },
    { text: 'Open the door using the <b>smallest force possible</b> on the sliders.', test: function (f, dd, ok) { return ok && f === 15; } }
  ];
  var goalEls = goals.map(function (g) { return h('li', { html: g.text }); });
  var goalsDone = [false, false, false];
  root.appendChild(h('div', { class: 'card' }, h('b', {}, 'Challenges'), h('ul', {}, goalEls)));

  var qs;
  pushBtn.addEventListener('click', function () {
    var m = UI.round(F * d, 2);
    var ok = m >= NEED - 1e-9;
    if (ok) { animate(22); status.className = 'status good'; status.innerHTML = 'Turning effect = ' + F + ' N &times; ' + d.toFixed(1) + ' m = ' + m + ' N m. The door opens!'; }
    else { animate(3); setTimeout(function () { animate(0); }, 300); status.className = 'status bad'; status.innerHTML = 'Turning effect = ' + F + ' N &times; ' + d.toFixed(1) + ' m = ' + m + ' N m. Not enough - the door needs ' + NEED + ' N m.'; }
    goals.forEach(function (g, i) {
      if (!goalsDone[i] && g.test(F, d, ok)) { goalsDone[i] = true; goalEls[i].innerHTML = '&#10003; ' + g.text; goalEls[i].style.color = 'var(--good)'; }
    });
    if (goalsDone.every(Boolean) && !qs) showQs();
  });

  function showQs() {
    root.appendChild(h('div', { class: 'card note' }, 'Great experimenting! Now answer these questions.'));
    qs = UI.questionSet(root, [
      UI.numQ({ q: 'What force did you need to open the door when pushing 0.2 m from the hinge?', answer: 60, unit: 'N', hint: 'Look back at your challenge 2 result. Force &times; 0.2 m must be at least 12 N m.' }),
      UI.mcq({ q: 'Why are door handles placed far away from the hinge?', options: [
        'A bigger distance from the pivot gives a bigger turning effect, so less force is needed.',
        'The door is lighter at that end.',
        'The force is bigger further from the hinge.',
        'It is just for decoration - the position makes no difference.'
      ], correct: 0, hint: 'Think about turning effect = force &times; distance.' }),
      UI.numQ({ q: 'Calculate the turning effect when you push with 25 N at 0.8 m from the hinge.', answer: 20, unit: 'N m', hint: 'turning effect = force &times; distance = 25 &times; 0.8' })
    ], ACTIVITY.finish);
  }
})();
