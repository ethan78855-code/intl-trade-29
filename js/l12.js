/* 第 12 關：大國關稅的福利（Ch9 圈題第 10 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;

  /* 這一關共用的市場：需求 P = 10 − Q，供給 P = Q，世界價格 3 */
  var DEM = { a: 10, b: 1 }, SUP = { c: 0, d: 1 }, PW = 3;

  /* ───── 圖 1：消費者剩餘與生產者剩餘 ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;
    var p = 3, pl = null, rg = null;

    pl = GM.plot(host, {
      x: [0, 10], y: [0, 10],
      xLabel: '數量 Q', yLabel: '價格 P',
      xTicks: [2, 4, 6, 8, 10], xTicksCompact: [5, 10], yTicks: [2, 4, 6, 8, 10], yTicksCompact: [5, 10],
      aria: '需求 P = 10 − Q 與供給 P = Q。價格線以上、需求曲線以下是消費者剩餘；價格線以下、供給曲線以上是生產者剩餘。',
      onDrag: function (x, y) {
        var v = Math.max(1, Math.min(5, Math.round(y * 2) / 2));
        if (v !== p && rg) rg.set(v);
      },
      draw: function (c) {
        var qd = 10 - p, qs = p;
        c.area([[0, 10], [0, p], [qd, p]], 'p-f-box');
        c.area([[0, 0], [0, p], [qs, p]], 'p-f-mist');
        c.line(0, 10, 10, 0, 'p-d');
        c.line(0, 0, 10, 10, 'p-s');
        c.hguide(p, qd, 'p-g-home');
        c.vguide(qs, p); c.vguide(qd, p);
        c.dot(qs, p); c.dot(qd, p);
        c.label(qd / 3, (10 + 2 * p) / 3, 'CS', { anchor: 'middle', dy: 6, cls: 'p-lab--big' });
        if (p >= 2.5) c.label(p / 3, 2 * p / 3, 'PS', { anchor: 'middle', dy: 6, cls: 'p-lab--big' });
        if (qd - qs > 0.01) {
          c.label(5, p, '進口 ' + num(qd - qs), { anchor: 'middle', dy: -12, cls: 'p-lab--box' });
        } else {
          c.label(5, p, '不需要進口', { anchor: 'start', dx: 14, dy: -12, cls: 'p-lab--box' });
        }
        c.label(9.2, 0.8, 'D', { anchor: 'middle', dy: -10, cls: 'p-curve-d' });
        c.label(9.2, 9.2, 'S', { anchor: 'end', dx: -12, dy: 4, cls: 'p-curve-s' });
      }
    });

    rg = GM.range('#f1-p', function (v) {
      p = v;
      if (pl) pl.redraw();
      var cs = (10 - p) * (10 - p) / 2, ps = p * p / 2;
      $('#f1-po').textContent = num(p);
      $('#f1-cs').textContent = num(cs);
      $('#f1-ps').textContent = num(ps);
      $('#f1-m').textContent = num(10 - 2 * p);
      $('#f1-sum').textContent = num(cs + ps);
    });
  })();

  /* 手機版圖比較窄，三角形 b、d 太小時工具不會標字，這裡補上（價差太小就不標） */
  function smallLetters(holder) {
    return function (c, r) {
      var mk = holder.mk;
      if (!c.compact || !mk || r.p1 - r.p0 < 0.99) return;
      var st = mk.state;
      var on = function (k) { return !st.show || st.show.indexOf(k) >= 0; };
      var dim = function (k) { return st.hi && st.hi.indexOf(k) < 0 ? ' is-dim' : ''; };
      var y = (2 * r.p0 + r.p1) / 3;
      if (on('b')) c.letter((2 * r.qs1 + r.qs0) / 3, y, 'b', dim('b'));
      if (on('d')) c.letter((2 * r.qd1 + r.qd0) / 3, y, 'd', dim('d'));
    };
  }

  /* ───── 圖 2：Figure 9-9 一步一步看 ───── */
  (function fig2() {
    var host = $('#f2-chart');
    if (!host) return;
    var holder = {};
    var mk = GM.market(host, {
      demand: DEM, supply: SUP, pw: PW, policy: 'tariff', t: 0, large: true, pass: 0.5,
      x: [0, 10], y: [0, 8], show: [],
      aria: '課本 Figure 9-9：大國課關稅後，國內價格升到 PT，外國價格降到 PT*，面積 a、b、c、d、e',
      after: smallLetters(holder)
    });
    holder.mk = mk;
    var note = $('#f2-note');
    var STEP = [
      { t: 0, show: [] },
      { t: 2, show: [] },
      { t: 2, show: ['a', 'b', 'c', 'd'] },
      { t: 2, show: ['a'] },
      { t: 2, show: ['c', 'e'] },
      { t: 2, show: ['b', 'd', 'e'] }
    ];

    GM.steps('#fig2', {
      onStep: function (i) {
        var r = mk.set(STEP[i]), A = r.areas;
        var txt;
        if (i === 0) {
          txt = '價格 ' + num(r.p0) + '，國內生產 ' + num(r.qs0) + '、消費 ' + num(r.qd0) + '，進口 <b>' + num(r.m0) + '</b>。';
        } else if (i === 1) {
          txt = '國內價格 ' + num(r.p0) + ' → <b>' + num(r.p1) + '</b>，外國價格 ' + num(r.p0) + ' → <b>' + num(r.pf) + '</b>，相差剛好是關稅 ' + num(r.t) + '。進口 ' + num(r.m0) + ' → <b>' + num(r.m1) + '</b>。';
        } else if (i === 2) {
          txt = '消費者剩餘少了 a + b + c + d = ' + num(A.a) + ' + ' + num(A.b) + ' + ' + num(A.c) + ' + ' + num(A.d) + ' = <b>' + num(-r.dCS) + '</b>。';
        } else if (i === 3) {
          txt = '生產者剩餘多了 a = <b>' + num(r.dPS) + '</b>。比消費者少掉的 ' + num(-r.dCS) + ' 小得多。';
        } else if (i === 4) {
          txt = '政府收到 c + e = ' + num(A.c) + ' + ' + num(A.e) + ' = <b>' + num(r.gov) + '</b>，也就是關稅 ' + num(r.t) + ' × 進口 ' + num(r.m1) + '。';
        } else {
          txt = '淨效果 e − (b + d) = ' + num(A.e) + ' − (' + num(A.b) + ' + ' + num(A.d) + ') = <b>' + (r.dW > 0 ? '+' : '') + num(r.dW) + '</b>，這個例子的福利上升。';
        }
        note.innerHTML = txt;
        note.classList.toggle('is-go', i === 5);
      }
    });
  })();

  /* ───── 圖 3：小國和大國，關稅滑桿＋福利橫條 ───── */
  (function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var bars = GM.bars('#f3-bars', { signed: true });
    var holder = {};
    var mk = GM.market(host, {
      demand: DEM, supply: SUP, pw: PW, policy: 'tariff', t: 2, large: true, pass: 0.5,
      numbers: true, x: [0, 10], y: [0, 8],
      aria: '供需圖：可以切換小國和大國、調整關稅，面積 a、b、c、d、e 跟著變',
      after: smallLetters(holder)
    });
    holder.mk = mk;
    mk.plot.redraw();
    var note = $('#f3-note');

    function paint() {
      var r = mk.calc(), A = r.areas;
      bars.set([
        { label: '消費者剩餘', note: '−(a+b+c+d)', value: r.dCS },
        { label: '生產者剩餘', note: '+a', value: r.dPS },
        { label: '政府收入', note: r.large ? '+(c+e)' : '+c', value: r.gov },
        { label: '整體福利', note: r.large ? 'e−(b+d)' : '−(b+d)', value: r.dW, total: true }
      ], 12);
      $('#f3-to').textContent = num(r.tAsked);
      var s;
      if (r.t <= 0) {
        s = '沒有關稅，價格就是世界價格 ' + num(r.p0) + '，沒有任何面積。';
        note.className = 'fig__note';
      } else {
        s = '國內價格 <b>' + num(r.p1) + '</b>，外國價格 <b>' + num(r.pf) + '</b>，進口 ' + num(r.m0) + ' → ' + num(r.m1) + '。';
        if (r.prohibitive) s += '關稅已經高到沒有進口（禁止性關稅），再加也一樣。';
        if (r.large) {
          s += 'e = ' + num(A.e, 2) + '，b + d = ' + num(A.b + A.d, 2) + '，' + (A.e > A.b + A.d + 1e-9 ? 'e 比較大，福利<b>上升</b>。' : (Math.abs(A.e - A.b - A.d) < 1e-9 ? '兩者相等，福利不變。' : 'e 比較小，福利<b>下降</b>。'));
        } else {
          s += '小國沒有 e，b + d = ' + num(A.b + A.d, 2) + '，福利<b>下降</b>。';
        }
        note.className = 'fig__note ' + (r.dW > 1e-9 ? 'is-go' : 'is-stop');
      }
      note.innerHTML = s;
    }
    GM.range('#f3-t', function (v) { mk.set({ t: v }); paint(); });
    GM.segment($('#f3-size'), function (b) { mk.set({ large: b.dataset.v === 'large' }); paint(); });
    GM.segment($('#f3-hi'), function (b) { mk.set({ hi: b.dataset.v ? b.dataset.v.split('') : null }); });
  })();

  /* ───── 圖 4：面積和名稱的配對 ───── */
  (function fig4() {
    if (!$('#f4')) return;
    GM.sorter('#f4', {
      bins: [{ id: 'a', label: 'a' }, { id: 'b', label: 'b' }, { id: 'c', label: 'c' }, { id: 'd', label: 'd' }, { id: 'e', label: 'e' }],
      items: [
        { text: 'Production distortion', lang: 'en', bin: 'b', why: '國內廠商從 S¹ 多做到 S²，成本高於世界價格，多花的就是三角形 b。' },
        { text: 'Terms of trade (TOT) gain', lang: 'en', bin: 'e', why: '外國價格從 P<sub>W</sub> 降到 P<sub>T</sub>*，乘上課稅後的進口量，是 P<sub>W</sub> 以下的長方形 e。' },
        { text: 'Consumption distortion', lang: 'en', bin: 'd', why: '消費者從 D¹ 少買到 D²，少掉的好處是右邊的三角形 d。' },
        { text: 'Consumers consume too little', lang: 'en', bin: 'd', why: '這是消費扭曲的白話說法，對應 d。' },
        { text: 'The part of tariff revenue that comes out of consumer surplus', lang: 'en', bin: 'c', why: '政府收入 c + e 裡，c 在 P<sub>W</sub> 以上，是國內價格漲上去的部分，由國內消費者付。' },
        { text: 'Producers produce too much', lang: 'en', bin: 'b', why: '這是生產扭曲的白話說法，對應 b。' }
      ]
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    GM.morph('#fig5', {
      verdict: function (s) {
        var small = s.size === 'small';
        var dist = s.loss === 'efficiency loss';
        var pre = small ? '而且小國壓不動世界價格，根本沒有 e，課關稅福利一定下降。' : '';
        if (s.gain === 'TOT gain' && dist) {
          if (!small) return { ok: true, text: '這就是圈題的正確答案。淨效果是 e − (b + d)：貿易條件利得 e 大於生產扭曲 b 加消費扭曲 d，福利就上升。' };
          return { ok: false, title: '小國用不到這個條件', text: '小國壓不動世界價格，P<sub>T</sub>* = P<sub>W</sub>，沒有貿易條件利得（e = 0），e 永遠不會大於 b + d。小國課關稅，福利一定下降。' };
        }
        if (s.gain === 'TOT gain') {
          return { ok: false, text: '比的對象太大了。消費者失去的 a + b + c + d 裡，a 給了生產者、c 給了政府，都還留在國內。e 只需要大於沒有人拿到的 b + d。' + pre };
        }
        if (s.gain === 'tariff revenue' && dist) {
          return { ok: false, text: '關稅收入是 c + e，其中 c 本來就是消費者的錢，只是轉到政府手上。拿 c + e 去比 b + d，等於把 c 當成全國多賺的。能拿來比的只有 e。' + pre };
        }
        if (s.gain === 'tariff revenue') {
          return { ok: false, text: 'c + e 大於 a + b + c + d，化簡後是 e 大於 a + b + d，多扣了生產者拿到的 a。生產者也是本國人，算全國福利時 a 會抵銷。' + pre };
        }
        if (dist) {
          return { ok: false, text: '生產者得到的 a 是從消費者轉過去的，全國加總時抵銷，不是多出來的好處。和 b + d 比的只能是 e。' + pre };
        }
        return { ok: false, text: 'a 本身就是消費者損失 a + b + c + d 的一部分，不可能比它大。這樣比也漏掉了政府收入 c + e。' + pre };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '12',
    code: 'CH09 Q10',
    questions: [
      {
        id: 'ch9-ex10', kind: 'circled', source: '老師圈題 Ch9 第 10 題',
        en: 'Should the home country be "large" relative to its trade partners, its imposition of a tariff on imports would lead to an increase in domestic welfare if the terms of the trade rectangle exceed the sum of the',
        zh: '如果本國相對於貿易夥伴是「大國」，那麼當貿易條件那塊長方形大於下列兩者的總和時，本國課進口關稅會讓國內福利增加：',
        back: { href: '#a3', label: 'A3 e 是大國才有的那一塊' },
        options: [
          { en: 'production distortion effect plus consumption distortion effect.', zh: '生產扭曲效果加上消費扭曲效果。', why: '生產扭曲是三角形 b，消費扭曲是三角形 d。淨效果是 e − (b + d)，所以 e 大於 b + d 時福利上升。', correct: true },
          { en: 'protective effect plus revenue effect.', zh: '保護效果加上收入效果。', why: '收入是 c + e，本身就含有 e，而 c 只是消費者轉給政府的錢，不是淨損失。' },
          { en: 'consumption effect plus redistribution effect.', zh: '消費效果加上重分配效果。', why: '重分配指 a 這類從消費者轉給生產者的錢，全國加總時抵銷，不是要拿來和 e 比的損失。' },
          { en: 'revenue effect plus redistribution effect.', zh: '收入效果加上重分配效果。', why: '收入（c + e）和重分配（a）都是在國內換口袋，或本身就含 e，兩個都不是淨損失。' },
          { en: 'terms of trade gain.', zh: '貿易條件利得。', why: '題目說的 terms of trade rectangle 就是貿易條件利得 e 本身，自己不會超過自己。' }
        ],
        explain: '背住 Figure 9-9 的淨效果 <b>e − (b + d)</b>。e 是 <span lang="en">terms of trade gain</span>，b 是 <span lang="en">production distortion</span>，d 是 <span lang="en">consumption distortion</span>。看到選項裡有 revenue 或 redistribution，都是在國內換口袋的錢，可以先刪。'
      },
      {
        id: 'ch9-ex05', kind: 'ex', source: '老師練習題 Ch9 第 5 題', twist: '只問兩筆帳',
        en: 'In the country levying the tariff, the tariff will',
        zh: '在課關稅的國家，關稅會',
        back: { href: '#a2', label: 'A2 關稅的帳' },
        options: [
          { en: 'increase both consumer and producer surplus.', zh: '讓消費者剩餘和生產者剩餘都增加。', why: '關稅讓國內價格上漲，消費者付得更貴、買得更少，消費者剩餘一定減少。' },
          { en: 'decrease both the consumer and producer surplus.', zh: '讓消費者剩餘和生產者剩餘都減少。', why: '消費者確實受害，但生產者用更高的價格賣、賣得更多，生產者剩餘增加 a。' },
          { en: 'decrease consumer surplus but leave producers surplus unchanged.', zh: '讓消費者剩餘減少，但生產者剩餘不變。', why: '前半對，後半錯。國內價格漲了，生產者剩餘增加 a，不會不變。' },
          { en: 'increase consumer surplus and decrease producer surplus.', zh: '讓消費者剩餘增加、生產者剩餘減少。', why: '方向完全相反。這是價格下跌時的結果，例如從不貿易走到自由貿易。' },
          { en: 'decrease consumer surplus and increase producer surplus.', zh: '讓消費者剩餘減少、生產者剩餘增加。', why: '國內價格上漲：消費者剩餘少了 a + b + c + d，生產者剩餘多了 a。', correct: true }
        ],
        explain: '關稅讓課稅國的國內價格上漲。價格一漲，消費者剩餘和生產者剩餘的方向一定相反：消費者減少、生產者增加。'
      },
      {
        id: 'ch9-ex11', kind: 'ex', source: '老師練習題 Ch9 第 11 題', twist: '換政策',
        en: 'An important difference between tariffs and quotas is that tariffs',
        zh: '關稅和配額的一個重要差別是，關稅會',
        back: { href: '#b2', label: 'B2 關稅和配額' },
        options: [
          { en: 'raise the price of the good.', zh: '提高商品的價格。', why: '有效的配額也會讓國內價格上漲，這是兩者的共同點，不是差別。' },
          { en: 'stimulate international trade.', zh: '刺激國際貿易。', why: '兩者都讓進口減少，都不會刺激貿易。' },
          { en: 'generate tax revenue for the government.', zh: '替政府帶來稅收。', why: '關稅的 c（大國再加 e）是政府收入；用配額時政府收不到錢，那一塊變成配額租，歸持有進口許可的人。', correct: true },
          { en: 'help domestic producers.', zh: '幫助國內生產者。', why: '兩者都讓國內價格上漲，生產者都得到 a，這是共同點。' },
          { en: 'are paid by foreign producers.', zh: '由外國生產者支付。', why: '小國的關稅全部由國內消費者負擔（c）；大國才讓外國負擔一部分（e）。而且這不是關稅和配額的差別。' }
        ],
        explain: '關稅和配額都把國內價格推高，差別在中間那塊長方形歸誰：關稅歸政府（<span lang="en">government revenue</span>），配額歸許可證持有人（<span lang="en">quota rents</span>）。'
      },
      {
        id: 'l12-own1', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'For a "large" country, whose imports and exports affect world prices, the welfare effect of a tariff is',
        zh: '對於進出口會影響世界價格的「大國」，關稅對福利的影響是',
        back: { href: '#a3', label: 'A3 e 是大國才有的那一塊' },
        options: [
          { en: 'always positive, because the tariff lowers the foreign price.', zh: '一定是正的，因為關稅壓低了外國的價格。', why: '外國價格下跌帶來 e，但效率損失 b + d 也還在。關稅太高時 b + d 大於 e，福利會下降。' },
          { en: 'always negative, because the tariff creates production and consumption distortions.', zh: '一定是負的，因為關稅造成生產和消費的扭曲。', why: '這是小國的結論。大國多了貿易條件利得 e，e 大於 b + d 時福利會上升。' },
          { en: 'ambiguous.', zh: '不確定。', why: '淨效果 e − (b + d) 可正可負，投影片的原句就是 the welfare effect of a tariff is ambiguous。', correct: true },
          { en: 'zero, because the tariff revenue exactly offsets the loss in consumer surplus.', zh: '是零，因為關稅收入剛好抵銷消費者剩餘的損失。', why: '消費者失去 a + b + c + d，政府只收到 c + e，生產者收到 a，三者加起來是 e − (b + d)，不會剛好是零。' },
          { en: 'the same as in a small country.', zh: '和小國一樣。', why: '小國沒有 e，福利一定下降；大國有 e，結果不確定，兩者不同。' }
        ],
        explain: '這題把圈題倒過來問：不問條件，直接問結果。大國有 e 也有 b + d，誰大不一定，所以是 <span lang="en">ambiguous</span>。'
      },
      {
        id: 'ch9-ex15', kind: 'ex', source: '老師練習題 Ch9 第 15 題', twist: '換方向',
        en: 'If an import-competing firm is the only domestic producer of a good, then a transition from autarky to free trade will ________ domestic price, ________ producer surplus, ________ consumer surplus, and ________ overall domestic national welfare.',
        zh: '如果一家和進口品競爭的廠商是這項商品唯一的國內生產者，那麼從不貿易走到自由貿易，會 ________ 國內價格、________ 生產者剩餘、________ 消費者剩餘，並 ________ 整體國家福利。',
        back: { href: '#b3', label: 'B3 從不貿易走到自由貿易' },
        options: [
          { en: 'decrease; decrease; increase; increase', zh: '降低；減少；增加；增加', why: '進口品比較便宜，開放後國內價格降到世界價格：生產者剩餘減少、消費者剩餘增加，消費者多得到的比生產者失去的多，全國福利增加。', correct: true },
          { en: 'increase; increase; increase; increase', zh: '提高；增加；增加；增加', why: 'import-competing 代表世界價格比國內低，開放後價格下跌，而且價格變動時 CS 和 PS 不會同方向。' },
          { en: 'decrease; decrease; decrease; decrease', zh: '降低；減少；減少；減少', why: '價格下跌時消費者剩餘一定增加，不會減少。' },
          { en: 'increase; increase; decrease; decrease', zh: '提高；增加；減少；減少', why: '價格方向反了，這比較像對進口課關稅的前三格，而且自由貿易不會讓全國福利下降。' },
          { en: 'increase; increase; decrease; increase', zh: '提高；增加；減少；增加', why: '進口競爭產業開放後價格是下跌，前三格的方向都錯。' }
        ],
        explain: '<span lang="en">Import-competing</span> 表示這個產業要和進口品競爭，世界價格比國內低。從 <span lang="en">autarky</span> 到 <span lang="en">free trade</span>，價格下跌：生產者受害、消費者得利，全國福利上升。國內只有一家時，它原本是獨占者，開放後只能接受世界價格，方向不變。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
