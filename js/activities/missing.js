(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'Each beam is missing a value marked <b>?</b>. Work out what it must be for the beam to <b>balance</b>.' }),
    h('p', { html: 'Type your answer and press <b>Test on beam</b> - the beam uses <i>your</i> number, so you will see if it balances!' }),
    h('p', { class: 'sub', html: 'Tip: work out the moment on the side you know fully. The other side must have the same moment.' })
  ));
  var probs = [
    { Fl: 6, dl: 20, Fr: null, dr: 30, ans: 4, unit: 'N' },
    { Fl: 5, dl: 24, Fr: 8, dr: null, ans: 15, unit: 'cm' },
    { Fl: null, dl: 10, Fr: 2, dr: 35, ans: 7, unit: 'N' },
    { Fl: 0.4, dl: 15, Fr: 0.3, dr: null, ans: 20, unit: 'cm' }
  ];
  var done = 0;
  probs.forEach(function (p, i) {
    var c = h('div', { class: 'card' }, h('b', {}, 'Beam ' + (i + 1)));
    root.appendChild(c);
    var beam = Beam.create(c, { maxX: 40, height: 270, py: 120, maxTilt: 10 });
    function loads(v) {
      var Fl = p.Fl, dl = p.dl, Fr = p.Fr, dr = p.dr;
      var unknownF = (Fl == null || Fr == null);
      var lab = v == null ? '?' : UI.fmt(v);
      if (Fl == null) Fl = v; if (Fr == null) Fr = v; if (dr == null) dr = v;
      var drawDr = dr == null ? 25 : Math.min(Math.max(dr, 1), 40);
      return [
        { kind: 'arrow', x: -dl, F: Fl == null ? 0 : Fl, label: (p.Fl == null ? lab : p.Fl) + ' N', dim: dl + ' cm' },
        { kind: 'arrow', x: drawDr, F: Fr == null ? 0 : Fr, label: (p.Fr == null ? lab : p.Fr) + ' N', dim: (p.dr == null ? lab : p.dr) + ' cm' }
      ];
    }
    beam.setLoads(loads(null), { level: true });
    var input = h('input', { type: 'text', inputmode: 'decimal', class: 'ans', autocomplete: 'off', 'aria-label': 'missing value' });
    var btn = h('button', { type: 'button' }, 'Test on beam');
    var fb = h('div', { class: 'fb' });
    var what = p.Fl == null ? 'missing force on the left' : (p.Fr == null ? 'missing force on the right' : 'missing distance on the right');
    c.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, h('span', {}, 'The ' + what + ' = '), input, h('span', {}, p.unit), btn));
    c.appendChild(fb);
    var solved = false;
    btn.addEventListener('click', function () {
      if (solved) return;
      var v = UI.parseNum(input.value);
      if (isNaN(v) || v <= 0) { UI.feedback(fb, 'bad', 'Type a number first.'); return; }
      if (p.unit === 'cm' && v > 40) { UI.feedback(fb, 'bad', 'That is off the end of this beam (max 40 cm). Try again.'); return; }
      beam.setLoads(loads(v), { level: true });
      beam.showDims(false);
      setTimeout(function () { beam.release(); }, 150);
      var L = (p.Fl == null ? v : p.Fl) * p.dl, R = (p.Fr == null ? v : p.Fr) * (p.dr == null ? v : p.dr);
      if (UI.near(v, p.ans)) {
        solved = true; input.readOnly = true; input.classList.add('ok'); btn.disabled = true;
        UI.feedback(fb, 'good', 'Balanced! Left moment = ' + UI.fmt(L) + ' N cm, right moment = ' + UI.fmt(R) + ' N cm.');
        done++;
        if (done === probs.length) ACTIVITY.finish();
      } else {
        input.classList.add('no');
        UI.feedback(fb, 'bad', 'With your value: left moment = ' + UI.fmt(L) + ' N cm, right moment = ' + UI.fmt(R) + ' N cm. Not equal - try again.');
        setTimeout(function () { beam.setLoads(loads(null), { level: true }); beam.showDims(true); input.classList.remove('no'); }, 2200);
      }
    });
  });
})();
