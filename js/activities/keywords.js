(function () {
  var h = UI.h, root = ACTIVITY.root;
  root.appendChild(h('div', { class: 'card note' }, 'Choose the correct keyword for each definition.'));
  var words = ['moment', 'balanced', 'pivot', 'newton-metre (N m)', 'newton-centimetre (N cm)', 'clockwise', 'anticlockwise'];
  var defs = [
    ['The turning effect of a force.', 0],
    ['A beam that is not starting to rotate about its pivot.', 1],
    ['The point that a beam or lever turns around.', 2],
    ['The unit of moment when the distance is measured in metres.', 3],
    ['The unit of moment when the distance is measured in centimetres.', 4],
    ['Turning in the same direction as the hands of a clock.', 5],
    ['Turning in the opposite direction to the hands of a clock.', 6]
  ];
  UI.questionSet(root, UI.shuffle(defs).map(function (d) {
    return UI.selectQ({ q: d[0], options: words, correct: d[1] });
  }), ACTIVITY.finish);
})();
