/* Reusable beam / seesaw drawing with optional tapping and tilting.
   Positions: negative = left of pivot, positive = right of pivot. */
(function () {
  var W = 640, PX = 320, HALF = 285;

  function create(container, opts) {
    opts = opts || {};
    var o = {
      maxX: opts.maxX || opts.pegs || 10,
      pegs: opts.pegs || 0,              // number of pegs each side (0 = none drawn)
      pegLabel: opts.pegLabel || null,   // function(n) -> label under peg
      massN: opts.massN || 0.1,          // newtons per mass
      massLabel: opts.massLabel || '',
      height: opts.height || 300,
      py: opts.py || 120,
      maxTilt: opts.maxTilt == null ? 12 : opts.maxTilt,
      onTap: opts.onTap || null,
      seesaw: !!opts.seesaw,
      showDims: opts.showDims !== false,
      autoTilt: opts.autoTilt !== false,
      unit: opts.unit || 'cm'
    };
    var H = o.height, PY = o.py;
    var scale = (HALF - 18) / o.maxX;
    var loads = [];
    var angle = 0, target = 0, anim = null, dims = o.showDims;

    var wrap = document.createElement('div');
    wrap.className = 'sim-wrap';
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('class', 'sim');
    svg.setAttribute('role', 'img');
    wrap.appendChild(svg);
    container.appendChild(wrap);

    if (o.onTap) {
      svg.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('[data-peg]') : null;
        if (!t) return;
        o.onTap(parseInt(t.getAttribute('data-peg'), 10));
      });
      svg.style.cursor = 'pointer';
    }

    function net() {
      var m = 0;
      loads.forEach(function (L) { m += force(L) * L.x * (L.up ? -1 : 1); });
      return m;
    }
    function force(L) { return L.F != null ? L.F : (L.n || 0) * o.massN; }
    function moments() {
      var cw = 0, acw = 0;
      loads.forEach(function (L) {
        var m = force(L) * Math.abs(L.x);
        var clockwise = (L.x > 0) !== !!L.up;
        if (clockwise) cw += m; else acw += m;
      });
      return { cw: cw, acw: acw };
    }
    function tiltFor() {
      var n = net();
      if (Math.abs(n) < 1e-6) return 0;
      return n > 0 ? o.maxTilt : -o.maxTilt;
    }

    function pt(x, a, off) {
      var r = x * scale, rad = a * Math.PI / 180;
      off = off || 0; // perpendicular offset (negative = above beam)
      return {
        x: PX + r * Math.cos(rad) - off * Math.sin(rad),
        y: PY + r * Math.sin(rad) + off * Math.cos(rad)
      };
    }
    function colour(x) { return x < 0 ? 'var(--left)' : 'var(--right)'; }

    function render() {
      var s = [];
      var a = angle;
      // ground + pivot
      var groundY = PY + 70;
      s.push('<line x1="' + (PX - 70) + '" y1="' + groundY + '" x2="' + (PX + 70) + '" y2="' + groundY + '" style="stroke:var(--line);stroke-width:3"/>');
      s.push('<polygon points="' + PX + ',' + (PY + 8) + ' ' + (PX - 26) + ',' + groundY + ' ' + (PX + 26) + ',' + groundY + '" style="fill:var(--pivot)"/>');
      // beam
      var bt = o.seesaw ? 12 : 16;
      s.push('<g transform="rotate(' + a.toFixed(3) + ' ' + PX + ' ' + PY + ')">');
      s.push('<rect x="' + (PX - HALF) + '" y="' + (PY - bt / 2) + '" width="' + (2 * HALF) + '" height="' + bt + '" rx="4" style="fill:var(--beam)"/>');
      if (o.pegs) {
        for (var i = -o.pegs; i <= o.pegs; i++) {
          if (i === 0) continue;
          var gx = PX + i * scale;
          s.push('<circle cx="' + gx + '" cy="' + PY + '" r="3.2" style="fill:var(--ink);opacity:.55"/>');
        }
      }
      s.push('<circle cx="' + PX + '" cy="' + PY + '" r="5" style="fill:var(--ink)"/>');
      s.push('</g>');
      // peg labels
      if (o.pegs) {
        for (var j = -o.pegs; j <= o.pegs; j++) {
          if (j === 0) continue;
          var lp = pt(j, a, -18);
          var lab = o.pegLabel ? o.pegLabel(Math.abs(j)) : String(Math.abs(j));
          s.push('<text x="' + lp.x.toFixed(1) + '" y="' + lp.y.toFixed(1) + '" text-anchor="middle" font-size="12" style="fill:var(--muted)">' + lab + '</text>');
        }
      }
      // loads
      loads.forEach(function (L) {
        var c = L.color || colour(L.x);
        var p = pt(L.x, a, L.up ? 8 : (o.seesaw ? -6 : 8));
        if (L.kind === 'arrow') {
          var len = L.len || 62;
          if (L.up) {
            s.push(arrow(p.x, p.y + len, p.x, p.y + 2, c));
            s.push('<text x="' + (p.x + 8) + '" y="' + (p.y + len - 4) + '" font-size="16" font-weight="700" style="fill:' + c + '">' + (L.label || '') + '</text>');
          } else {
            var top = pt(L.x, a, -8);
            s.push(arrow(top.x, top.y - len, top.x, top.y - 2, c));
            s.push('<text x="' + (top.x + 8) + '" y="' + (top.y - len + 14) + '" font-size="16" font-weight="700" style="fill:' + c + '">' + (L.label || '') + '</text>');
          }
        } else if (L.kind === 'person') {
          var base = pt(L.x, a, -6);
          var sz = L.size || 1;
          var bodyH = 34 * sz, headR = 11 * sz;
          s.push('<line x1="' + base.x + '" y1="' + base.y + '" x2="' + base.x + '" y2="' + (base.y - bodyH) + '" style="stroke:' + c + ';stroke-width:' + (10 * sz) + ';stroke-linecap:round"/>');
          s.push('<circle cx="' + base.x + '" cy="' + (base.y - bodyH - headR - 2) + '" r="' + headR + '" style="fill:' + c + '"/>');
          s.push('<text x="' + base.x + '" y="' + (base.y - bodyH - 2 * headR - 8) + '" text-anchor="middle" font-size="14" font-weight="700" style="fill:var(--ink)">' + (L.label || '') + '</text>');
        } else if ((L.n || 0) > 0) {
          // stack of slotted masses hanging from a peg
          var hp = pt(L.x, a, 0);
          var stringLen = 16, mh = 11, mw = 26;
          s.push('<line x1="' + hp.x + '" y1="' + hp.y + '" x2="' + hp.x + '" y2="' + (hp.y + stringLen) + '" style="stroke:var(--ink);stroke-width:1.5"/>');
          for (var k = 0; k < L.n; k++) {
            var yy = hp.y + stringLen + k * (mh + 1);
            s.push('<rect x="' + (hp.x - mw / 2) + '" y="' + yy + '" width="' + mw + '" height="' + mh + '" rx="2" style="fill:' + c + ';stroke:var(--card);stroke-width:1"/>');
          }
          if (L.n > 1 || o.massLabel) {
            s.push('<text x="' + hp.x + '" y="' + (hp.y + stringLen + L.n * (mh + 1) + 14) + '" text-anchor="middle" font-size="12" font-weight="700" style="fill:var(--ink)">' + (L.label || (L.n + (o.massLabel ? ' ' + o.massLabel : ''))) + '</text>');
          }
        }
      });
      // dimension lines (only when level)
      if (dims && Math.abs(a) < 0.01) {
        var dimY = PY + 92, used = {};
        loads.forEach(function (L) {
          if (!L.dim) return;
          var side = L.x < 0 ? -1 : 1;
          var lvl = used[side] || 0; used[side] = lvl + 1;
          var y = dimY + lvl * 22;
          var x2 = PX + L.x * scale;
          var c = L.color || colour(L.x);
          s.push('<line x1="' + PX + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" style="stroke:' + c + ';stroke-width:1.5"/>');
          s.push('<line x1="' + x2 + '" y1="' + (y - 7) + '" x2="' + x2 + '" y2="' + (y + 7) + '" style="stroke:' + c + ';stroke-width:1.5"/>');
          s.push('<line x1="' + PX + '" y1="' + (y - 7) + '" x2="' + PX + '" y2="' + (y + 7) + '" style="stroke:' + c + ';stroke-width:1.5"/>');
          s.push('<text x="' + ((PX + x2) / 2) + '" y="' + (y - 4) + '" text-anchor="middle" font-size="14" font-weight="600" style="fill:' + c + '">' + L.dim + '</text>');
        });
      }
      // tap targets
      if (o.onTap && o.pegs) {
        for (var t = -o.pegs; t <= o.pegs; t++) {
          if (t === 0) continue;
          var tp = pt(t, a, 0);
          s.push('<rect data-peg="' + t + '" x="' + (tp.x - scale / 2) + '" y="' + (tp.y - 30) + '" width="' + scale + '" height="' + (H - tp.y + 30) + '" style="fill:transparent"/>');
        }
      }
      svg.innerHTML = s.join('');
    }

    function arrow(x1, y1, x2, y2, c) {
      var ang = Math.atan2(y2 - y1, x2 - x1), hl = 12;
      var a1 = ang + Math.PI * 0.85, a2 = ang - Math.PI * 0.85;
      return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + (x2 - 6 * Math.cos(ang)) + '" y2="' + (y2 - 6 * Math.sin(ang)) + '" style="stroke:' + c + ';stroke-width:4;stroke-linecap:round"/>' +
        '<polygon points="' + x2 + ',' + y2 + ' ' + (x2 + hl * Math.cos(a1)) + ',' + (y2 + hl * Math.sin(a1)) + ' ' + (x2 + hl * Math.cos(a2)) + ',' + (y2 + hl * Math.sin(a2)) + '" style="fill:' + c + '"/>';
    }

    function animateTo(t, ms) {
      target = t;
      if (anim) cancelAnimationFrame(anim);
      var start = angle, t0 = null;
      ms = ms || 600;
      function step(ts) {
        if (t0 == null) t0 = ts;
        var f = Math.min(1, (ts - t0) / ms);
        var e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        angle = start + (target - start) * e;
        render();
        if (f < 1) anim = requestAnimationFrame(step); else anim = null;
      }
      anim = requestAnimationFrame(step);
    }

    var api = {
      el: wrap,
      svg: svg,
      setLoads: function (l, opt) {
        loads = l || [];
        opt = opt || {};
        if (opt.level) { if (anim) cancelAnimationFrame(anim); anim = null; angle = 0; render(); return api; }
        if (o.autoTilt && !opt.noTilt) animateTo(tiltFor(), opt.ms); else render();
        return api;
      },
      release: function () { animateTo(tiltFor(), 900); },
      level: function () { if (anim) cancelAnimationFrame(anim); anim = null; angle = 0; render(); },
      showDims: function (v) { dims = v; render(); },
      net: net,
      moments: moments,
      balanced: function () { return Math.abs(net()) < 1e-6; },
      loads: function () { return loads; }
    };
    render();
    return api;
  }

  window.Beam = { create: create };
})();
