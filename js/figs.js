/* 國貿通關 — 互動圖工具箱（各關共用）
   GM.plot    座標圖（自動換手機版尺寸）
   GM.market  供需圖＋貿易政策（關稅、配額、VER、出口補貼）的面積與福利
   GM.bars    橫條比較（可帶正負號）
   GM.steps   一步一步看
   GM.sorter  分類小遊戲
   GM.payoff  報酬矩陣（自動標出最佳反應與均衡）
   GM.morph   題目變形器
   GM.range   滑桿
   .quick / [data-tabs] 會自動啟用，不用另外寫程式 */
(function () {
  'use strict';

  var GM = window.GM;
  var $ = GM.$, $$ = GM.$$;
  var uid = 0;

  function el(h) { return typeof h === 'string' ? $(h) : h; }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* 數字：最多 d 位小數，去掉尾巴的 0，千分位 */
  function num(n, d) {
    var p = Math.pow(10, d == null ? 1 : d);
    var r = Math.round(n * p) / p;
    if (Object.is(r, -0)) r = 0;
    var s = Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: d == null ? 1 : d });
    return (r < 0 ? '−' : '') + s;
  }

  /* SVG 文字裡的下標 P_{T}、上標 S^{1} */
  function rich(s) {
    var out = '', shift = 0;
    String(s).split(/(_\{[^}]*\}|\^\{[^}]*\})/).forEach(function (part) {
      if (!part) return;
      var m = /^([_^])\{([^}]*)\}$/.exec(part);
      if (m) {
        var dy = m[1] === '_' ? 5 : -7;
        out += '<tspan class="p-sub" dy="' + (dy - shift) + '">' + esc(m[2]) + '</tspan>';
        shift = dy;
      } else {
        out += '<tspan' + (shift ? ' dy="' + (-shift) + '"' : '') + '>' + esc(part) + '</tspan>';
        shift = 0;
      }
    });
    return out;
  }

  /* ───────── 座標圖 ───────── */
  function plot(host, o) {
    host = el(host);
    if (!host) return null;
    var mq = window.matchMedia('(max-width: 560px)');
    var id = 'gmp' + (++uid);
    var geo = null;
    var api = { host: host, compact: false };

    function layout() {
      var c = mq.matches;
      var pad = c ? { l: 46, r: 18, t: 38, b: 46 } : { l: 62, r: 30, t: 36, b: 54 };
      var extra = c ? o.padCompact : o.pad;
      if (extra) Object.keys(extra).forEach(function (k) { pad[k] = extra[k]; });
      var W = c ? 360 : 640;
      var H = c ? (o.hCompact || 330) : (o.h || 400);
      geo = { c: c, W: W, H: H, L: pad.l, R: pad.r, T: pad.t, B: pad.b, pw: W - pad.l - pad.r, ph: H - pad.t - pad.b };
      api.compact = c;
    }

    function X(x) { return geo.L + (x - o.x[0]) / (o.x[1] - o.x[0]) * geo.pw; }
    function Y(y) { return geo.T + geo.ph - (y - o.y[0]) / (o.y[1] - o.y[0]) * geo.ph; }
    function f(n) { return Math.round(n * 10) / 10; }

    function redraw() {
      var lay = [[], [], []];
      var c = {
        compact: geo.c, W: geo.W, H: geo.H, X: X, Y: Y,
        x0: o.x[0], x1: o.x[1], y0: o.y[0], y1: o.y[1],
        area: function (pts, cls) {
          lay[0].push('<polygon class="p-area ' + (cls || '') + '" points="' +
            pts.map(function (p) { return f(X(p[0])) + ',' + f(Y(p[1])); }).join(' ') + '"/>');
        },
        line: function (x1, y1, x2, y2, cls) {
          lay[1].push('<line class="p-line ' + (cls || '') + '" x1="' + f(X(x1)) + '" y1="' + f(Y(y1)) +
            '" x2="' + f(X(x2)) + '" y2="' + f(Y(y2)) + '"/>');
        },
        path: function (pts, cls) {
          lay[1].push('<polyline class="p-line ' + (cls || '') + '" points="' +
            pts.map(function (p) { return f(X(p[0])) + ',' + f(Y(p[1])); }).join(' ') + '"/>');
        },
        fn: function (fnc, xa, xb, cls, n) {
          var pts = [], k = n || 64;
          for (var i = 0; i <= k; i++) {
            var x = xa + (xb - xa) * i / k, y = fnc(x);
            if (isFinite(y)) pts.push([x, y]);
          }
          c.path(pts, cls);
        },
        hguide: function (y, xTo, cls) {
          lay[1].push('<line class="p-guide ' + (cls || '') + '" x1="' + f(geo.L) + '" y1="' + f(Y(y)) +
            '" x2="' + f(X(xTo == null ? o.x[1] : xTo)) + '" y2="' + f(Y(y)) + '"/>');
        },
        vguide: function (x, yTo, cls) {
          lay[1].push('<line class="p-guide ' + (cls || '') + '" x1="' + f(X(x)) + '" y1="' + f(geo.T + geo.ph) +
            '" x2="' + f(X(x)) + '" y2="' + f(Y(yTo == null ? o.y[1] : yTo)) + '"/>');
        },
        dot: function (x, y, cls) {
          lay[2].push('<circle class="p-dot ' + (cls || '') + '" cx="' + f(X(x)) + '" cy="' + f(Y(y)) + '" r="' + (geo.c ? 6 : 7) + '"/>');
        },
        label: function (x, y, text, opt) {
          opt = opt || {};
          lay[2].push('<text class="p-lab ' + (opt.cls || '') + '" x="' + f(X(x) + (opt.dx || 0)) + '" y="' + f(Y(y) + (opt.dy || 0)) +
            '" text-anchor="' + (opt.anchor || 'start') + '">' + rich(text) + '</text>');
        },
        letter: function (x, y, ch, cls) {
          lay[2].push('<text class="p-letter ' + (cls || '') + '" x="' + f(X(x)) + '" y="' + f(Y(y)) + '" dy=".36em" text-anchor="middle">' + rich(ch) + '</text>');
        },
        xTick: function (x, text, opt) {
          opt = opt || {};
          lay[2].push('<text class="p-tick ' + (opt.cls || '') + '" x="' + f(X(x) + (opt.dx || 0)) + '" y="' + f(geo.T + geo.ph + 22 + (opt.dy || 0)) +
            '" text-anchor="' + (opt.anchor || 'middle') + '">' + rich(text) + '</text>');
        },
        yTick: function (y, text, opt) {
          opt = opt || {};
          lay[2].push('<text class="p-tick ' + (opt.cls || '') + '" x="' + f(geo.L - 9 + (opt.dx || 0)) + '" y="' + f(Y(y) + 5 + (opt.dy || 0)) +
            '" text-anchor="end">' + rich(text) + '</text>');
        },
        arrow: function (x1, y1, x2, y2, cls) {
          lay[2].push('<line class="p-arrow ' + (cls || '') + '" x1="' + f(X(x1)) + '" y1="' + f(Y(y1)) + '" x2="' + f(X(x2)) + '" y2="' + f(Y(y2)) +
            '" marker-end="url(#' + id + 'a)"/>');
        }
      };
      o.draw(c, api);

      var g = geo, grid = '', ticks = '';
      var yT = (g.c && o.yTicksCompact) || o.yTicks || [];
      var xT = (g.c && o.xTicksCompact) || o.xTicks || [];
      yT.forEach(function (v) {
        var val = typeof v === 'object' ? v.v : v, txt = typeof v === 'object' ? v.t : num(v, 2);
        if (o.grid !== false) grid += '<line class="p-grid" x1="' + g.L + '" x2="' + (g.W - g.R) + '" y1="' + f(Y(val)) + '" y2="' + f(Y(val)) + '"/>';
        ticks += '<text class="p-tick" x="' + (g.L - 9) + '" y="' + f(Y(val) + 5) + '" text-anchor="end">' + rich(txt) + '</text>';
      });
      xT.forEach(function (v) {
        var val = typeof v === 'object' ? v.v : v, txt = typeof v === 'object' ? v.t : num(v, 2);
        ticks += '<text class="p-tick" x="' + f(X(val)) + '" y="' + (g.T + g.ph + 22) + '" text-anchor="middle">' + rich(txt) + '</text>';
      });

      var aria = typeof o.aria === 'function' ? o.aria(api) : (o.aria || '');
      host.innerHTML =
        '<svg class="plot" viewBox="0 0 ' + g.W + ' ' + g.H + '" role="img" aria-label="' + esc(aria) + '">' +
          '<defs>' +
            '<clipPath id="' + id + 'c"><rect x="' + g.L + '" y="' + (g.T - 2) + '" width="' + (g.pw + 2) + '" height="' + (g.ph + 2) + '"/></clipPath>' +
            '<marker id="' + id + 'a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="p-arrowhead" d="M0 0 10 5 0 10z"/></marker>' +
          '</defs>' +
          grid +
          '<g clip-path="url(#' + id + 'c)">' + lay[0].join('') + lay[1].join('') + '</g>' +
          '<path class="p-axis" d="M' + g.L + ' ' + (g.T - 8) + 'V' + (g.T + g.ph) + 'H' + (g.W - g.R + 6) + '"/>' +
          ticks +
          (o.yLabel ? '<text class="p-axlab" x="' + (g.c ? 4 : g.L - 50) + '" y="' + (g.T - 16) + '">' + rich(o.yLabel) + '</text>' : '') +
          (o.xLabel ? '<text class="p-axlab" x="' + (g.W - g.R + 6) + '" y="' + (g.H - 7) + '" text-anchor="end">' + rich(o.xLabel) + '</text>' : '') +
          lay[2].join('') +
        '</svg>';
    }

    if (o.onDrag) {
      host.classList.add('plot-drag');
      var dragging = false;
      var fromPointer = function (e) {
        var svg = $('svg', host);
        if (!svg) return;
        var box = svg.getBoundingClientRect();
        var vx = (e.clientX - box.left) / box.width * geo.W;
        var vy = (e.clientY - box.top) / box.height * geo.H;
        o.onDrag(
          o.x[0] + (vx - geo.L) / geo.pw * (o.x[1] - o.x[0]),
          o.y[0] + (geo.T + geo.ph - vy) / geo.ph * (o.y[1] - o.y[0]),
          api
        );
      };
      host.addEventListener('pointerdown', function (e) {
        dragging = true;
        try { host.setPointerCapture(e.pointerId); } catch (err) {}
        fromPointer(e);
      });
      host.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
        host.addEventListener(t, function () { dragging = false; });
      });
    }

    function rebuild() { layout(); redraw(); }
    if (mq.addEventListener) mq.addEventListener('change', rebuild);
    else if (mq.addListener) mq.addListener(rebuild);
    api.redraw = redraw;
    rebuild();
    return api;
  }

  /* ───────── 供需圖＋貿易政策 ─────────
     需求 P = a − b·Q，供給 P = c + d·Q，pw 是自由貿易下的世界價格。
     policy: 'tariff' 進口關稅｜'quota' 進口配額｜'ver' 自願出口設限｜'subsidy' 出口補貼｜'none'
     t      每單位關稅或補貼（配額和 VER 用「等效的價差」表示）
     large  是不是大國；pass 是大國時國內價格吸收的比例（0 到 1） */
  function market(host, o) {
    var s = {
      a: o.demand.a, b: o.demand.b, c: o.supply.c, d: o.supply.d,
      pw: o.pw, t: o.t || 0, policy: o.policy || 'tariff',
      large: !!o.large, pass: o.pass == null ? 0.5 : o.pass,
      hi: o.hi || null, show: o.show || null,
      letters: o.letters !== false, numbers: !!o.numbers
    };
    var xr = o.x || [0, s.a / s.b * 1.05], yr = o.y || [0, s.a * 1.05];

    function qd(p) { return Math.max(0, (s.a - p) / s.b); }
    function qs(p) { return Math.max(0, (p - s.c) / s.d); }

    function calc() {
      var sub = s.policy === 'subsidy';
      var t = s.policy === 'none' ? 0 : s.t;
      var pass = s.large && s.policy !== 'ver' ? s.pass : 1;
      var p0 = s.pw;
      var pAut = (s.a * s.d + s.b * s.c) / (s.b + s.d);      /* 完全不貿易時的國內價格 */
      var cap = !sub && p0 < pAut ? (pAut - p0) / pass : Infinity;
      var over = t >= cap - 1e-9;                             /* 關稅高到沒有人進口（禁止性關稅） */
      if (t > cap) t = cap;
      var p1 = p0 + pass * t, pf = p1 - t;
      var r = { policy: s.policy, large: s.large, t: t, tAsked: s.policy === 'none' ? 0 : s.t, prohibitive: over, pAut: pAut,
        p0: p0, p1: p1, pf: pf, qs0: qs(p0), qd0: qd(p0), qs1: qs(p1), qd1: qd(p1) };
      var dp = p1 - p0, ar = {};
      if (!sub) {
        r.m0 = r.qd0 - r.qs0; r.m1 = r.qd1 - r.qs1;
        ar.a = dp * (r.qs0 + r.qs1) / 2;
        ar.b = dp * (r.qs1 - r.qs0) / 2;
        ar.c = dp * r.m1;
        ar.d = dp * (r.qd0 - r.qd1) / 2;
        ar.e = s.large && s.policy !== 'ver' ? (p0 - pf) * r.m1 : 0;
        r.dCS = -(ar.a + ar.b + ar.c + ar.d);
        r.dPS = ar.a;
        if (s.policy === 'tariff') { r.gov = ar.c + ar.e; r.rent = 0; r.dW = ar.e - ar.b - ar.d; }
        else if (s.policy === 'quota') { r.gov = 0; r.rent = ar.c + ar.e; r.dW = ar.e - ar.b - ar.d; }
        else if (s.policy === 'ver') { r.gov = 0; r.rent = 0; r.rentAbroad = ar.c; r.dW = -(ar.b + ar.c + ar.d); }
        else { r.gov = 0; r.rent = 0; r.dW = 0; }
      } else {
        r.x0 = r.qs0 - r.qd0; r.x1 = r.qs1 - r.qd1;
        ar.a = dp * r.qd1;
        ar.b = dp * (r.qd0 - r.qd1) / 2;
        ar.c = dp * (r.x0 + r.x1) / 2;
        ar.d = dp * (r.qs1 - r.qs0) / 2;
        ar.e = s.large ? (p0 - pf) * r.x1 : 0;      /* 課本的 e + f + g */
        r.dCS = -(ar.a + ar.b);
        r.dPS = ar.a + ar.b + ar.c;
        r.gov = -(ar.b + ar.c + ar.d + ar.e);
        r.rent = 0;
        r.dW = -(ar.b + ar.d + ar.e);
      }
      r.areas = ar;
      return r;
    }

    var CLS = {
      tariff: { a: 'p-f-box', b: 'p-f-stop', c: 'p-f-buoy', d: 'p-f-stop', e: 'p-f-go' },
      quota: { a: 'p-f-box', b: 'p-f-stop', c: 'p-f-buoy', d: 'p-f-stop', e: 'p-f-go' },
      ver: { a: 'p-f-box', b: 'p-f-stop', c: 'p-f-stop2', d: 'p-f-stop' },
      subsidy: { a: 'p-f-box', b: 'p-f-stop', c: 'p-f-buoy', d: 'p-f-stop', e: 'p-f-stop2' },
      none: {}
    };

    var pl = plot(host, {
      x: xr, y: yr, h: o.h, hCompact: o.hCompact, pad: o.pad, padCompact: o.padCompact,
      xLabel: o.xLabel || '數量 Q', yLabel: o.yLabel || '價格 P',
      aria: o.aria || '供給與需求曲線，以及貿易政策造成的價格和面積變化',
      onDrag: o.onDrag,
      draw: function (c) {
        var r = calc(), ar = r.areas, sub = s.policy === 'subsidy';
        var cls = {}, base = CLS[s.policy] || {};
        Object.keys(base).forEach(function (k) { cls[k] = (o.areaCls && o.areaCls[k]) || base[k]; });
        var shown = function (k) { return (!s.show || s.show.indexOf(k) >= 0) && ar[k] > 1e-9; };
        var dim = function (k) { return s.hi && s.hi.indexOf(k) < 0 ? ' is-dim' : ''; };
        var polys = {};

        if (r.t > 0 && !sub) {
          polys.a = [[xr[0], r.p0], [xr[0], r.p1], [r.qs1, r.p1], [r.qs0, r.p0]];
          polys.b = [[r.qs0, r.p0], [r.qs1, r.p1], [r.qs1, r.p0]];
          polys.c = [[r.qs1, r.p0], [r.qs1, r.p1], [r.qd1, r.p1], [r.qd1, r.p0]];
          polys.d = [[r.qd1, r.p0], [r.qd1, r.p1], [r.qd0, r.p0]];
          polys.e = [[r.qs1, r.pf], [r.qs1, r.p0], [r.qd1, r.p0], [r.qd1, r.pf]];
        } else if (r.t > 0) {
          polys.a = [[xr[0], r.p0], [xr[0], r.p1], [r.qd1, r.p1], [r.qd1, r.p0]];
          polys.b = [[r.qd1, r.p0], [r.qd1, r.p1], [r.qd0, r.p0]];
          polys.c = [[r.qd1, r.p1], [r.qs1, r.p1], [r.qs0, r.p0], [r.qd0, r.p0]];
          polys.d = [[r.qs0, r.p0], [r.qs1, r.p1], [r.qs1, r.p0]];
          polys.e = [[r.qd1, r.pf], [r.qd1, r.p0], [r.qs1, r.p0], [r.qs1, r.pf]];
        }
        Object.keys(polys).forEach(function (k) {
          if (cls[k] && shown(k)) c.area(polys[k], cls[k] + dim(k));
        });

        /* 曲線 */
        var topD = Math.min(yr[1], s.a);                 /* 縱軸上限高過需求線截距時，線只畫到截距 */
        c.line(qd(topD), topD, qd(yr[0]), yr[0], 'p-d');
        c.line(qs(Math.max(yr[0], s.c)), Math.max(yr[0], s.c), qs(yr[1]), yr[1], 'p-s');
        var topS = Math.min(yr[1], s.c + s.d * xr[1]);
        c.label(qs(topS), topS, o.sName || 'S', { dx: c.compact ? -24 : 10, dy: c.compact ? 4 : 16, cls: 'p-curve-s' });
        var botD = Math.max(yr[0], s.a - s.b * xr[1]);
        c.label(qd(botD), botD, o.dName || 'D', { dx: c.compact ? -2 : 8, dy: c.compact ? -14 : -8, cls: 'p-curve-d' });

        /* 價格線 */
        var right0 = sub ? r.qs0 : r.qd0, right1 = sub ? r.qs1 : r.qd1;
        c.hguide(r.p0, right0, 'p-g-world');
        if (r.t > 0) {
          c.hguide(r.p1, right1, 'p-g-home');
          if (Math.abs(r.pf - r.p0) > 1e-9) c.hguide(r.pf, right1, 'p-g-for');
          [r.qs0, r.qd0, r.qs1, r.qd1].forEach(function (q, i) { c.vguide(q, i < 2 ? r.p0 : r.p1); });
        } else {
          c.vguide(r.qs0, r.p0); c.vguide(r.qd0, r.p0);
        }

        /* 價格標籤 */
        var L = o.labels || {};
        var gapY = Math.abs(c.Y(r.p1) - c.Y(r.p0));
        var nm = function (v) { return num(v, 2); };
        var lab0 = L.p0 || (s.numbers ? nm(r.p0) : 'P_{W}');
        var lab1 = L.p1 || (s.numbers ? nm(r.p1) : (sub ? 'P_{S}' : 'P_{T}'));
        var labf = L.pf || (s.numbers ? nm(r.pf) : (sub ? 'P_{S}*' : 'P_{T}*'));
        if (r.t > 0 && gapY >= 15) {
          c.yTick(r.p0, lab0); c.yTick(r.p1, lab1, { cls: 'p-tick--hot' });
        } else if (r.t > 0) {
          c.yTick(r.p1, lab1, { cls: 'p-tick--hot' });
        } else {
          c.yTick(r.p0, lab0);
        }
        if (r.t > 0 && Math.abs(c.Y(r.pf) - c.Y(r.p0)) >= 15) c.yTick(r.pf, labf);

        /* 數量標籤（太擠就只留政策之後的） */
        var qn = sub
          ? [[r.qd1, 'D^{2}', 1], [r.qd0, 'D^{1}', 0], [r.qs0, 'S^{1}', 0], [r.qs1, 'S^{2}', 1]]
          : [[r.qs0, 'S^{1}', 0], [r.qs1, 'S^{2}', 1], [r.qd1, 'D^{2}', 1], [r.qd0, 'D^{1}', 0]];
        if (r.t <= 0) qn = qn.filter(function (q) { return !q[2]; });
        var minGap = s.numbers ? 24 : 30;
        var keep = [];
        qn.slice().sort(function (p, q) { return q[2] - p[2]; }).forEach(function (q) {
          var ok = keep.every(function (k) { return Math.abs(c.X(k[0]) - c.X(q[0])) >= minGap; });
          if (ok) keep.push(q);
        });
        keep.forEach(function (q) { c.xTick(q[0], s.numbers ? nm(q[0]) : q[1]); });

        /* 面積代號 */
        if (s.letters && r.t > 0) {
          var cen = function (pts) {
            var x = 0, y = 0;
            pts.forEach(function (p) { x += p[0]; y += p[1]; });
            return [x / pts.length, y / pts.length];
          };
          var big = function (pts) {
            var xs = pts.map(function (p) { return c.X(p[0]); }), ys = pts.map(function (p) { return c.Y(p[1]); });
            var need = pts.length === 3 ? 36 : 20;      /* 三角形的字容易壓到斜邊，要大一點才標 */
            return Math.max.apply(null, xs) - Math.min.apply(null, xs) >= need && Math.max.apply(null, ys) - Math.min.apply(null, ys) >= (pts.length === 3 ? 30 : 18);
          };
          Object.keys(polys).forEach(function (k) {
            if (!cls[k] || !shown(k) || !big(polys[k])) return;
            var m = cen(polys[k]);
            var name = (o.letterNames && o.letterNames[k]) || (sub && k === 'e' ? 'e+f+g' : k);
            c.letter(m[0], m[1], name, dim(k));
          });
        }
        if (o.after) o.after(c, r);
      }
    });

    return {
      plot: pl,
      state: s,
      calc: calc,
      set: function (patch) {
        Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
        pl.redraw();
        return calc();
      }
    };
  }

  /* ───────── 橫條比較 ───────── */
  function bars(host, o) {
    host = el(host);
    if (!host) return null;
    o = o || {};
    host.classList.add('bars');
    var rowsEl = [];

    function text(r) {
      if (r.text != null) return r.text;
      var sign = o.signed ? (r.value > 0 ? '+' : '') : '';
      return sign + num(r.value, o.digits == null ? 1 : o.digits) + (o.unit ? '<small>' + o.unit + '</small>' : '');
    }

    function set(rows, max) {
      var m = max || o.max || Math.max.apply(null, rows.map(function (r) { return Math.abs(r.value); })) || 1;
      if (rowsEl.length !== rows.length) {
        host.innerHTML = rows.map(function () {
          return '<div class="bars__row"><span class="bars__lab"></span>' +
            '<span class="bars__track' + (o.signed ? ' bars__track--signed' : '') + '"><i></i></span><b class="bars__val"></b></div>';
        }).join('');
        rowsEl = $$('.bars__row', host);
      }
      rows.forEach(function (r, i) {
        var e = rowsEl[i];
        var w = Math.min(100, Math.abs(r.value) / m * 100);
        var tone = r.cls || (o.signed ? (r.value < 0 ? 'is-neg' : (r.value > 0 ? 'is-pos' : 'is-zero')) : '');
        e.className = 'bars__row ' + tone + (r.total ? ' bars__row--total' : '');
        $('.bars__lab', e).innerHTML = r.label + (r.note ? '<small>' + r.note + '</small>' : '');
        $('i', e).style.setProperty('--w', w.toFixed(1) + '%');
        $('.bars__val', e).innerHTML = text(r);
      });
    }
    return { set: set };
  }

  /* ───────── 一步一步看 ───────── */
  function steps(host, o) {
    host = el(host);
    if (!host) return null;
    o = o || {};
    var items = $$('.steps__list > li', host);
    var prev = $('[data-dir="-1"]', host), next = $('[data-dir="1"]', host), count = $('.steps__count', host);
    var nextLabel = next ? next.textContent : '';
    var i = 0;

    function show(n) {
      i = Math.max(0, Math.min(items.length - 1, n));
      items.forEach(function (li, k) {
        li.classList.toggle('is-on', k === i);
        li.classList.toggle('is-past', k < i);
      });
      if (prev) prev.disabled = i === 0;
      if (next) next.textContent = i === items.length - 1 ? '從頭再看' : nextLabel;
      if (count) count.textContent = (i + 1) + ' / ' + items.length;
      host.dataset.step = String(i + 1);
      if (o.onStep) o.onStep(i, items.length);
    }
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
    if (next) next.addEventListener('click', function () { show(i === items.length - 1 ? 0 : i + 1); });
    show(0);
    return { show: show, index: function () { return i; } };
  }

  /* ───────── 分類小遊戲 ───────── */
  function sorter(host, o) {
    host = el(host);
    if (!host) return null;
    host.classList.add('sorter');
    var binLabel = {};
    o.bins.forEach(function (b) { binLabel[b.id] = b.label; });

    function render() {
      var done = 0, right = 0;
      host.innerHTML =
        '<ul class="sorter__list">' + o.items.map(function (it, i) {
          return '<li class="sorter__item" data-i="' + i + '">' +
            '<p class="sorter__text"' + (it.lang ? ' lang="' + it.lang + '"' : '') + '>' + it.text + '</p>' +
            '<div class="sorter__bins" role="group" aria-label="選一個分類">' + o.bins.map(function (b) {
              return '<button type="button" data-bin="' + b.id + '">' + b.label + '</button>';
            }).join('') + '</div>' +
            '<p class="sorter__why" hidden></p></li>';
        }).join('') + '</ul>' +
        '<div class="sorter__foot"><span class="sorter__score" aria-live="polite">還沒開始，一共 ' + o.items.length + ' 個</span>' +
        '<button type="button" class="sorter__reset" hidden>全部重來</button></div>';

      var score = $('.sorter__score', host), reset = $('.sorter__reset', host);
      $$('.sorter__item', host).forEach(function (li) {
        var it = o.items[+li.dataset.i];
        $$('button', li).forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (li.classList.contains('is-done')) return;
            var ok = btn.dataset.bin === it.bin;
            li.classList.add('is-done', ok ? 'is-ok' : 'is-bad');
            $$('button', li).forEach(function (b) {
              b.disabled = true;
              if (b.dataset.bin === it.bin) b.classList.add('is-right');
              if (b === btn && !ok) b.classList.add('is-wrong');
            });
            var why = $('.sorter__why', li);
            why.innerHTML = (ok ? '<b>對。</b>' : '<b>應該是「' + binLabel[it.bin] + '」。</b>') + it.why;
            why.hidden = false;
            done += 1; if (ok) right += 1;
            score.textContent = done < o.items.length
              ? '分了 ' + done + ' / ' + o.items.length + ' 個，答對 ' + right + ' 個'
              : '全部分完，答對 ' + right + ' / ' + o.items.length + ' 個';
            reset.hidden = false;
          });
        });
      });
      reset.addEventListener('click', render);
    }
    render();
    return { reset: render };
  }

  /* ───────── 報酬矩陣 ─────────
     cells[i][j] = [列玩家的報酬, 欄玩家的報酬] */
  function payoff(host, o) {
    host = el(host);
    if (!host) return null;
    host.classList.add('payoff');
    var cur = o.cells;

    function analyse(cells) {
      var nR = cells.length, nC = cells[0].length, i, j;
      var brR = [], brC = [], nash = [];
      for (i = 0; i < nR; i++) { brR.push([]); brC.push([]); for (j = 0; j < nC; j++) { brR[i].push(false); brC[i].push(false); } }
      for (j = 0; j < nC; j++) {
        var best = -Infinity;
        for (i = 0; i < nR; i++) best = Math.max(best, cells[i][j][0]);
        for (i = 0; i < nR; i++) brR[i][j] = cells[i][j][0] === best;
      }
      for (i = 0; i < nR; i++) {
        var bestC = -Infinity;
        for (j = 0; j < nC; j++) bestC = Math.max(bestC, cells[i][j][1]);
        for (j = 0; j < nC; j++) brC[i][j] = cells[i][j][1] === bestC;
      }
      for (i = 0; i < nR; i++) for (j = 0; j < nC; j++) if (brR[i][j] && brC[i][j]) nash.push([i, j]);
      return { brR: brR, brC: brC, nash: nash };
    }

    function render(cells) {
      cur = cells;
      var an = analyse(cells);
      var isNash = function (i, j) { return an.nash.some(function (n) { return n[0] === i && n[1] === j; }); };
      var fmtV = o.fmt || function (v) { return num(v, 1); };
      var head = '<tr><td class="payoff__corner"></td>' + o.cols.map(function (cn) {
        return '<th scope="col"><small>' + o.colName + '</small>' + cn + '</th>';
      }).join('') + '</tr>';
      var body = o.rows.map(function (rn, i) {
        return '<tr><th scope="row"><small>' + o.rowName + '</small>' + rn + '</th>' + o.cols.map(function (cn, j) {
          var cell = cells[i][j];
          return '<td class="' + (isNash(i, j) ? 'is-nash' : '') + '">' +
            '<span class="payoff__r' + (an.brR[i][j] && o.marks !== false ? ' is-best' : '') + '"><small>' + o.rowName + '</small><b>' + fmtV(cell[0]) + '</b></span>' +
            '<span class="payoff__c' + (an.brC[i][j] && o.marks !== false ? ' is-best' : '') + '"><small>' + o.colName + '</small><b>' + fmtV(cell[1]) + '</b></span>' +
            (isNash(i, j) ? '<em>' + (o.nashLabel || '均衡') + '</em>' : '') +
          '</td>';
        }).join('') + '</tr>';
      }).join('');
      host.innerHTML = '<table><thead>' + head + '</thead><tbody>' + body + '</tbody></table>';
      return an;
    }
    var first = render(cur);
    return { set: render, nash: function () { return analyse(cur).nash; }, first: first };
  }

  /* ───────── 題目變形器 ─────────
     句子裡用 <b data-out="slot">，選項用 <div class="seg" data-slot="slot"><button data-v="…"> */
  function morph(host, o) {
    host = el(host);
    if (!host) return null;
    var state = {};
    var v = $('.verdict', host);
    var title = v ? $('h5', v) : null, text = v ? $('p', v) : null;

    function render() {
      Object.keys(state).forEach(function (k) {
        $$('[data-out="' + k + '"]', host).forEach(function (b) { b.textContent = state[k]; });
      });
      var r = o.verdict(state) || {};
      if (v) {
        v.classList.toggle('is-true', !!r.ok);
        title.textContent = r.title || (r.ok ? '這句話是對的' : '這句話是錯的');
        text.innerHTML = r.text || '';
      }
    }
    $$('.seg[data-slot]', host).forEach(function (g) {
      var on = $('button[aria-pressed="true"]', g) || $('button', g);
      state[g.dataset.slot] = on.dataset.v;
      GM.segment(g, function (b) { state[g.dataset.slot] = b.dataset.v; render(); });
    });
    render();
    return { state: state, render: render };
  }

  /* ───────── 滑桿 ───────── */
  function range(input, onInput) {
    input = el(input);
    if (!input) return null;
    var fire = function () { GM.paintRange(input); onInput(+input.value, input); };
    input.addEventListener('input', fire);
    fire();
    return {
      set: function (v) { input.value = v; fire(); },
      value: function () { return +input.value; }
    };
  }

  /* ───────── 先猜猜看（自動啟用） ─────────
     <div class="quick" data-right="b"> … <button data-k="a"> … <p class="quick__why" hidden> */
  function quick(box) {
    var btns = $$('.quick__opts button', box);
    var why = $('.quick__why', box);
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (box.classList.contains('is-done')) return;
        var ok = btn.dataset.k === box.dataset.right;
        box.classList.add('is-done', ok ? 'is-ok' : 'is-bad');
        btns.forEach(function (b) {
          b.disabled = true;
          if (b.dataset.k === box.dataset.right) b.classList.add('is-right');
          if (b === btn && !ok) b.classList.add('is-wrong');
        });
        if (why) {
          if (!why.dataset.done) {
            why.insertAdjacentHTML('afterbegin', '<b>' + (ok ? '答對了。' : '不是這個。') + '</b>');
            why.dataset.done = '1';
          }
          why.hidden = false;
        }
      });
    });
  }

  /* ───────── 分頁切換（自動啟用） ─────────
     <div data-tabs><div class="seg"><button data-tab="x"> … <div data-pane="x"> */
  function tabs(box, onPick) {
    var panes = $$('[data-pane]', box).filter(function (p) { return p.closest('[data-tabs]') === box; });
    var seg = $('.seg', box);
    function show(id) {
      panes.forEach(function (p) { p.hidden = p.dataset.pane !== id; });
      box.dataset.tab = id;
      if (onPick) onPick(id);
    }
    if (!seg) return null;
    GM.segment(seg, function (b) { show(b.dataset.tab); });
    var on = $('button[aria-pressed="true"]', seg) || $('button', seg);
    show(on.dataset.tab);
    return { show: show };
  }

  $$('.quick').forEach(quick);
  $$('[data-tabs]:not([data-manual])').forEach(function (b) { tabs(b); });

  GM.plot = plot;
  GM.market = market;
  GM.bars = bars;
  GM.steps = steps;
  GM.sorter = sorter;
  GM.payoff = payoff;
  GM.morph = morph;
  GM.range = range;
  GM.tabs = tabs;
  GM.num = num;
})();
