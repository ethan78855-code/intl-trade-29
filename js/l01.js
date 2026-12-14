/* 第 1 關：規模經濟（Ch7 圈題第 1 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var fmt1 = function (n) { var r = Math.round(n * 10) / 10; return (r % 1 === 0 ? String(r) : r.toFixed(1)); };

  /* ───── 圖 1：麵包店的成本曲線 ───── */
  (function fig1() {
    var host = $('#f1-chart');
    var slider = $('#f1-q');
    if (!host || !slider) return;

    var F = 2400, C = 20, QMAX = 600, YMAX = 90;
    var ac = function (q) { return F / q + C; };
    var qo = $('#f1-qo'), tc = $('#f1-tc'), fx = $('#f1-fx'), acEl = $('#f1-ac');
    var g = null; /* 目前這張圖的尺寸和會動的元素 */

    /* 窄螢幕換一張比例比較高、刻度比較少的圖，字才不會縮到看不見 */
    function build(compact) {
      var W = compact ? 360 : 640, H = compact ? 300 : 340;
      var L = compact ? 40 : 62, R = compact ? 14 : 22, T = compact ? 34 : 24, B = compact ? 48 : 54;
      var pw = W - L - R, ph = H - T - B;
      var X = function (q) { return L + q / QMAX * pw; };
      var Y = function (v) { return T + ph - v / YMAX * ph; };

      var d = '';
      for (var q = 35; q <= 600; q += 5) d += (d ? ' L' : 'M') + X(q).toFixed(1) + ' ' + Y(ac(q)).toFixed(1);

      var grid = '', ticks = '';
      [20, 40, 60, 80].forEach(function (v) {
        grid += '<line class="c-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/>';
        ticks += '<text class="c-tick" x="' + (L - 10) + '" y="' + (Y(v) + 5) + '" text-anchor="end">' + v + '</text>';
      });
      (compact ? [200, 400, 600] : [100, 200, 300, 400, 500, 600]).forEach(function (v) {
        ticks += '<text class="c-tick" x="' + X(v) + '" y="' + (H - B + 22) + '" text-anchor="' + (compact && v === 600 ? 'end' : 'middle') + '">' + v + '</text>';
      });

      host.innerHTML =
        '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="每個麵包的成本隨產量下降的曲線">' +
          grid +
          '<line class="c-floor" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(C) + '" y2="' + Y(C) + '"/>' +
          '<rect class="c-var" rx="2"/>' +
          '<rect class="c-fix" rx="2"/>' +
          '<path class="c-curve" d="' + d + '"/>' +
          '<path class="c-axis" d="M' + L + ' ' + (T - 8) + 'V' + (H - B) + 'H' + (W - R + (compact ? 0 : 6)) + '"/>' +
          ticks +
          '<text class="c-lab" x="' + (compact ? 2 : L - 46) + '" y="' + (T - 14) + '">每個的成本（元）</text>' +
          '<text class="c-lab" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">一天的產量（個）</text>' +
          '<circle class="c-dot" r="' + (compact ? 8 : 9) + '"/>' +
          '<g class="c-bubg"><rect class="c-bub" rx="6" width="104" height="38"/><text class="c-bubt" x="52" y="26" text-anchor="middle"></text></g>' +
        '</svg>';

      var svg = $('svg', host);
      g = {
        W: W, L: L, R: R, T: T, pw: pw, X: X, Y: Y, svg: svg, bw: compact ? 20 : 26,
        tR: (compact ? 2 : L - 46) + 122,
        rVar: $('.c-var', svg), rFix: $('.c-fix', svg), dot: $('.c-dot', svg),
        bub: $('.c-bubg', svg), bubT: $('.c-bubt', svg)
      };
    }

    function update() {
      var q = +slider.value;
      var a = ac(q);
      var x = g.X(q), Y = g.Y, bw = g.bw;
      g.rVar.setAttribute('x', x - bw / 2); g.rVar.setAttribute('width', bw);
      g.rVar.setAttribute('y', Y(C)); g.rVar.setAttribute('height', Y(0) - Y(C));
      g.rFix.setAttribute('x', x - bw / 2); g.rFix.setAttribute('width', bw);
      g.rFix.setAttribute('y', Y(a)); g.rFix.setAttribute('height', Math.max(0, Y(C) - Y(a)));
      g.dot.setAttribute('cx', x); g.dot.setAttribute('cy', Y(a));
      var bx = x + 18;
      if (bx + 104 > g.W - g.R) bx = x - 104 - 18;
      var by = Math.max(g.T - 30, Y(a) - 54);
      /* 提示框靠左上角時往下移，不要蓋到縱軸的標題 */
      if (bx < g.tR && by < g.T - 2) by = g.T - 2;
      g.bub.setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')');
      g.bubT.innerHTML = '<tspan class="c-bubs">每個</tspan><tspan dx="5">' + fmt1(a) + '</tspan><tspan class="c-bubs" dx="3">元</tspan>';
      qo.innerHTML = q + '<small>個</small>';
      tc.innerHTML = fmt(F + C * q) + '<small>元</small>';
      fx.innerHTML = fmt1(F / q) + '<small>元</small>';
      acEl.innerHTML = fmt1(a) + '<small>元</small>';
    }

    slider.addEventListener('input', update);

    /* 直接在圖上拖曳（事件掛在外層，重畫之後不用重掛） */
    var dragging = false;
    function setFromPointer(e) {
      var box = g.svg.getBoundingClientRect();
      var vx = (e.clientX - box.left) / box.width * g.W;
      var q = Math.round(((vx - g.L) / g.pw * QMAX) / 20) * 20;
      q = Math.min(600, Math.max(40, q));
      if (+slider.value !== q) {
        slider.value = q;
        GM.paintRange(slider);
        update();
      }
    }
    host.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { host.setPointerCapture(e.pointerId); } catch (err) {}
      setFromPointer(e);
    });
    host.addEventListener('pointermove', function (e) { if (dragging) setFromPointer(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      host.addEventListener(t, function () { dragging = false; });
    });

    var mq = window.matchMedia('(max-width: 560px)');
    function rebuild() { build(mq.matches); update(); }
    if (mq.addEventListener) mq.addEventListener('change', rebuild);
    else if (mq.addListener) mq.addListener(rebuild);
    rebuild();
  })();

  /* ───── 圖 2：Table 7-1 ───── */
  (function fig2() {
    var box = $('#f2');
    if (!box) return;
    var rows = $$('tbody tr', box);
    GM.segment($('.seg', box), function (b) {
      var x2 = b.dataset.x === '2';
      box.classList.toggle('is-x2', x2);
      rows.forEach(function (r) {
        var l = r.dataset.l;
        r.classList.toggle('on', l === '15' || (x2 && l === '30'));
      });
    });
  })();

  /* ───── 圖 3：誰變大 ───── */
  (function fig3() {
    var hi = $('#f3-int'), he = $('#f3-ext');
    if (!hi || !he) return;

    function factory(cls, x, y, s) {
      return '<g class="fac ' + cls + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<rect x="27" y="-44" width="6" height="18"/>' +
        '<path d="M0 0V-22L12-30V-22L24-30V-22L36-30V0Z"/>' +
        '<rect class="fac__door" x="14" y="-11" width="8" height="11"/></g>';
    }

    /* internal */
    var G = 168;
    hi.innerHTML =
      '<svg viewBox="0 0 320 196" role="img" aria-label="四家工廠，藍色那一家可以變大">' +
        '<g id="f3-big">' + factory('fac--me', 22, G, 1) + '</g>' +
        factory('', 178, G, 1) + factory('', 224, G, 1) + factory('', 270, G, 1) +
        '<line class="who__ground" x1="8" x2="312" y1="' + G + '" y2="' + G + '"/>' +
        '<text class="who__cap" x="22" y="188">這一家</text>' +
        '<text class="who__cap" x="242" y="188" text-anchor="middle">其他家</text>' +
      '</svg>';

    var big = $('#f3-big .fac', hi);
    var sSize = $('#f3-size'), oSize = $('#f3-size-o'), meEl = $('#f3-int-me');
    function updInt() {
      var s = +sSize.value;
      var scale = 1 + (s - 1) * 0.55;
      big.setAttribute('transform', 'translate(22 ' + G + ') scale(' + scale.toFixed(2) + ')');
      oSize.textContent = '×' + s;
      meEl.innerHTML = fmt1(24 + 36 / s) + '<small>元</small>';
    }
    sSize.addEventListener('input', updInt);
    updInt();

    /* external */
    var order = [[1, 1], [2, 1], [1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2], [0, 0], [3, 0], [0, 2], [3, 2]];
    var facs = order.map(function (p, i) {
      var x = 42 + p[0] * 64, y = 62 + p[1] * 50;
      return factory((i === 0 ? 'fac--me' : 'fac--peer') + ' fac--off', x, y, 1);
    }).join('');
    he.innerHTML =
      '<svg viewBox="0 0 320 196" role="img" aria-label="同一個地區裡的同行工廠，數量可以增加">' +
        '<rect class="who__zone" x="22" y="6" width="276" height="166" rx="10"/>' +
        facs +
        '<text class="who__cap" x="160" y="190" text-anchor="middle">同一個地區</text>' +
      '</svg>';

    var list = $$('.fac', he);
    var sN = $('#f3-n'), oN = $('#f3-n-o'), allEl = $('#f3-ext-all');
    function updExt() {
      var n = +sN.value;
      list.forEach(function (f, i) { f.classList.toggle('fac--off', i >= n); });
      oN.textContent = n + ' 家';
      allEl.innerHTML = fmt1(24 + 108 / n) + '<small>元</small>';
    }
    sN.addEventListener('input', updExt);
    updExt();
  })();

  /* ───── 圖 4：三種規模報酬 ───── */
  (function fig4() {
    var fig = $('#fig4'), box = $('#f4');
    if (!fig || !box) return;
    var bars = $$('.rts__bar', box);
    GM.segment($('.seg', fig), function (b) {
      var x2 = b.dataset.x === '2';
      box.classList.toggle('is-x2', x2);
      bars.forEach(function (bar) {
        var v = x2 ? bar.dataset.b : bar.dataset.a;
        bar.style.setProperty('--v', v);
        $('b', bar).textContent = v;
      });
    });
  })();

  /* ───── 圖 5：集中生產 ───── */
  (function fig5() {
    var fig = $('#fig5'), box = $('#f5');
    if (!fig || !box) return;
    var gUS = $('#f5-us'), gUK = $('#f5-uk');
    var cells = '';
    for (var i = 0; i < 25; i++) cells += '<i></i>';
    gUS.innerHTML = cells; gUK.innerHTML = cells;
    var cUS = $$('i', gUS), cUK = $$('i', gUK);

    function paint(list, n) { list.forEach(function (c, i) { c.classList.toggle('on', i < n); }); }
    function set(mode) {
      var one = mode === 'one';
      box.classList.toggle('is-one', one);
      paint(cUS, one ? 25 : 10);
      paint(cUK, one ? 0 : 10);
      $('#f5-us-h').textContent = one ? 30 : 15;
      $('#f5-uk-h').textContent = one ? 0 : 15;
      $('#f5-us-o').textContent = one ? 25 : 10;
      $('#f5-uk-o').textContent = one ? 0 : 10;
      $('#f5-w').textContent = one ? 25 : 20;
    }
    GM.segment($('.seg', fig), function (b) { set(b.dataset.m); });
    set('two');
  })();

  /* ───── 圖 6：題目變形器 ───── */
  (function fig6() {
    var fig = $('#fig6');
    if (!fig) return;
    var state = { who: 'Internal', dir: 'falls', size: 'average firm' };
    var verdict = $('#m-verdict'), title = $('#m-title'), text = $('#m-text');

    function judge() {
      var w = state.who, d = state.dir, s = state.size;
      var firm = s === 'average firm';
      if (d === 'falls') {
        if (w === 'Internal' && firm) return [true, '這句話是對的', '廠商自己變大，每單位成本下降，正是內部規模經濟的定義。這就是圈題的正確答案。'];
        if (w === 'External' && !firm) return [true, '這句話是對的', '產業變大，每單位成本下降，是外部規模經濟的定義。老師把主角換成 external 的時候，答案就長這樣。'];
        if (w === 'Internal' && !firm) return [false, '這句話是錯的', '成本隨「產業」變大而下降，講的是 external，不是 internal。這是圈題裡最容易選錯的選項。'];
        return [false, '這句話是錯的', '成本隨「廠商自己」變大而下降，講的是 internal，不是 external。'];
      }
      if (d === 'rises') {
        return [false, '這句話是錯的', '變大以後成本反而上升，叫規模不經濟（diseconomies of scale），也就是規模報酬遞減。不管主角是誰，都不是規模經濟。'];
      }
      return [false, '這句話是錯的', '成本不隨規模改變，是固定規模報酬（constant returns to scale）。期中前的模型都這樣假設，沒有規模經濟。'];
    }

    function render() {
      $('#m-who').textContent = state.who;
      $('#m-dir').textContent = state.dir;
      $('#m-size').textContent = state.size;
      var r = judge();
      verdict.classList.toggle('is-true', r[0]);
      title.textContent = r[1];
      text.textContent = r[2];
    }

    $$('.seg[data-slot]', fig).forEach(function (g) {
      GM.segment(g, function (b) { state[g.dataset.slot] = b.dataset.v; render(); });
    });
    render();
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '01',
    code: 'CH07 Q01',
    questions: [
      {
        id: 'ch7-ex01', kind: 'circled', source: '老師圈題 Ch7 第 1 題',
        en: 'Internal economies of scale arise when the cost per unit',
        zh: '內部規模經濟發生在：每單位成本……',
        back: { href: '#a3', label: 'A3 是誰變大' },
        options: [
          { en: 'remains constant over a broad range of output.', zh: '在很大的產量範圍內維持不變。', why: '成本不隨規模改變，是固定規模報酬（constant returns to scale），沒有規模經濟。' },
          { en: 'rises as the industry grows larger.', zh: '隨著產業變大而上升。', why: '兩個地方都錯：成本應該下降，而且 industry 是 external 的主角。' },
          { en: 'falls as the industry grows larger.', zh: '隨著產業變大而下降。', why: '這是 external economies of scale 的定義。成本下降沒錯，但變大的是產業。最常被選錯的就是這個。' },
          { en: 'rises as the average firm grows larger.', zh: '隨著平均每家廠商變大而上升。', why: '主角 firm 對了，方向卻反了。廠商變大、成本上升叫規模不經濟。' },
          { en: 'falls as the average firm grows larger.', zh: '隨著平均每家廠商變大而下降。', why: '廠商自己變大，每單位成本下降。關鍵字是 firm 加上 falls。', correct: true }
        ],
        explain: '先把 rises 和 remains constant 刪掉，因為規模經濟一定是成本下降。剩下兩個只差在誰變大：internal 看 firm，external 看 industry。'
      },
      {
        id: 'ch7-ex04', kind: 'ex', source: '老師練習題 Ch7 第 4 題', twist: '換主角',
        en: 'External economies of scale will ________ average cost when output is ________ by ________.',
        zh: '當 ________ 把產量 ________ 時，外部規模經濟會 ________ 平均成本。',
        back: { href: '#a3', label: 'A3 是誰變大' },
        options: [
          { en: 'reduce; increased; the industry', zh: '降低；增加；整個產業', why: '整個產業的產量增加，平均成本下降。三格都對。', correct: true },
          { en: 'reduce; increased; a firm', zh: '降低；增加；一家廠商', why: '前兩格對。但一家廠商自己增產而成本下降，是 internal。' },
          { en: 'increase; increased; a firm', zh: '提高；增加；一家廠商', why: '規模經濟是成本下降，不是提高，主角也不對。' },
          { en: 'increase; increased; the industry', zh: '提高；增加；整個產業', why: '主角對了，但產業變大以後成本是下降。' },
          { en: 'reduce; reduce; the industry', zh: '降低；減少；整個產業', why: '產量減少反而讓成本下降，就不叫規模經濟了。' }
        ],
        explain: '三格依序是：成本怎麼變、產量怎麼變、誰的產量。主角換成 external，最後一格就要是 the industry。'
      },
      {
        id: 'ch7-ex02', kind: 'ex', source: '老師練習題 Ch7 第 2 題', twist: '換說法',
        en: "If a firm's output more than doubles when all inputs are doubled, production is said to occur under conditions of",
        zh: '如果所有投入都加倍時，廠商的產出超過加倍，這種生產狀況叫做',
        back: { href: '#b1', label: 'B1 三種規模報酬' },
        options: [
          { en: 'increasing returns to scale.', zh: '規模報酬遞增。', why: '投入變 2 倍，產出超過 2 倍，就是規模報酬遞增，也就是規模經濟。', correct: true },
          { en: 'imperfect competition.', zh: '不完全競爭。', why: '這是市場結構，不是在描述投入和產出的關係。' },
          { en: 'intra-industry equilibrium.', zh: '產業內均衡。', why: '湊數的名詞，和投入產出的比例無關。' },
          { en: 'constant returns to scale', zh: '固定規模報酬。', why: '固定是產出剛好加倍。題目說的是超過加倍。' },
          { en: 'decreasing returns to scale.', zh: '規模報酬遞減。', why: '遞減是產出不到加倍，方向相反。' }
        ],
        explain: '比較「產出變幾倍」和「投入變幾倍」：產出比較多是 increasing，一樣多是 constant，比較少是 decreasing。'
      },
      {
        id: 'f25-mc01', kind: 'exam', source: '2025 期末考第 1 題', twist: '倒過來問',
        en: 'If the proportional increase in inputs is more than the proportional increase in outputs, then production is said to occur under conditions of _____.',
        zh: '如果投入增加的比例大於產出增加的比例，這種生產狀況叫做',
        back: { href: '#b1', label: 'B1 三種規模報酬' },
        options: [
          { en: 'intra-industry equilibrium.', zh: '產業內均衡。', why: '湊數的名詞，和投入產出的比例無關。' },
          { en: 'decreasing returns to scale.', zh: '規模報酬遞減。', why: '投入增加得比較多，代表產出跟不上投入，是規模報酬遞減。', correct: true },
          { en: 'imperfect competition.', zh: '不完全競爭。', why: '這是市場結構，不是投入和產出的關係。' },
          { en: 'increasing returns to scale.', zh: '規模報酬遞增。', why: '遞增是「產出」增加得比較多。這題比較多的是投入，剛好相反。' },
          { en: 'constant returns to scale.', zh: '固定規模報酬。', why: '固定是兩邊增加的比例一樣。' }
        ],
        explain: '這題和上一題是同一個觀念，只是把句子倒過來。先找出誰比較大：這裡是 inputs 比較大，所以是 decreasing。'
      },
      {
        id: 'ch7-ex03', kind: 'ex', source: '老師練習題 Ch7 第 3 題', twist: '換問題',
        en: 'One advantage of the specialization that results from international trade is that countries can take advantage of',
        zh: '國際貿易帶來專業化，它的一個好處是各國可以利用',
        back: { href: '#b3', label: 'B3 跟貿易的關係' },
        options: [
          { en: 'taste reversals.', zh: '偏好反轉。', why: '和專業化無關的湊數名詞。' },
          { en: 'production diversification', zh: '生產多樣化。', why: '專業化是只做少數幾種，剛好和多樣化相反。變多樣的是消費，不是生產。' },
          { en: 'smaller countries.', zh: '比較小的國家。', why: '這不是一種可以利用的經濟效果。' },
          { en: 'scale economies.', zh: '規模經濟。', why: '每個國家只做少數幾種，每種都做大量，每單位成本就下降。scale economies 和 economies of scale 是同一個詞。', correct: true },
          { en: 'lower transport costs.', zh: '比較低的運輸成本。', why: '專業化不會讓運費下降，貿易反而要多付運費。' }
        ],
        explain: '貿易讓各國只生產少數幾種商品，把產量集中起來，享受規模經濟，而且消費的種類不會變少。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
