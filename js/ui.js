/* Small helpers shared by every activity. */
(function () {
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!attrs.hasOwnProperty(k) || attrs[k] == null) continue;
        if (k === 'class') el.className = attrs[k];
        else if (k === 'html') el.innerHTML = attrs[k];
        else if (k === 'text') el.textContent = attrs[k];
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
        else el.setAttribute(k, attrs[k]);
      }
    }
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
    if (typeof c === 'string' || typeof c === 'number') el.appendChild(document.createTextNode(String(c)));
    else el.appendChild(c);
  }

  function parseNum(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/,/g, '.').replace(/[^0-9.\-]/g, ' ').trim().split(/\s+/)[0];
    if (!s) return NaN;
    return parseFloat(s);
  }
  function near(v, target, tol) {
    if (isNaN(v)) return false;
    if (tol == null) tol = Math.max(Math.abs(target) * 0.01, 0.001);
    return Math.abs(v - target) <= tol + 1e-9;
  }
  function round(x, dp) { var m = Math.pow(10, dp || 0); return Math.round(x * m) / m; }
  function fmt(x) { return String(round(x, 3)); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function feedback(el, kind, msg) { el.className = 'fb ' + (kind || ''); el.innerHTML = msg || ''; }

  /* ---------- Question widgets ----------
     Each returns { el, check() -> boolean, locked } */
  function numQ(o) {
    var input = h('input', { type: 'text', inputmode: 'decimal', class: 'ans', autocomplete: 'off', 'aria-label': o.q });
    var fb = h('div', { class: 'fb' });
    var w = {
      el: h('div', { class: 'q' }, h('div', { html: o.q }), h('div', { class: 'row', style: 'margin-top:6px' }, input, o.unit ? h('span', { html: o.unit }) : null), fb),
      input: input, locked: false,
      check: function () {
        if (w.locked) return true;
        var v = parseNum(input.value);
        var ok = o.accept ? o.accept(v, input.value) : near(v, o.answer, o.tol);
        input.classList.toggle('ok', ok); input.classList.toggle('no', !ok);
        if (ok) { w.locked = true; input.readOnly = true; feedback(fb, 'good', o.good || 'Correct!'); }
        else feedback(fb, 'bad', input.value.trim() === '' ? 'Have a go at this one.' : (typeof o.hint === 'function' ? o.hint(v) : (o.hint || 'Not quite - try again.')));
        return ok;
      }
    };
    return w;
  }

  function textQ(o) {
    var input = h('input', { type: 'text', class: 'wide', autocomplete: 'off', 'aria-label': o.q });
    var fb = h('div', { class: 'fb' });
    var w = {
      el: h('div', { class: 'q' }, h('div', { html: o.q }), h('div', { class: 'row', style: 'margin-top:6px' }, input), fb),
      locked: false,
      check: function () {
        if (w.locked) return true;
        var v = input.value.trim().toLowerCase().replace(/[^a-z ]/g, '').replace(/^(the|a) /, '').trim();
        var ok = o.accept.indexOf(v) !== -1;
        input.classList.toggle('ok', ok); input.classList.toggle('no', !ok);
        if (ok) { w.locked = true; input.readOnly = true; feedback(fb, 'good', o.good || 'Correct!'); }
        else feedback(fb, 'bad', v === '' ? 'Have a go at this one.' : (o.hint || 'Not quite - try again.'));
        return ok;
      }
    };
    return w;
  }

  function mcq(o) {
    var fb = h('div', { class: 'fb' });
    var sel = -1;
    var order = o.noShuffle ? o.options.map(function (_, i) { return i; }) : shuffle(o.options.map(function (_, i) { return i; }));
    var btns = [];
    var box = h('div', { class: 'choices', style: 'margin-top:8px' });
    order.forEach(function (idx) {
      var b = h('button', { type: 'button', class: 'choice', html: o.options[idx] });
      b.addEventListener('click', function () {
        if (w.locked) return;
        sel = idx;
        btns.forEach(function (x) { x.b.classList.remove('sel', 'no'); });
        b.classList.add('sel');
        if (o.instant) w.check();
      });
      btns.push({ b: b, idx: idx });
      box.appendChild(b);
    });
    var w = {
      el: h('div', { class: 'q' }, h('div', { html: o.q }), box, fb),
      locked: false,
      check: function () {
        if (w.locked) return true;
        if (sel < 0) { feedback(fb, 'bad', 'Choose an answer.'); return false; }
        var ok = sel === o.correct;
        btns.forEach(function (x) {
          x.b.classList.remove('ok', 'no');
          if (x.idx === sel) x.b.classList.add(ok ? 'ok' : 'no');
        });
        if (ok) { w.locked = true; feedback(fb, 'good', o.good || 'Correct!'); }
        else feedback(fb, 'bad', (o.hints && o.hints[sel]) || o.hint || 'Not quite - think again.');
        return ok;
      }
    };
    return w;
  }

  function selectQ(o) {
    var s = h('select', { 'aria-label': o.q });
    s.appendChild(h('option', { value: '' }, 'Choose...'));
    o.options.forEach(function (op, i) { s.appendChild(h('option', { value: String(i) }, op)); });
    var fb = h('div', { class: 'fb' });
    var w = {
      el: h('div', { class: 'q' }, h('div', { class: 'row' }, h('div', { html: o.q, style: 'flex:1;min-width:200px' }), s), fb),
      select: s, locked: false,
      check: function () {
        if (w.locked) return true;
        var ok = s.value === String(o.correct);
        s.classList.toggle('ok', ok); s.classList.toggle('no', !ok);
        if (ok) { w.locked = true; s.disabled = true; feedback(fb, 'good', o.good || 'Correct!'); }
        else feedback(fb, 'bad', s.value === '' ? 'Choose an answer.' : (o.hint || 'Not quite - try again.'));
        return ok;
      }
    };
    return w;
  }

  /* A group of questions with a single "Check" button. Calls onDone when everything is right. */
  function questionSet(parent, items, onDone, label) {
    var box = h('div', { class: 'card' });
    items.forEach(function (it) { box.appendChild(it.el); });
    var fb = h('div', { class: 'fb' });
    var btn = h('button', { type: 'button' }, label || 'Check answers');
    btn.addEventListener('click', function () {
      var all = true;
      items.forEach(function (it) { if (!it.check()) all = false; });
      if (all) { btn.disabled = true; feedback(fb, 'good', 'All correct!'); if (onDone) onDone(); }
      else {
        var right = items.filter(function (it) { return it.locked; }).length;
        feedback(fb, 'info', right + ' of ' + items.length + ' correct so far. Fix the red ones and check again.');
      }
    });
    box.appendChild(h('div', { class: 'row', style: 'margin-top:12px' }, btn));
    box.appendChild(fb);
    parent.appendChild(box);
    return box;
  }

  window.UI = {
    h: h, parseNum: parseNum, near: near, round: round, fmt: fmt, rnd: rnd, pick: pick, shuffle: shuffle,
    feedback: feedback, numQ: numQ, textQ: textQ, mcq: mcq, selectQ: selectQ, questionSet: questionSet
  };
})();
