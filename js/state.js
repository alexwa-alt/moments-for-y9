/* Progress storage for the Turning Forces activities. */
(function () {
  var KEY = 'turning-forces-y9-v1';

  var ACTIVITIES = [
    { id: 'starter',   title: 'Warm-up questions',          blurb: 'Five quick questions to get your brain ready.' },
    { id: 'keywords',  title: 'Keywords',                   blurb: 'Match each key word to its meaning.' },
    { id: 'door',      title: 'Push the door',              blurb: 'Where should you push to open a heavy door?' },
    { id: 'spanner',   title: 'The stuck nut',              blurb: 'Pick a spanner and work out the force needed.' },
    { id: 'seesaw',    title: 'Seesaw ideas',               blurb: 'Test three pupils’ ideas on a seesaw.' },
    { id: 'explore',   title: 'Balance beam lab',           blurb: 'Hang masses and record balanced results.' },
    { id: 'cards',     title: 'Balance challenge cards',    blurb: 'Find two ways to balance each card.' },
    { id: 'pattern',   title: 'Spot the pattern',           blurb: 'Use a results table to find the rule.' },
    { id: 'truefalse', title: 'True or false?',             blurb: 'Judge statements about two beams.' },
    { id: 'units',     title: 'Weights and units',          blurb: 'Grams to newtons, cm to m, N m vs N cm.' },
    { id: 'calc',      title: 'Calculate the moment',       blurb: 'Five moment calculations.' },
    { id: 'direction', title: 'Clockwise or anticlockwise?', blurb: 'Which way will each force turn the beam?' },
    { id: 'predict',   title: 'Will it balance?',           blurb: 'Calculate, predict, then release the beam.' },
    { id: 'taskb',     title: 'Results table',              blurb: 'Complete a balance beam results table.' },
    { id: 'missing',   title: 'Make it balance',            blurb: 'Find the missing force or distance.' },
    { id: 'sport',     title: 'Real-world challenge',       blurb: 'Rowing, cycling, seesaws and more.' }
  ];

  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

  function blank() {
    var s;
    do { s = rnd(6, 19); } while (s % 5 === 0);
    return { name: '', start: s, done: {} };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && typeof d.start === 'number' && d.done) return d;
      }
    } catch (e) {}
    var b = blank();
    save(b);
    return b;
  }

  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function total(d) {
    d = d || load();
    var t = d.start;
    for (var k in d.done) if (d.done.hasOwnProperty(k)) t += d.done[k];
    return t;
  }

  function countDone(d) {
    d = d || load();
    var n = 0;
    ACTIVITIES.forEach(function (a) { if (d.done[a.id] != null) n++; });
    return n;
  }

  // Works out the points for finishing an activity.
  function bonusFor(t, isFinal) {
    var p, tries = 0;
    do {
      p = rnd(8, 40);
      tries++;
    } while (((t + p) % 5 === 0) !== isFinal && tries < 500);
    return p;
  }

  function award(id) {
    var d = load();
    if (d.done[id] != null) return { points: d.done[id], already: true, total: total(d) };
    var remaining = ACTIVITIES.filter(function (a) { return d.done[a.id] == null; }).length;
    var p = bonusFor(total(d), remaining === 1);
    d.done[id] = p;
    save(d);
    return { points: p, already: false, total: total(d) };
  }

  window.TF = {
    ACTIVITIES: ACTIVITIES,
    load: load,
    save: save,
    total: total,
    countDone: countDone,
    award: award,
    isDone: function (id) { return load().done[id] != null; },
    setName: function (n) { var d = load(); d.name = n; save(d); },
    reset: function () { save(blank()); },
    _bonusFor: bonusFor
  };
})();
