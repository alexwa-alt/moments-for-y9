(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card note' }, 'Answer these questions from earlier topics. You need them all right to finish.'));
  UI.questionSet(root, [
    UI.textQ({ q: '1. What is the point a seesaw turns around called?', accept: ['pivot', 'fulcrum', 'pivot point'],
      hint: 'It starts with "p". It is the point in the middle the seesaw rotates about.', good: 'Correct - the pivot (also called the fulcrum).' }),
    UI.numQ({ q: '2. What is the weight of a 100 g mass on Earth?', answer: 1, unit: 'N',
      hint: 'Weight = mass (kg) &times; 10 N/kg. 100 g = 0.1 kg.' }),
    UI.numQ({ q: '3. Convert 1.5 m into cm.', answer: 150, unit: 'cm', hint: 'There are 100 cm in 1 m.' }),
    UI.numQ({ q: '4. If the forces on an object are balanced, what is the resultant force?', answer: 0, tol: 0.001, unit: 'N',
      hint: 'Balanced forces cancel each other out.' }),
    UI.numQ({ q: '5. Calculate the mean of 1.2 s, 1.4 s and 1.3 s.', answer: 1.3, tol: 0.001, unit: 's',
      hint: 'Add them up, then divide by how many there are (3).' })
  ], ACTIVITY.finish);
})();
