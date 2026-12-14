/* 第 23 關：進口替代工業化（Ch11 圈題第 6 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;

  /* ───── 圖 1：一個市場裡的進口替代（局部均衡） ─────
     需求 P = 10 − Q，供給 P = Q，世界價格 2。數字是舉例。 */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var mk = GM.market('#f1-chart', {
      demand: { a: 10, b: 1 }, supply: { c: 0, d: 1 }, pw: 2, t: 1, policy: 'tariff',
      x: [0, 10.5], y: [0, 10.5], numbers: true, letters: false, show: [],
      xLabel: '機車的數量（萬台）', yLabel: '價格（萬元）',
      aria: '機車市場的供給和需求。關稅讓國內價格上升，國內工廠生產的變多，進口的變少。',
      after: function (c, r) {
        c.line(0, r.p1, r.qs1, r.p1, 'l23-dom');
        c.label(r.qs1 / 2, r.p1, '國產', { dy: -12, anchor: 'middle', cls: 'p-lab--box' });
        if (r.m1 < 0.01) return;
        c.line(r.qs1, r.p1, r.qd1, r.p1, 'l23-imp');
        var gap = c.X(r.qd1) - c.X(r.qs1);
        if (r.t < 0.99) {
          c.label((r.qs1 + r.qd1) / 2, r.p1, '進口', { dy: -12, anchor: 'middle', cls: 'p-lab--mist' });
        } else if (gap >= 44) {
          c.label((r.qs1 + r.qd1) / 2, r.p1, '進口', { dy: 18, anchor: 'middle', cls: 'p-lab--mist' });
        }
      }
    });

    var note = $('#f1-note');
    function paint(r) {
      $('#f1-to').innerHTML = num(r.t) + '<small>萬元</small>';
      $('#f1-p').innerHTML = num(r.p1) + '<small>萬元</small>';
      $('#f1-qs').innerHTML = num(r.qs1) + '<small>萬台</small>';
      $('#f1-m').innerHTML = num(r.m1) + '<small>萬台</small>';
      $('#f1-share').innerHTML = num(r.qs1 / r.qd1 * 100, 0) + '<small>%</small>';
      if (r.t <= 0) {
        note.innerHTML = '不課關稅：國內買的 <b>8</b> 萬台裡，只有 <b>2</b> 萬台是國產，另外 <b>6</b> 萬台靠進口。';
      } else if (r.m1 < 0.01) {
        note.innerHTML = '關稅 <b>' + num(r.t) + '</b> 萬元：進口完全消失，國內買的 <b>' + num(r.qd1) + '</b> 萬台全部是國產。進口被國產替代掉了。';
      } else {
        note.innerHTML = '關稅 <b>' + num(r.t) + '</b> 萬元：國內價格從 2 萬元漲到 <b>' + num(r.p1) + '</b> 萬元。國產從 2 萬台增加到 <b>' + num(r.qs1) +
          '</b> 萬台，進口從 6 萬台減少到 <b>' + num(r.m1) + '</b> 萬台。';
      }
    }
    GM.range('#f1-t', function (v) { paint(mk.set({ t: v })); });
  })();

  /* ───── 圖 2：兩個部門的生產可能線（一般均衡） ─────
     示意：X_M² + X_X² = 100²。製造品的世界相對價格 0.5，關稅 t 讓國內相對價格變成 0.5 × (1 + t)，
     生產點在斜率等於相對價格的地方：X_M = 100p / √(1 + p²)，X_X = 100 / √(1 + p²)。 */
  (function fig2() {
    var host = $('#f2-chart');
    if (!host) return;
    var R = 100, PW = 0.5, t = 100;
    function at(tt) {
      var p = PW * (1 + tt / 100), d = Math.sqrt(1 + p * p);
      return [R * p / d, R / d];
    }
    var free = at(0);
    var arc = [], i;
    for (i = 0; i <= 72; i++) arc.push([R * Math.sin(Math.PI / 2 * i / 72), R * Math.cos(Math.PI / 2 * i / 72)]);
    var rng = null;

    var pl = GM.plot(host, {
      x: [0, 112], y: [0, 112],
      xLabel: '受保護的製造業產量', yLabel: '出口產業產量',
      xTicks: [20, 40, 60, 80, 100], xTicksCompact: [50, 100],
      yTicks: [20, 40, 60, 80, 100], yTicksCompact: [50, 100],
      aria: '兩個產業的生產可能線。關稅越高，生產的位置越往右下移動：製造業增加，出口產業減少。',
      onDrag: function (x, y) {
        if (!rng || x <= 0) return;
        var p = x / Math.max(y, 0.5);
        var v = Math.round((p / PW - 1) * 10) * 10;
        v = Math.max(0, Math.min(200, v));
        if (v !== t) rng.set(v);
      },
      draw: function (c) {
        var cur = at(t);
        c.path(arc, 'p-main');
        c.vguide(free[0], free[1]); c.hguide(free[1], free[0]);
        if (t > 0) {
          c.vguide(cur[0], cur[1]); c.hguide(cur[1], cur[0]);
          c.line(free[0], 1.3, cur[0], 1.3, 'l23-up');
          c.line(1.3, cur[1], 1.3, free[1], 'l23-down');
          var dM = Math.round(cur[0]) - Math.round(free[0]);
          var dX = Math.round(free[1]) - Math.round(cur[1]);
          if (c.X(cur[0]) - c.X(free[0]) >= 40) c.label((free[0] + cur[0]) / 2, 0, '+' + dM, { dy: -12, anchor: 'middle', cls: 'p-lab--go' });
          if (c.Y(cur[1]) - c.Y(free[1]) >= 22) c.label(0, (free[1] + cur[1]) / 2, '−' + dX, { dx: 14, dy: 5, cls: 'p-lab--stop' });
        }
        c.dot(free[0], free[1], 'p-dot--hull');
        c.label(free[0], free[1], '自由貿易', { dy: -16, anchor: 'middle', cls: 'p-lab--mist' });
        c.dot(cur[0], cur[1], 'p-dot--fill');
        if (t > 0) c.label(cur[0], cur[1], '關稅 ' + t + '%', { dx: 14, dy: 5, cls: 'p-lab--box' });
      }
    });

    rng = GM.range('#f2-t', function (v) {
      t = v;
      if (pl) pl.redraw();
      var cur = at(t);
      var m = Math.round(cur[0]), x = Math.round(cur[1]);
      var dM = m - Math.round(free[0]), dX = Math.round(free[1]) - x;
      $('#f2-to').innerHTML = t + '<small>%</small>';
      $('#f2-m').textContent = m;
      $('#f2-x').textContent = x;
      $('#f2-dm').textContent = dM > 0 ? '+' + dM : '0';
      $('#f2-dx').textContent = dX > 0 ? '−' + dX : '0';
    });
  })();

  /* ───── 圖 3：出口商的成本 ─────
     舉例：世界價格 100；進口布料和零件 60；工資和其他 30。零件關稅 t%。 */
  (function fig3() {
    var box = $('#f3-box');
    if (!box) return;
    var SCALE = 130, PRICE = 100, INPUT = 60, OTHER = 30;
    var sTax = $('#f3-s-tax'), gap = $('#f3-gap'), note = $('#f3-note');
    GM.range('#f3-t', function (v) {
      var tax = INPUT * v / 100;
      var cost = INPUT + tax + OTHER;
      var profit = PRICE - cost;
      var ok = profit > 0;
      sTax.style.width = (tax / SCALE * 100).toFixed(3) + '%';
      if (ok) {
        gap.style.left = (cost / SCALE * 100).toFixed(3) + '%';
        gap.style.width = (profit / SCALE * 100).toFixed(3) + '%';
      } else {
        gap.style.left = (PRICE / SCALE * 100).toFixed(3) + '%';
        gap.style.width = (-profit / SCALE * 100).toFixed(3) + '%';
      }
      box.classList.toggle('is-go', ok);
      box.classList.toggle('is-stop', !ok);
      $('#f3-to').innerHTML = v + '<small>%</small>';
      $('#f3-tax').textContent = num(tax);
      $('#f3-cost').textContent = num(cost);
      $('#f3-pro').textContent = num(profit);
      note.classList.toggle('is-go', ok);
      note.classList.toggle('is-stop', !ok);
      note.innerHTML = ok
        ? '成本 <b>' + num(cost) + '</b>，比世界價格 100 低，每出口一批還賺 <b>' + num(profit) + '</b>。'
        : '成本 <b>' + num(cost) + '</b>，比世界價格 100 還高，每出口一批賠 <b>' + num(-profit) + '</b>。這門出口生意做不下去。';
    });
  })();

  /* ───── 圖 4：課本 Table 11-2，製造業的有效保護率（百分比） ───── */
  (function fig4() {
    var seg = $('#f4-seg');
    if (!seg || !$('#f4-bars')) return;
    var DATA = [
      { k: 'mx', zh: '墨西哥', yr: 1960, v: 26 },
      { k: 'ph', zh: '菲律賓', yr: 1965, v: 61 },
      { k: 'br', zh: '巴西', yr: 1966, v: 113 },
      { k: 'cl', zh: '智利', yr: 1961, v: 182 },
      { k: 'pk', zh: '巴基斯坦', yr: 1963, v: 271 }
    ];
    var bars = GM.bars('#f4-bars', { unit: '%', digits: 0 });
    var note = $('#f4-note');
    function set(k) {
      var pick = DATA[0];
      bars.set(DATA.map(function (d) {
        if (d.k === k) pick = d;
        return { label: d.zh, note: d.yr + ' 年', value: d.v, cls: d.k === k ? 'is-buoy' : 'is-mist' };
      }), 271);
      note.innerHTML = '<b>' + pick.zh + '</b>（' + pick.yr + ' 年）的有效保護率是 <b>' + pick.v + '%</b>。自由貿易時附加價值 100 元的生產，在保護下可以拿到 <b>' +
        (100 + pick.v) + '</b> 元' + (pick.v > 100 ? '，是原來的 ' + num((100 + pick.v) / 100, 2) + ' 倍。' : '。');
    }
    GM.segment(seg, function (b) { set(b.dataset.v); });
    set('pk');
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    var T = {
      'discouraging|exports': [true, '這就是圈題的答案。只看被保護的那個市場看不到這件事，要用 <span lang="en">general equilibrium</span> 把整個經濟一起看：資源被拉去做進口替代，出口產業就縮小。'],
      'encouraging|exports': [false, '方向反了，這是圈題的選項 B。鼓勵出口的是東亞的出口導向政策，進口替代剛好相反。'],
      'discouraging|competing imports': [true, '這是政策本來的目的，投影片寫的是 <span lang="en">limiting competing imports</span>，工具是關稅和進口配額。不過這件事只看一個市場就知道，不是圈題問的 <span lang="en">general equilibrium</span> 才看得到的效果。'],
      'encouraging|competing imports': [false, '進口替代就是要擋住和國產品競爭的進口品，不會反過來鼓勵它。'],
      'discouraging|domestic manufacturing': [false, '進口替代的目標是扶植國內的製造業。投影片說，它在 1950、60 年代的拉丁美洲確實讓製造業發展起來了。'],
      'encouraging|domestic manufacturing': [true, '投影片說它 <span lang="en">worked to encourage manufacturing industries</span>。但要小心圈題的選項 E：<span lang="en">creating competitive manufacturing sectors</span> 多了 <span lang="en">competitive</span>。有製造業不等於有競爭力，那個選項是錯的。'],
      'discouraging|an efficient use of resources': [true, '保護把資源留在成本比較高的產業。投影片的用字是 <span lang="en">promoted wasteful use of resources</span>。'],
      'encouraging|an efficient use of resources': [false, '這是圈題的選項 C。資源被拉進做得比別人貴的產業，是浪費，不是更有效率。']
    };
    GM.morph('#fig5', {
      verdict: function (s) {
        var r = T[s.dir + '|' + s.obj] || [false, ''];
        return { ok: r[0], text: r[1] };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '23',
    code: 'CH11 Q06',
    questions: [
      {
        id: 'ch11-ex06', kind: 'circled', source: '老師圈題 Ch11 第 6 題',
        en: 'General equilibrium considerations lead to the realization that import-substituting policies have an effect of',
        zh: '從一般均衡的角度考慮，會發現進口替代政策的效果是',
        back: { href: '#a2', label: 'A2 把鏡頭拉遠' },
        options: [
          { en: 'discouraging exports.', zh: '抑制出口。', why: '資源有限，受保護的進口替代產業多用，出口產業就少用；進口的原料和零件被課稅，也讓出口商的成本上升。要看整個經濟才看得到。', correct: true },
          { en: 'encouraging exports.', zh: '鼓勵出口。', why: '方向相反。鼓勵出口的是東亞的出口導向政策。' },
          { en: "encouraging an efficient use of a country's resources.", zh: '促進國家資源的有效利用。', why: '保護把資源拉進成本比較高的產業。投影片說的是 <span lang="en">wasteful use of resources</span>，是浪費。' },
          { en: 'generating large tariff revenues for the government.', zh: '替政府帶來大量的關稅收入。', why: '關稅收入只看被保護的那個市場就算得出來，和一般均衡無關。而且進口替代是要把進口擋掉，進口擋光了，也就沒有稅可以收。' },
          { en: 'creating competitive manufacturing sectors.', zh: '創造出有競爭力的製造業部門。', why: '這是政策的期望，不是一般均衡得到的結論。受保護的產業後來大多沒有變得有競爭力。' }
        ],
        explain: '看到 <span lang="en">general equilibrium</span> 就把鏡頭拉遠，問「資源是從哪裡來的」。答案一定和沒被保護的部門有關，五個選項裡只有 <span lang="en">exports</span> 是。'
      },
      {
        id: 'ch11-ex07', kind: 'ex', source: '老師練習題 Ch11 第 7 題', twist: '問工具',
        en: 'Import substitution policies make use of',
        zh: '進口替代政策使用的工具是',
        back: { href: '#b3', label: 'B3 進口替代的工具' },
        options: [
          { en: 'tariffs that discourage goods from entering a country.', zh: '阻止商品進入國內的關稅。', why: '擋的是進來的東西。投影片對進口替代的定義就是 <span lang="en">limiting competing imports</span>。', correct: true },
          { en: 'quotas applied to goods that are shipped abroad.', zh: '對運往國外的商品設的配額。', why: '<span lang="en">shipped abroad</span> 是運出國，這是出口配額。進口替代限制的是進口。' },
          { en: 'production subsidies granted to industries with comparative advantage.', zh: '給有比較利益的產業的生產補貼。', why: '對象錯了。進口替代扶植的是還拚不過進口品的產業，不是已經有比較利益的產業。' },
          { en: 'tax breaks granted to industries with comparative advantage.', zh: '給有比較利益的產業的租稅減免。', why: '和上一個選項一樣，對象是已經有比較利益的產業，不是進口替代要扶植的。' },
          { en: 'production facilities provided by industrialized countries.', zh: '工業化國家提供的生產設備。', why: '進口替代是本國政府的貿易政策，不是外國提供設備。' }
        ],
        explain: '進口替代的做法是限制和國產品競爭的進口。五個選項裡，只有 A 是在限制進口。'
      },
      {
        id: 'l23-own1', kind: 'own', source: '自編變化題', twist: '兩個空格',
        en: 'Import-substituting policies tend to ________ import-competing manufacturing industries and to ________ export sectors.',
        zh: '進口替代政策傾向於 ________ 和進口品競爭的製造業，並且 ________ 出口部門。',
        back: { href: '#a2', label: 'A2 把鏡頭拉遠' },
        options: [
          { en: 'encourage; encourage', zh: '鼓勵；鼓勵', why: '資源有限，沒辦法兩邊一起擴大。生產可能線上沒有兩種都增加的走法。' },
          { en: 'encourage; discourage', zh: '鼓勵；抑制', why: '保護讓製造業擴大，資源從出口部門被拉走，出口部門縮小。', correct: true },
          { en: 'discourage; encourage', zh: '抑制；鼓勵', why: '兩格都反了。這是把保護拿掉之後，資源流回出口部門的情況。' },
          { en: 'discourage; discourage', zh: '抑制；抑制', why: '進口替代的目的就是扶植和進口品競爭的製造業，第一格不會是 <span lang="en">discourage</span>。' }
        ],
        explain: '第一格是政策的目的，第二格是一般均衡才看得到的代價。一邊多拿資源，另一邊就少拿。'
      },
      {
        id: 'l23-own2', kind: 'own', source: '自編變化題', twist: '問定義',
        en: 'Import-substituting industrialization was a trade policy adopted by many ________ countries ________.',
        zh: '進口替代工業化是許多 ________ 國家在 ________ 採用的貿易政策。',
        back: { href: '#a1', label: 'A1 進口替代是什麼' },
        options: [
          { en: 'high-income; before the 1980s', zh: '高所得；1980 年代以前', why: '時間對，對象錯。採用的是低所得和中所得的開發中國家。' },
          { en: 'high-income; after the 1980s', zh: '高所得；1980 年代以後', why: '對象和時間都錯。' },
          { en: 'low- and middle-income; after the 1980s', zh: '低所得和中所得；1980 年代以後', why: '對象對，時間錯。投影片說，到了 1980 年代中期，許多政府反而對進口替代失去信心，開始貿易自由化。' },
          { en: 'low- and middle-income; before the 1980s', zh: '低所得和中所得；1980 年代以前', why: '和投影片的原句一樣：<span lang="en">adopted by many low- and middle-income countries before the 1980s</span>。', correct: true }
        ],
        explain: '定義裡有三個關鍵字：<span lang="en">low- and middle-income countries</span>、<span lang="en">before the 1980s</span>、<span lang="en">limiting competing imports</span>。這題考前兩個。'
      },
      {
        id: 'l23-own3', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'Protecting import-substituting industries draws resources away from actual or potential export sectors. This effect becomes clear when we take into account',
        zh: '保護進口替代的產業，會把資源從現有或潛在的出口部門拉走。要考慮到下面哪一項，才看得出這個效果？',
        back: { href: '#a2', label: 'A2 把鏡頭拉遠' },
        options: [
          { en: 'only the market for the protected good.', zh: '只考慮被保護的那個商品的市場。', why: '這是局部均衡。只看被保護的市場，只會看到國內產量增加，看不到出口部門。' },
          { en: 'the tariff revenue collected by the government.', zh: '政府收到的關稅收入。', why: '稅收是被保護的那個市場裡的事，和資源從哪個部門挪過來無關。' },
          { en: 'the infant industry argument.', zh: '幼稚產業論。', why: '幼稚產業論是保護的理由，講的是被保護的產業以後會變強，沒有談到出口部門付出的代價。' },
          { en: 'general equilibrium considerations.', zh: '一般均衡的考量。', why: '把整個經濟一起看，才看得到製造業多用的資源是從出口部門挪過來的。', correct: true },
          { en: 'the terms of trade gain of a large country.', zh: '大國的貿易條件利得。', why: '貿易條件利得是大國課關稅、壓低進口價格得到的好處（第 12 關），和資源在部門之間移動無關。' }
        ],
        explain: '這題把圈題倒過來：圈題給 <span lang="en">general equilibrium</span> 問效果，這題給效果問要用哪一種角度。資源在部門之間移動，只有看整個經濟才看得到。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
