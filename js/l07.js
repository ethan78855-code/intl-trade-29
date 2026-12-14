/* 第 7 關：壟斷性競爭與市場規模（Ch8 圈題第 4 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  /* 課本 Table 8-1 的參數：F = 750,000,000、c = 5,000、b = 1/30,000
     圖上的縱軸用「千美元」，和課本 Fig. 8-5 一樣 */
  var F = 750000000, C = 5000, B = 1 / 30000;
  var pp = function (n) { return (C + 1 / (B * n)) / 1000; };            /* P = 1/bn + c */
  var ccOf = function (S) { return function (n) { return (C + n * F / S) / 1000; }; };   /* AC = n(F/S) + c */
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ───── 圖 1：家數滑桿（本國 900,000 輛） ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;
    var S = 900000, cc = ccOf(S), n = 3, r1 = null;

    var p1 = GM.plot(host, {
      x: [0, 12.5], y: [0, 24],
      xLabel: '廠商家數 n', yLabel: '千美元',
      xTicks: [2, 4, 6, 8, 10, 12], yTicks: [5, 10, 15, 20],
      aria: '本國汽車市場的 PP 線和 CC 線，兩條線在 6 家、每輛 10,000 美元相交',
      onDrag: function (x) { var v = clamp(Math.round(x), 2, 12); if (v !== n && r1) r1.set(v); },
      draw: function (c) {
        c.fn(pp, 1.3, 12.5, 'p-main');
        c.fn(cc, 0, 12.5, 'p-alt');
        c.label(12.4, pp(12.4), 'PP', { dy: -12, anchor: 'end', cls: 'p-lab--box p-lab--en' });
        c.label(12.4, cc(12.4), 'CC', { dy: -12, anchor: 'end', cls: 'p-lab--en' });
        var P = pp(n), A = cc(n), gap = P - A;
        c.vguide(n, Math.max(P, A));
        if (Math.abs(gap) > 0.05) c.line(n, A, n, P, gap > 0 ? 'p-go' : 'p-stop');
        c.dot(n, A, 'p-dot--hull');
        c.dot(n, P);
        var right = n <= 8, dx = right ? 14 : -14, anc = right ? 'start' : 'end';
        if (Math.abs(gap) < 1.6) {
          c.label(n, P, 'P = AC = ' + GM.num(P, 2), { dx: dx, dy: -14, anchor: anc, cls: 'p-lab--box' });
        } else {
          c.label(n, P, 'P = ' + GM.num(P, 2), { dx: dx, dy: gap > 0 ? -4 : 16, anchor: anc, cls: 'p-lab--box' });
          c.label(n, A, 'AC = ' + GM.num(A, 2), { dx: dx, dy: gap > 0 ? 16 : -4, anchor: anc });
        }
      }
    });

    var out = $('#f1-no'), qEl = $('#f1-q'), pEl = $('#f1-p'), aEl = $('#f1-ac'), piEl = $('#f1-pi'), note = $('#f1-note');
    r1 = GM.range('#f1-n', function (v) {
      n = v;
      if (p1) p1.redraw();
      var Q = S / n, P = C + 1 / (B * n), A = C + n * F / S, pi = (P - A) * Q / 1e8;
      out.innerHTML = n + '<small>家</small>';
      qEl.innerHTML = fmt(Q) + '<small>輛</small>';
      pEl.innerHTML = fmt(P) + '<small>美元</small>';
      aEl.innerHTML = fmt(A) + '<small>美元</small>';
      piEl.innerHTML = GM.num(pi, 1) + '<small>億美元</small>';
      note.classList.toggle('is-go', pi > 0.05);
      note.classList.toggle('is-stop', pi < -0.05);
      if (pi > 0.05) note.innerHTML = '<b>P 高於 AC</b>：每家都在賺錢，會有新廠商進來，家數往右走。';
      else if (pi < -0.05) note.innerHTML = '<b>P 低於 AC</b>：每家都在虧錢，會有廠商退出，家數往左走。';
      else note.innerHTML = '<b>P 等於 AC</b>：利潤是零，沒人想進來也沒人想離開。這就是長期均衡，6 家。';
    });
  })();

  /* ───── 圖 2：市場規模滑桿 ─────
     均衡時 n = √(S·b/F)…化簡後 n = √(S/25,000)，滑桿值 k 就是均衡家數，S = 25,000·k² */
  (function fig2() {
    var host = $('#f2-chart');
    if (!host) return;
    var S0 = 900000, cc0 = ccOf(S0), k = 10;
    var Sof = function (kk) { return 25000 * kk * kk; };

    var p2 = GM.plot(host, {
      x: [0, 12.5], y: [0, 20],
      xLabel: '廠商家數 n', yLabel: '千美元',
      xTicks: [2, 4, 6, 8, 10, 12], yTicks: [5, 10, 15, 20],
      aria: '市場變大時 CC 線變平，和 PP 線的交點往右下移',
      draw: function (c) {
        var S = Sof(k), cc = ccOf(S);
        c.fn(pp, 1.45, 12.5, 'p-main');
        c.fn(cc0, 0, 12.5, 'p-soft p-dash');
        if (k !== 6) c.fn(cc, 0, 12.5, 'p-alt');
        /* 原本的交點 */
        c.dot(6, 10, k === 6 ? '' : 'p-dot--hull');
        c.label(2.3, pp(2.3), 'PP', { dx: 10, dy: 4, cls: 'p-lab--box p-lab--en' });
        c.label(12.4, cc0(12.4), 'CC_{1}', { dy: -10, anchor: 'end', cls: 'p-lab--mist p-lab--en' });
        if (k !== 6) {
          var yEnd = cc(12.4), xl = 12.4;
          if (yEnd > 18.5) { xl = (18.5 - 5) * k * k / 30; yEnd = 18.5; }
          c.label(xl, yEnd, 'CC_{2}', { dx: k < 6 ? 10 : 0, dy: k < 6 ? 4 : -10, anchor: k < 6 ? 'start' : 'end', cls: 'p-lab--en' });
          var P = pp(k);
          c.vguide(k, P); c.hguide(P, k);
          c.dot(k, P);
          c.label(k, P, k + ' 家，' + GM.num(P * 1000, 0), { dx: k > 8 ? -12 : 14, dy: k > 6 ? 26 : -14, anchor: k > 8 ? 'end' : 'start', cls: 'p-lab--box' });
        } else {
          c.vguide(6, 10); c.hguide(10, 6);
          c.label(6, 10, '6 家，10,000', { dx: 14, dy: -14, cls: 'p-lab--box' });
        }
      }
    });

    var out = $('#f2-ko'), nEl = $('#f2-n'), qEl = $('#f2-q'), pEl = $('#f2-p'), note = $('#f2-note');
    GM.range('#f2-k', function (v) {
      k = v;
      if (p2) p2.redraw();
      var S = Sof(k), P = C + 1 / (B * k);
      out.innerHTML = GM.num(S / 10000, 2) + ' 萬<small>輛</small>';
      nEl.innerHTML = k + '<small>家</small>';
      qEl.innerHTML = fmt(S / k) + '<small>輛</small>';
      pEl.innerHTML = fmt(P) + '<small>美元</small>';
      if (k === 6) note.innerHTML = '這是本國原本的市場：90 萬輛，6 家，每家 150,000 輛，每輛 10,000 美元。';
      else note.innerHTML = '和原本的 90 萬輛比：市場' + (k > 6 ? '變大' : '變小') + '，家數 6 → <b>' + k + '</b>，每家 150,000 → <b>' + fmt(S / k) + '</b> 輛，價格 10,000 → <b>' + fmt(P) + '</b> 美元。';
    });
  })();

  /* ───── 圖 3：Table 8-1 三個市場 ───── */
  (function fig3() {
    var host = $('#f3-chart'), fig = $('#fig3');
    if (!host || !fig) return;
    var M = {
      home: { S: 900000, n: 6, name: '本國' },
      foreign: { S: 1600000, n: 8, name: '外國' },
      world: { S: 2500000, n: 10, name: '整合後' }
    };
    var cur = 'home';
    var p3 = GM.plot(host, {
      x: [0, 12.5], y: [0, 36],
      xLabel: '廠商家數 n', yLabel: '每輛價格（千美元）',
      xTicks: [2, 4, 6, 8, 10, 12], yTicks: [10, 20, 30],
      aria: '課本 Fig. 8-5：本國 6 家 10,000 美元，外國 8 家 8,750 美元，整合後 10 家 8,000 美元',
      draw: function (c) {
        var m = M[cur], cc = ccOf(m.S), P = pp(m.n);
        c.fn(pp, 0.95, 12.5, 'p-main');
        c.fn(cc, 0, 12.5, 'p-alt');
        c.label(12.4, pp(12.4), 'PP', { dy: 22, anchor: 'end', cls: 'p-lab--box p-lab--en' });
        c.label(12.4, cc(12.4), 'CC', { dy: -10, anchor: 'end', cls: 'p-lab--en' });
        c.vguide(m.n, P); c.hguide(P, m.n);
        c.dot(m.n, P);
        c.label(12.4, 30, m.name + '：n = ' + m.n + '，P = AC = ' + GM.num(P * 1000, 0), { anchor: 'end', cls: 'p-lab--box' });
      }
    });
    var cells = $$('[data-col]', fig);
    function paint() {
      cells.forEach(function (td) { td.classList.toggle('is-hot', td.dataset.col === cur); });
      if (p3) p3.redraw();
    }
    GM.segment($('#f3-seg'), function (b) { cur = b.dataset.v; paint(); });
    paint();
  })();

  /* ───── 圖 4：家數增加時誰動 ───── */
  (function fig4() {
    if (!$('#f4')) return;
    GM.sorter('#f4', {
      bins: [{ id: 'up', label: '上升' }, { id: 'down', label: '下降' }, { id: 'flat', label: '不變' }],
      items: [
        { text: 'price charged by each firm', lang: 'en', bin: 'down', why: 'PP 線 P = 1/(bn) + c：n 變大，1/(bn) 變小，價格下降。這是練習題 Ch8 第 3 題的正解。' },
        { text: 'average cost', lang: 'en', bin: 'up', why: 'CC 線 AC = n(F/S) + c：市場大小不變，每家分到的量變少，固定成本攤不開，平均成本上升。' },
        { text: 'markup', lang: 'en', bin: 'down', why: '加成是 P − MC，在這個模型裡等於 1/(bn)。家數越多，加成越小。' },
        { text: 'marginal cost', lang: 'en', bin: 'flat', why: '邊際成本 c 是常數，多幾家廠商不會改變每多做一輛車的成本。' },
        { text: 'output of each firm', lang: 'en', bin: 'down', why: 'Q = S/n：市場大小不變，家數變多，每家分到的變少。' },
        { text: 'fixed cost F', lang: 'en', bin: 'flat', why: 'F 是每家蓋廠、研發的固定成本，和有幾家廠商無關。變的是每輛車分攤到的 F/Q。' }
      ]
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    var OPT = { 'larger|fewer|more|lower': 'A', 'larger|fewer|more|higher': 'B', 'larger|more|more|lower': 'C', 'larger|more|more|higher': 'D', 'larger|more|less|higher': 'E' };
    GM.morph('#fig5', { verdict: function (s) {
      var big = s.size === 'larger';
      var want = big ? { firms: 'more', out: 'more', price: 'lower' } : { firms: 'fewer', out: 'less', price: 'higher' };
      var key = [s.size, s.firms, s.out, s.price].join('|');
      var tag = OPT[key] ? '這是圈題的選項 ' + OPT[key] + '。' : '';
      if (s.firms === want.firms && s.out === want.out && s.price === want.price) {
        return { ok: true, text: big
          ? tag + '市場變大，CC 線變平，交點沿著 PP 線往右下移：家數變多、每家產量變大、價格下降。課本的例子是 6 家變 10 家、每家 150,000 輛變 250,000 輛、10,000 美元降到 8,000 美元。'
          : '把圈題倒過來問就是這句。市場變小，CC 線變陡，交點沿著 PP 線往左上移：家數變少、每家產量變小、價格上升。三格一起翻過來。' };
      }
      var why = [];
      if (s.firms !== want.firms) why.push(big
        ? '<b>firms</b>：市場變大，CC 線變平，交點往右移，家數是變多（課本 6 家變 10 家），不是變少。'
        : '<b>firms</b>：市場變小，CC 線變陡，交點往左移，家數變少，不是變多。');
      if (s.out !== want.out) why.push(big
        ? '<b>output</b>：新的價格比較低，P = AC 也比較低，固定成本要攤給更多輛車，所以每家產量變大（150,000 變 250,000）。市場長得比家數快。'
        : '<b>output</b>：新的價格比較高，P = AC 也比較高，代表每家攤固定成本的產量變少了，所以每家產量變小。');
      if (s.price !== want.price) why.push(big
        ? '<b>price</b>：家數變多，競爭變激烈，沿著 PP 線往右下走，價格下降，不是上升。'
        : '<b>price</b>：家數變少，競爭變弱，沿著 PP 線往左上走，價格上升，不是下降。');
      return { ok: false, text: tag + why.join(' ') };
    } });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '07',
    code: 'CH08 Q04',
    questions: [
      {
        id: 'ch8-ex04', kind: 'circled', source: '老師圈題 Ch8 第 4 題',
        en: 'If the market for products produced by firms in a monopolistically competitive industry becomes ________, then there will be ________ firms and each firm will produce ________ output and charge a ________ price.',
        zh: '如果壟斷性競爭產業的產品市場變得 ________，那麼廠商會 ________，每家廠商的產量會 ________，訂的價格會 ________。',
        back: { href: '#a4', label: 'A4 市場變大，只有 CC 線會動' },
        options: [
          { en: 'larger; fewer; more; lower', zh: '更大；更少；更多；更低', why: '市場變大，CC 線變平，交點往右移，家數是變多。只錯在 fewer。' },
          { en: 'larger; fewer; more; higher', zh: '更大；更少；更多；更高', why: '家數和價格兩格都反了。家數變多，競爭更激烈，價格是下降。' },
          { en: 'larger; more; more; lower', zh: '更大；更多；更多；更低', why: '市場變大，CC 線變平：家數變多、每家產量變大、價格下降。課本 Table 8-1：6 家變 10 家，150,000 輛變 250,000 輛，10,000 美元降到 8,000 美元。', correct: true },
          { en: 'larger; more; more; higher', zh: '更大；更多；更多；更高', why: '前三格對，價格錯了。家數變多是沿著 PP 線往右下走，價格下降。' },
          { en: 'larger; more; less; higher', zh: '更大；更多；更少；更高', why: '每家產量和價格都反了。市場長大得比家數快，每家分到的 S/n 反而變多；價格也是下降。' }
        ],
        explain: '第一格五個選項都是 larger，真正要判斷的是後三格。畫 PP–CC 圖：市場變大只讓 CC 線變平，交點往右下移，所以 more firms、lower price。再用 P = AC 想：價格低了，平均成本也要低，每家產量只能變大，所以是 more output。'
      },
      {
        id: 'ch8-ex03', kind: 'ex', source: '老師練習題 Ch8 第 3 題', twist: '只動家數',
        en: 'Under the model of monopolistic competition, a(an) ________ in the number of firms in the industry will cause ________ to ________.',
        zh: '在壟斷性競爭模型中，產業裡的廠商家數 ________，會使 ________ ________。',
        back: { href: '#b2', label: 'B2 只動家數，和市場變大不一樣' },
        options: [
          { en: 'increase; average price; increase', zh: '增加；平均價格；上升', why: '家數增加，競爭更激烈，沿著 PP 線往右下走，價格是下降。' },
          { en: 'increase; average cost; decrease', zh: '增加；平均成本；下降', why: '市場大小不變時，家數增加會讓每家做得更少，沿著 CC 線往右上走，平均成本是上升。平均成本下降是「市場變大」才有的事。' },
          { en: 'decrease; markup; decrease', zh: '減少；加成；下降', why: '加成等於 1/(bn)。家數減少，競爭變弱，加成是上升，不是下降。' },
          { en: 'increase; average price; decrease', zh: '增加；平均價格；下降', why: 'PP 線 P = 1/(bn) + c：家數增加，價格下降。', correct: true },
          { en: 'increase; marginal cost; decrease', zh: '增加；邊際成本；下降', why: '邊際成本 c 是常數，不會因為家數改變。' }
        ],
        explain: '題目只動家數，市場大小沒變，所以是沿著線走：PP 往右下（價格、加成下降），CC 往右上（平均成本上升），c 不動。'
      },
      {
        id: 'f25-mc13', kind: 'exam', source: '2025 期末考第 13 題', twist: '換說法',
        en: 'Under the model of monopolistic competition, a(an) ________ in the number of firms in the industry will cause the _______ to ________.',
        zh: '在壟斷性競爭模型中，產業裡的廠商家數 ________，會使 ________ ________。',
        back: { href: '#b2', label: 'B2 只動家數，和市場變大不一樣' },
        options: [
          { en: 'increase; price; decrease', zh: '增加；價格；下降', why: '家數增加，競爭更激烈，價格下降。和練習題第 3 題的正解是同一句話。', correct: true },
          { en: 'increase; price; increase', zh: '增加；價格；上升', why: '方向反了。PP 線往右下，家數越多價格越低。' },
          { en: 'decrease; markup; decrease', zh: '減少；加成；下降', why: '家數減少，加成 1/(bn) 變大，是上升。' },
          { en: 'increase; markup; increase', zh: '增加；加成；上升', why: '家數增加，加成 1/(bn) 變小，是下降。加成和價格永遠同方向。' },
          { en: 'increase; marginal cost; decrease', zh: '增加；邊際成本；下降', why: '邊際成本 c 是常數，家數多少都一樣。' }
        ],
        explain: '這題幾乎就是練習題第 3 題，只是選項換了。新的陷阱是 markup：加成是 P − MC = 1/(bn)，和價格同方向，家數增加就一起下降。'
      },
      {
        id: 'l07-own1', kind: 'own', source: '自編變化題', twist: '只動市場',
        en: 'Under the model of monopolistic competition, if total sales of the industry (S) increase while the number of firms stays the same, the average cost of each firm will',
        zh: '在壟斷性競爭模型中，如果產業的總銷售量（S）增加，而廠商家數不變，每家廠商的平均成本會',
        back: { href: '#a4', label: 'A4 市場變大，只有 CC 線會動' },
        options: [
          { en: 'decrease, because each firm produces more.', zh: '下降，因為每家生產得更多。', why: 'AC = n(F/S) + c，S 變大、n 不變，每家分到的 S/n 變多，固定成本攤得更薄。', correct: true },
          { en: 'increase, because each firm produces less.', zh: '上升，因為每家生產得更少。', why: '這是 S 不變、家數增加的情況。這題動的是 S，不是 n。' },
          { en: 'remain the same, because marginal cost is constant.', zh: '不變，因為邊際成本是常數。', why: '邊際成本 c 確實不變，但平均成本還包含每輛分攤的固定成本 F/Q，它會隨 Q 改變。' },
          { en: 'increase, because fixed costs rise with market size.', zh: '上升，因為固定成本隨市場規模上升。', why: '模型裡的 F 是常數，不會因為市場變大而增加。' }
        ],
        explain: '投影片原句：As total sales S of the industry increase, the average cost decreases for each firm because each produces more。這就是 CC 線變平的原因。'
      },
      {
        id: 'l07-own2', kind: 'own', source: '自編變化題', twist: '問課本數字',
        en: 'In the hypothetical example of gains from market integration (Table 8-1), Home has 6 automobile firms and Foreign has 8 before trade. After the two markets are integrated, the number of firms in the integrated market is',
        zh: '在市場整合利益的假設例子（Table 8-1）中，貿易前本國有 6 家汽車廠，外國有 8 家。兩國市場整合後，整合市場裡的廠商家數是',
        back: { href: '#b1', label: 'B1 課本的汽車例子' },
        options: [
          { en: '14, because all firms from both countries survive.', zh: '14 家，因為兩國的廠商全部留下來。', why: '如果 14 家都留下，價格會掉到 P = 30,000/14 + 5,000 ≈ 7,143，平均成本卻是 14 × 300 + 5,000 = 9,200，每家都虧錢，有人會退出。' },
          { en: '10, more than in either national market but fewer than the two combined.', zh: '10 家，比任何一國原本都多，但比兩國加起來少。', why: 'Table 8-1：整合後市場 2,500,000 輛，10 家時 P = AC = 8,000。比 6 家、8 家多，比 14 家少。', correct: true },
          { en: '8, the same as in the larger national market.', zh: '8 家，和原本比較大的那一國一樣。', why: '市場比外國原本的 1,600,000 輛更大，CC 線更平，交點會再往右，所以不只 8 家。' },
          { en: '6, the same as in the smaller national market.', zh: '6 家，和原本比較小的那一國一樣。', why: '市場變大，家數會增加，不會停在比較小那一國的 6 家。' }
        ],
        explain: '整合後的家數會比任何一國原本的多，但比兩國相加的少：有些廠商退出，留下來的每家都做得更大（250,000 輛），價格降到 8,000 美元。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
