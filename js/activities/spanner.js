(function () {
  var h = UI.h, root = ACTIVITY.root;
  var NEED = 30; // N m
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'A wheel nut is stuck. It needs a turning effect of <b>' + NEED + ' N m</b> to undo it. You have three spanners: <b>0.1 m</b>, <b>0.2 m</b> and <b>0.3 m</b> long (measured from the centre of the nut to where you push).' }),
    h('p', { html: 'Pick a spanner, choose a force and press <b>Pull!</b> Find the <b>smallest force</b> that undoes the nut with each spanner.' })
  ));
  var card = h('div', { class: 'card' }); root.appendChild(card);
  var svgNS = 'http://www.w3.org/2000/svg';
  var wrap = h('div', { class: 'sim-wrap' });
  var svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 640 260'); svg.setAttribute('class', 'sim');
  wrap.appendChild(svg); card.appendChild(wrap);

  var L = 0.1, F = 100, ang = 0, nutAng = 0, anim = null;
  var NX = 120, NY = 150, PXM = 1500; // px per metre
  function draw() {
    var s = [], len = L * PXM;
    s.push('<g transform="rotate(' + nutAng + ' ' + NX + ' ' + NY + ')"><polygon points="' + hex(NX, NY, 26) + '" style="fill:var(--pivot)"/><circle cx="' + NX + '" cy="' + NY + '" r="9" style="fill:var(--card)"/></g>');
    s.push('<g transform="rotate(' + ang + ' ' + NX + ' ' + NY + ')">');
    s.push('<rect x="' + NX + '" y="' + (NY - 11) + '" width="' + (len + 25) + '" height="22" rx="10" style="fill:var(--mass)"/>');
    s.push('<circle cx="' + NX + '" cy="' + NY + '" r="34" style="fill:none;stroke:var(--mass);stroke-width:14"/>');
    var px = NX + len, al = 25 + F / 4;
    s.push('<line x1="' + px + '" y1="' + (NY - 18 - al) + '" x2="' + px + '" y2="' + (NY - 22) + '" style="stroke:var(--left);stroke-width:5;stroke-linecap:round"/>');
    s.push('<polygon points="' + px + ',' + (NY - 12) + ' ' + (px - 9) + ',' + (NY - 27) + ' ' + (px + 9) + ',' + (NY - 27) + '" style="fill:var(--left)"/>');
    s.push('<text x="' + (px + 10) + '" y="' + (NY - 30) + '" font-size="15" font-weight="700" style="fill:var(--left)">' + F + ' N</text>');
    s.push('</g>');
    s.push('<line x1="' + NX + '" y1="' + (NY + 50) + '" x2="' + (NX + len) + '" y2="' + (NY + 50) + '" style="stroke:var(--ink);stroke-width:1.5"/>');
    s.push('<line x1="' + (NX + len) + '" y1="' + (NY + 43) + '" x2="' + (NX + len) + '" y2="' + (NY + 57) + '" style="stroke:var(--ink);stroke-width:1.5"/>');
    s.push('<line x1="' + NX + '" y1="' + (NY + 43) + '" x2="' + NX + '" y2="' + (NY + 57) + '" style="stroke:var(--ink);stroke-width:1.5"/>');
    s.push('<text x="' + (NX + len / 2) + '" y="' + (NY + 75) + '" text-anchor="middle" font-size="14" style="fill:var(--ink)">' + L.toFixed(1) + ' m</text>');
    svg.innerHTML = s.join('');
  }
  function hex(cx, cy, r) { var p = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function animate(to, nutTo) {
    if (anim) cancelAnimationFrame(anim);
    var a0 = ang, n0 = nutAng, t0 = null;
    function step(t) { if (t0 == null) t0 = t; var f = Math.min(1, (t - t0) / 700); var e = 1 - Math.pow(1 - f, 3); ang = a0 + (to - a0) * e; nutAng = n0 + (nutTo - n0) * e; draw(); if (f < 1) anim = requestAnimationFrame(step); }
    anim = requestAnimationFrame(step);
  }

  var sel = h('div', { class: 'row', style: 'margin-top:12px' }, h('span', {}, 'Spanner:'));
  [0.1, 0.2, 0.3].forEach(function (v) {
    var b = h('button', { type: 'button', class: v === L ? '' : 'secondary' }, v.toFixed(1) + ' m');
    b.addEventListener('click', function () { L = v; ang = 0; nutAng = 0; Array.prototype.forEach.call(sel.querySelectorAll('button'), function (x) { x.className = 'secondary'; }); b.className = ''; status.textContent = ''; draw(); });
    sel.appendChild(b);
  });
  card.appendChild(sel);
  var out = h('span', { class: 'readout' }, F + ' N');
  var rng = h('input', { type: 'range', min: 10, max: 400, step: 10, value: F, 'aria-label': 'Force' });
  rng.addEventListener('input', function () { F = parseInt(rng.value, 10); out.textContent = F + ' N'; ang = 0; nutAng = 0; status.textContent = ''; draw(); });
  card.appendChild(h('div', { class: 'slider-row', style: 'margin-top:12px' }, h('label', {}, 'Force'), rng, out));
  var pull = h('button', { type: 'button' }, 'Pull!');
  var status = h('div', { class: 'status', style: 'margin-top:10px;min-height:1.5em' });
  card.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, pull));
  card.appendChild(status);
  pull.addEventListener('click', function () {
    var m = UI.round(F * L, 2);
    if (m >= NEED - 1e-9) { animate(50, 50); status.className = 'status good'; status.innerHTML = F + ' N &times; ' + L.toFixed(1) + ' m = ' + m + ' N m. The nut turns!'; }
    else { animate(4, 0); setTimeout(function () { animate(0, 0); }, 250); status.className = 'status bad'; status.innerHTML = F + ' N &times; ' + L.toFixed(1) + ' m = ' + m + ' N m. Still stuck!'; }
  });
  draw();

  root.appendChild(h('div', { class: 'card note' }, 'Use the simulation to find the answers, then check them.'));
  UI.questionSet(root, [
    UI.numQ({ q: 'Smallest force to undo the nut with the <b>0.1 m</b> spanner:', answer: 300, unit: 'N', hint: 'Try different forces with the 0.1 m spanner. Force &times; 0.1 must reach 30 N m.' }),
    UI.numQ({ q: 'Smallest force to undo the nut with the <b>0.2 m</b> spanner:', answer: 150, unit: 'N', hint: 'Force &times; 0.2 must reach 30 N m.' }),
    UI.numQ({ q: 'Smallest force to undo the nut with the <b>0.3 m</b> spanner:', answer: 100, unit: 'N', hint: 'Force &times; 0.3 must reach 30 N m.' }),
    UI.mcq({ q: 'What happens to the force needed when the spanner length is doubled?', options: [
      'The force needed halves.', 'The force needed doubles.', 'The force needed stays the same.', 'The force needed goes up by 2 N.'
    ], correct: 0, hint: 'Compare your answers for the 0.1 m and 0.2 m spanners.' })
  ], ACTIVITY.finish);
})();
