(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card note', html: 'Moments are everywhere in sport and everyday life. Use <b>moment = force &times; distance from the pivot</b>. Watch your units!' }));
  root.appendChild(h('h3', {}, 'Part 1: sport'));
  UI.questionSet(root, [
    UI.numQ({ q: '<b>Rowing:</b> A rower pulls the oar handle with a force of 300 N, 0.8 m from the pivot. Calculate the turning effect.', answer: 240, unit: 'N m', hint: '300 &times; 0.8' }),
    UI.numQ({ q: '<b>Cycling:</b> A cyclist pushes down on a pedal with 200 N. The pedal crank is 0.17 m long. Calculate the moment.', answer: 34, unit: 'N m', hint: '200 &times; 0.17' }),
    UI.numQ({ q: '<b>Tennis:</b> The weight of a racket (3 N) acts 0.3 m from the player’s wrist. What moment does the wrist have to resist?', answer: 0.9, unit: 'N m', hint: '3 &times; 0.3' }),
    UI.mcq({ q: '<b>Rowing:</b> Two rowers pull with the same force. Rower A holds the oar 0.6 m from the pivot, rower B holds it 0.9 m from the pivot. Who produces the bigger turning effect?', options: [
      'Rower B, because they are further from the pivot.', 'Rower A, because they are closer to the pivot.', 'They are the same, because the force is the same.'
    ], correct: 0, noShuffle: true, hint: 'Same force, so compare the distances.' })
  ], part2, 'Check part 1');

  function part2() {
    root.appendChild(h('h3', {}, 'Part 2: the playground seesaw'));
    var c = h('div', { class: 'card' });
    root.appendChild(c);
    Beam.create(c, { maxX: 2.5, seesaw: true, height: 250, py: 150, autoTilt: false }).setLoads([
      { kind: 'person', x: -1.5, F: 400, label: '400 N', size: 0.9, dim: '1.5 m' },
      { kind: 'person', x: 1.0, F: 600, label: '600 N ?', size: 1.1 }
    ], { level: true });
    UI.questionSet(root, [
      UI.numQ({ q: 'A 400 N child sits 1.5 m from the pivot. What is their anticlockwise moment?', answer: 600, unit: 'N m', hint: '400 &times; 1.5' }),
      UI.numQ({ q: 'How far from the pivot must a 600 N adult sit on the other side to balance the seesaw?', answer: 1, unit: 'm', hint: '600 &times; distance = 600 N m' })
    ], part3, 'Check part 2');
  }

  function part3() {
    root.appendChild(h('h3', {}, 'Part 3: extension - more than one force'));
    var c = h('div', { class: 'card' },
      h('p', { html: 'When there is more than one force on a side, <b>add the moments together</b>.' }));
    root.appendChild(c);
    Beam.create(c, { maxX: 40, height: 270, py: 120, autoTilt: false }).setLoads([
      { kind: 'arrow', x: -20, F: 3, label: '3 N', dim: '20 cm' },
      { kind: 'arrow', x: -10, F: 2, label: '2 N', dim: '10 cm', len: 40 },
      { kind: 'arrow', x: 20, F: 4, label: '4 N ?', color: 'var(--right)' }
    ], { level: true });
    UI.questionSet(root, [
      UI.numQ({ q: 'What is the <b>total</b> anticlockwise moment from the two forces on the left?', answer: 80, unit: 'N cm', hint: '(3 &times; 20) + (2 &times; 10)' }),
      UI.numQ({ q: 'How far from the pivot must the 4 N force be to balance the beam?', answer: 20, unit: 'cm', hint: '4 &times; distance = 80 N cm' })
    ], ACTIVITY.finish, 'Check part 3');
  }
})();
