(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card note', html: 'Imagine each beam can turn about its pivot. Which way would the force make it turn: <b>clockwise</b> &#8635; or <b>anticlockwise</b> &#8634;?' }));
  var set = [
    { x: -6, up: false }, { x: 7, up: false }, { x: -3, up: false }, { x: 9, up: false }, { x: -8, up: true }, { x: 5, up: true }
  ];
  set = UI.shuffle(set);
  var items = set.map(function (s, i) {
    var F = UI.pick([2, 4, 5, 8, 10]);
    var cw = (s.x > 0) !== s.up;
    var q = UI.selectQ({ q: '<b>Beam ' + (i + 1) + '</b>: this force turns the beam...', options: ['clockwise', 'anticlockwise'], correct: cw ? 0 : 1,
      hint: s.up ? 'An upward force lifts that side of the beam. Picture which way the beam would then rotate.' : 'A downward force pushes that side down. Picture which way the beam would then rotate.' });
    var holder = h('div');
    q.el.insertBefore(holder, q.el.firstChild);
    Beam.create(holder, { maxX: 10, height: 220, py: 110, autoTilt: false }).setLoads([{ kind: 'arrow', x: s.x, F: F, up: s.up, label: F + ' N' }], { level: true });
    return q;
  });
  UI.questionSet(root, items, function () {
    root.appendChild(h('div', { class: 'card note', html: 'Remember: when the beam is balanced, <b>total clockwise moment = total anticlockwise moment</b>.' }));
    UI.questionSet(root, [
      UI.mcq({ q: 'A beam has 5 N hanging 20 cm to the <b>left</b> of the pivot and 10 N hanging 10 cm to the <b>right</b>. Which statement is correct?', options: [
        'Anticlockwise moment = 100 N cm, clockwise moment = 100 N cm, so it is balanced.',
        'Clockwise moment = 100 N cm, anticlockwise moment = 50 N cm, so it turns clockwise.',
        'The right side has more force, so it turns clockwise.',
        'Anticlockwise moment = 25 N cm, clockwise moment = 20 N cm.'
      ], correct: 0, hint: 'Left side: 5 &times; 20. Right side: 10 &times; 10. A downward force on the left turns the beam anticlockwise.' })
    ], ACTIVITY.finish);
  });
})();
