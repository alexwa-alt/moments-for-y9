(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card note' }, 'Look at each beam. Decide whether each statement is true or false, then choose the best justification.'));
  var tf = ['True', 'False'];
  function beamCard(title, loads) {
    var c = h('div', { class: 'card' }, h('b', {}, title));
    Beam.create(c, { maxX: 32, height: 260, py: 120, autoTilt: false }).setLoads(loads, { level: true });
    root.appendChild(c);
  }
  beamCard('Beam A', [
    { kind: 'arrow', x: -15, F: 2, label: '2 N', dim: '15 cm' },
    { kind: 'arrow', x: 30, F: 1, label: '1 N', dim: '30 cm' }
  ]);
  UI.questionSet(root, [
    UI.selectQ({ q: 'The forces are the same size on each side.', options: tf, correct: 1, hint: 'Compare 2 N and 1 N.' }),
    UI.selectQ({ q: 'The product of force and distance is the same on each side.', options: tf, correct: 0, hint: 'Work out 2 &times; 15 and 1 &times; 30.' }),
    UI.selectQ({ q: 'Beam A is balanced.', options: tf, correct: 0, hint: 'A beam balances when force &times; distance is the same on each side.' }),
    UI.mcq({ q: 'Justify your answer: why is beam A balanced (or not)?', options: [
      'Balanced, because 2 N × 15 cm = 30 N cm and 1 N × 30 cm = 30 N cm.',
      'Not balanced, because the forces are different (2 N and 1 N).',
      'Not balanced, because the distances are different (15 cm and 30 cm).',
      'Balanced, because 2 N + 15 cm = 17 and 1 N + 30 cm = 31.'
    ], correct: 0, hint: 'Remember: multiply force by distance, and compare each side.' })
  ], partB, 'Check beam A');

  function partB() {
    beamCard('Beam B', [
      { kind: 'arrow', x: -20, F: 3, label: '3 N', dim: '20 cm' },
      { kind: 'arrow', x: 10, F: 3, label: '3 N', dim: '10 cm' }
    ]);
    UI.questionSet(root, [
      UI.selectQ({ q: 'The forces are the same size on each side.', options: tf, correct: 0, hint: 'Compare 3 N and 3 N.' }),
      UI.selectQ({ q: 'The product of force and distance is the same on each side.', options: tf, correct: 1, hint: 'Work out 3 &times; 20 and 3 &times; 10.' }),
      UI.selectQ({ q: 'Beam B is balanced.', options: tf, correct: 1, hint: 'The forces are equal, but are the turning effects equal?' }),
      UI.mcq({ q: 'Which way will beam B turn?', options: [
        'The left side goes down, because 60 N cm is bigger than 30 N cm.',
        'The right side goes down, because 30 N cm is bigger than 60 N cm.',
        'It stays level, because the forces are equal.'
      ], correct: 0, noShuffle: true, hint: 'The side with the bigger force &times; distance goes down.' })
    ], ACTIVITY.finish, 'Check beam B');
  }
})();
