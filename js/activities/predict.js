(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'For each beam: calculate the <b>anticlockwise moment</b> (from the left force) and the <b>clockwise moment</b> (from the right force). Then predict what will happen when the beam is let go.' }),
    h('p', { class: 'sub', html: 'Worked example: 5 N at 20 cm on the left = 100 N cm anticlockwise. 4 N at 25 cm on the right = 100 N cm clockwise. Equal, so it is balanced.' })
  ));
  function gen(balanced) {
    for (var t = 0; t < 500; t++) {
      var Fl = UI.pick([2, 3, 4, 5, 6, 8, 10, 12]), dl = UI.pick([5, 10, 12, 15, 20, 25, 30, 35]);
      var Fr, dr;
      if (balanced) {
        Fr = UI.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]); dr = Fl * dl / Fr;
        if (dr !== Math.round(dr) || dr < 5 || dr > 38 || Fr === Fl) continue;
      } else {
        Fr = UI.pick([2, 3, 4, 5, 6, 8, 10, 12]); dr = UI.pick([5, 10, 15, 20, 25, 30, 35]);
        if (Fr * dr === Fl * dl || Math.abs(Fr * dr - Fl * dl) > 60) continue;
      }
      return { Fl: Fl, dl: dl, Fr: Fr, dr: dr };
    }
    return { Fl: 4, dl: 15, Fr: 6, dr: 10 };
  }
  var plan = UI.shuffle([true, true, false, false]);
  var doneCount = 0;
  function makeBeam(i) {
    var p = gen(plan[i]);
    var acw = p.Fl * p.dl, cw = p.Fr * p.dr;
    var c = h('div', { class: 'card' }, h('b', {}, 'Beam ' + (i + 1) + ' of 4'));
    root.appendChild(c);
    var beam = Beam.create(c, { maxX: 40, height: 270, py: 120, maxTilt: 10 });
    beam.setLoads([
      { kind: 'arrow', x: -p.dl, F: p.Fl, label: p.Fl + ' N', dim: p.dl + ' cm' },
      { kind: 'arrow', x: p.dr, F: p.Fr, label: p.Fr + ' N', dim: p.dr + ' cm' }
    ], { level: true });
    var correct = acw === cw ? 0 : (acw > cw ? 1 : 2);
    var box = UI.questionSet(c, [
      UI.numQ({ q: 'Anticlockwise moment (left side):', answer: acw, unit: 'N cm', hint: p.Fl + ' N &times; ' + p.dl + ' cm = ?' }),
      UI.numQ({ q: 'Clockwise moment (right side):', answer: cw, unit: 'N cm', hint: p.Fr + ' N &times; ' + p.dr + ' cm = ?' }),
      UI.selectQ({ q: 'Prediction:', options: ['It stays balanced', 'The left side goes down', 'The right side goes down'], correct: correct,
        hint: 'Compare your two moments. The side with the bigger moment goes down.' })
    ], function () {
      beam.showDims(false);
      setTimeout(function () { beam.release(); }, 200);
      doneCount++;
      if (doneCount === 4) ACTIVITY.finish(); else setTimeout(function () { makeBeam(i + 1); }, 1200);
    }, 'Check and release!');
    box.style.boxShadow = 'none'; box.style.border = 'none'; box.style.padding = '0'; box.style.marginTop = '12px';
  }
  makeBeam(0);
})();
