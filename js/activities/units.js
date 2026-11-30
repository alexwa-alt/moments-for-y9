(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card' },
    h('p', { html: 'On Earth, each <b>100 g</b> has a weight of <b>1 N</b> (because the gravitational field strength is 10 N/kg).' }),
    h('p', { html: 'So: 10 g &rarr; 0.1 N &nbsp;&nbsp; 100 g &rarr; 1 N &nbsp;&nbsp; 1 kg (1000 g) &rarr; 10 N' }),
    h('p', { html: 'Moments are measured in <b>N m</b> (if distance is in metres) or <b>N cm</b> (if distance is in centimetres). 1 m = 100 cm.' })
  ));
  root.appendChild(h('h3', {}, 'Part 1: masses to weights'));
  UI.questionSet(root, [
    UI.numQ({ q: 'What is the weight of a 10 g mass?', answer: 0.1, unit: 'N', hint: '100 g is 1 N, so 10 g is ten times smaller.' }),
    UI.numQ({ q: 'What is the weight of a 50 g mass?', answer: 0.5, unit: 'N', hint: 'Divide the mass in grams by 100.' }),
    UI.numQ({ q: 'What is the weight of a 250 g mass?', answer: 2.5, unit: 'N', hint: 'Divide the mass in grams by 100.' }),
    UI.numQ({ q: 'What is the weight of a 2 kg bag?', answer: 20, unit: 'N', hint: 'Weight = mass in kg &times; 10 N/kg.' }),
    UI.mcq({ q: 'A pupil hangs 30 g on a balance beam and writes "force = 30". What mistake have they made?', options: [
      'They used the mass in grams instead of the weight in newtons (it should be 0.3 N).',
      'Nothing - grams are a unit of force.',
      'They should have written 30 kg.',
      'They should have written 3 N.'
    ], correct: 0, hint: 'Force is measured in newtons, not grams.' })
  ], part2, 'Check part 1');

  function part2() {
    root.appendChild(h('h3', {}, 'Part 2: distances and units'));
    UI.questionSet(root, [
      UI.numQ({ q: 'Convert 45 cm into metres.', answer: 0.45, unit: 'm', hint: 'Divide by 100.' }),
      UI.numQ({ q: 'Convert 2.5 m into centimetres.', answer: 250, unit: 'cm', hint: 'Multiply by 100.' }),
      UI.numQ({ q: 'A force of 5 N acts 20 cm from a pivot. What is the moment in <b>N cm</b>?', answer: 100, unit: 'N cm', hint: 'moment = 5 &times; 20' }),
      UI.numQ({ q: 'Now give the same moment in <b>N m</b>. (Hint: 20 cm = 0.2 m)', answer: 1, unit: 'N m', hint: 'moment = 5 &times; 0.2' }),
      UI.mcq({ q: 'What does the unit "N m" mean?', options: [
        'Newtons multiplied by metres (force × distance).',
        'Newtons per metre (force ÷ distance).',
        'Newtons minus metres.',
        'Nanometres.'
      ], correct: 0, hint: 'A moment is force &times; distance, so the unit is newton &times; metre. "Per" would mean divide, like m/s.' })
    ], ACTIVITY.finish, 'Check part 2');
  }
})();
