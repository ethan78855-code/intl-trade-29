/* 第 18 關：國內市場失靈與次佳理論（Ch10 Q8） */
(function () {
  'use strict';

  var GM = window.GM;
  var $ = GM.$;

  /* 全頁共用的例子（為了說明而舉的數字）：
     供給 P = Q，需求 P = 10 − Q，世界價格 3，所以自由貿易時 S¹ = 3、D¹ = 7。
     邊際社會利益 MSB(Q) = m × (1 − (Q − 3) / 8)，m 是在 S¹ 那一單位的額外社會利益。
     關稅 t：生產扭曲 a = t²/2，消費扭曲 b = t²/2，額外社會利益 c = m × (t − t²/16)。 */
  var PW = 3, S1 = 3, D1 = 7;
  function msb(m, q) { return m * (1 - (q - S1) / 8); }
  function areaC(m, t) { return m * (t - t * t / 16); }
  function tri(t) { return t * t / 2; }
  function n2(v) { return GM.num(v, 2); }

  /* ───── 圖 1：六種市場失靈 ───── */
  (function fig1() {
    if (!$('#f1-sorter')) return;
    GM.sorter('#f1-sorter', {
      bins: [
        { id: 'labor', label: '勞動市場' },
        { id: 'capital', label: '資本市場' },
        { id: 'inst', label: '制度環境' },
        { id: 'pos', label: '正的外部性' },
        { id: 'neg', label: '負的外部性' },
        { id: 'info', label: '資訊不對稱' }
      ],
      items: [
        { text: 'environmental costs for society caused by private production, but for which private firms do not fully pay', lang: 'en', bin: 'neg',
          why: '社會承擔了環境成本，廠商卻沒有全額付錢，是 <span lang="en">Negative externality</span>。' },
        { text: 'Persistently high underemployment of workers', lang: 'en', bin: 'labor',
          why: '主角是 <span lang="en">workers</span>。工資不調整，找不到足夠工作的人一直都在，是 <span lang="en">Labor market failure</span>。' },
        { text: 'sellers that are not well informed about the (opportunity) cost of production or buyers that are not well informed about value from consumption', lang: 'en', bin: 'info',
          why: '買賣雙方有人不清楚成本或價值，是 <span lang="en">Asymmetric information</span>。2025 期末考第 3 題考的就是這一句。' },
        { text: 'Property rights not well defined or well enforced', lang: 'en', bin: 'inst',
          why: '財產權屬於制度，是 <span lang="en">Institutional environment failure</span>。' },
        { text: 'technological benefits for society discovered through private production, but from which private firms cannot fully profit', lang: 'en', bin: 'pos',
          why: '社會得到技術上的好處，廠商卻賺不到全部，是 <span lang="en">Positive externality</span>。晶片廠的例子就是這一種。' },
        { text: 'Persistently high underutilization of structures, equipment, and other forms of capital', lang: 'en', bin: 'capital',
          why: '閒置的是廠房和設備，是 <span lang="en">Capital market failure</span>。' }
      ]
    });
  })();

  /* ───── 圖 2：課本 Figure 10-3，一步一步看 ───── */
  (function fig2() {
    if (!$('#fig2')) return;
    var M = 1.6, T = 1, step = 0;
    var msbHost = $('#f2-msb');

    var mk = GM.market('#f2-mkt', {
      demand: { a: 10, b: 1 }, supply: { c: 0, d: 1 }, pw: PW, t: 0, policy: 'tariff',
      x: [1.5, 8.5], y: [1, 7], h: 350, hCompact: 280, padCompact: { l: 52 },
      show: [], letterNames: { b: 'a', d: 'b' }, labels: { p1: 'P_{W}+t' },
      aria: '課本 Figure 10-3 的上半張：供給和需求、世界價格、加了關稅的國內價格，以及生產扭曲 a 和消費扭曲 b 兩個三角形'
    });

    var pl = GM.plot(msbHost, {
      x: [1.5, 8.5], y: [0, 2.4], h: 230, hCompact: 200, padCompact: { l: 52 },
      xLabel: '數量 Q', yLabel: '金額',
      aria: '課本 Figure 10-3 的下半張：往右下走的邊際社會利益線，產量從 S1 增加到 S2，線下的面積是 c',
      draw: function (c) {
        var s2 = S1 + T;
        if (step >= 3) {
          c.area([[S1, 0], [S1, msb(M, S1)], [s2, msb(M, s2)], [s2, 0]], 'p-f-go');
          c.letter((S1 + s2) / 2, msb(M, (S1 + s2) / 2) / 2, 'c');
        }
        c.line(1.5, msb(M, 1.5), 8.5, msb(M, 8.5), 'p-go');
        c.vguide(S1, msb(M, S1));
        c.dot(S1, msb(M, S1), 'p-dot--go');
        c.xTick(S1, 'S^{1}');
        if (step >= 1) {
          c.vguide(s2, msb(M, s2));
          c.dot(s2, msb(M, s2), 'p-dot--go');
          c.xTick(s2, 'S^{2}');
        }
        /* 標籤放在線的上方：線往右下走，所以只要左端高過線，整段都不會壓到 */
        var lx = c.compact ? 4.9 : 5.2;
        c.label(lx, msb(M, lx), '邊際社會利益', { dy: c.compact ? -14 : -34, cls: 'p-lab--go' });
        if (!c.compact) c.label(lx, msb(M, lx), 'Marginal social benefit', { dy: -13, cls: 'p-lab--en' });
      }
    });

    GM.steps('#fig2', {
      onStep: function (i) {
        step = i;
        mk.set({ t: i === 0 ? 0 : T, show: i >= 2 ? ['b', 'd'] : [] });
        msbHost.classList.toggle('is-off', i < 3);
        pl.redraw();
      }
    });
  })();

  /* ───── 圖 3：c 和 a + b 比大小 ───── */
  (function fig3() {
    if (!$('#fig3')) return;
    var m = 1.6, t = 1, rng = null, pl = null;
    var bars = GM.bars('#f3-bars', { signed: true, digits: 2 });
    var note = $('#f3-note'), out = $('#f3-to');

    function paint() {
      var c = areaC(m, t), ab = 2 * tri(t), net = c - ab;
      out.textContent = n2(t);
      bars.set([
        { label: 'c', note: '額外的社會利益', value: c },
        { label: 'a + b', note: '關稅的效率損失', value: -ab },
        { label: '整體福利', note: 'c − (a + b)', value: net, total: true }
      ], 4);
      var html, tone = '';
      if (t === 0) {
        html = '關稅是 0，就是自由貿易。三塊面積都是 0。';
      } else if (m === 0) {
        html = '沒有市場失靈，就沒有 c。關稅 ' + n2(t) + ' 只留下損失 a + b = <b>' + n2(ab) + '</b>，這是第 16 關的結論。';
        tone = 'is-stop';
      } else if (net > 1e-9) {
        html = '關稅 ' + n2(t) + '：c = ' + n2(c) + '，比 a + b = ' + n2(ab) + ' 大，整體福利<b>上升 ' + n2(net) + '</b>。';
        tone = 'is-go';
      } else if (net < -1e-9) {
        html = '關稅 ' + n2(t) + '：a + b = ' + n2(ab) + '，已經超過 c = ' + n2(c) + '，整體福利<b>下降 ' + n2(-net) + '</b>。關稅太高了。';
        tone = 'is-stop';
      } else {
        html = '關稅 ' + n2(t) + '：c 和 a + b 剛好一樣大，福利和自由貿易時相同。';
      }
      note.className = 'fig__note' + (tone ? ' ' + tone : '');
      note.innerHTML = html;
      if (pl) pl.redraw();
    }

    pl = GM.plot('#f3-chart', {
      x: [0, 2.6], y: [0, 4.4], h: 380, hCompact: 320,
      xLabel: '每單位關稅 t', yLabel: '面積大小',
      xTicks: [0, 0.5, 1, 1.5, 2], yTicks: [1, 2, 3, 4],
      aria: function () {
        return '橫軸是每單位關稅，縱軸是面積大小。紅線是效率損失 a + b，綠線是額外的社會利益 c。目前關稅 ' + n2(t) +
          '，c 是 ' + n2(areaC(m, t)) + '，a + b 是 ' + n2(2 * tri(t)) + '。';
      },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(2, Math.round(x / 0.25) * 0.25));
        if (v !== t && rng) rng.set(v);
      },
      draw: function (c) {
        var lo = 2 * tri(t), hi = areaC(m, t);
        c.fn(function (x) { return x * x; }, 0, 2, 'p-stop', 48);
        c.fn(function (x) { return areaC(m, x); }, 0, 2, 'p-go', 48);
        c.label(2, 4, 'a + b', { dx: 14, dy: 5, cls: 'p-lab--stop' });
        c.label(2, areaC(m, 2), 'c', { dx: 14, dy: 5, cls: 'p-lab--go' });
        if (t > 0) {
          c.vguide(t, Math.max(lo, hi));
          c.line(t, lo, t, hi, 'p-main ' + (hi >= lo ? 'p-go' : 'p-stop'));
        }
        c.dot(t, lo, 'p-dot--stop');
        c.dot(t, hi, 'p-dot--go');
      }
    });

    rng = GM.range('#f3-t', function (v) { t = v; paint(); });
    GM.segment($('#f3-m'), function (b) { m = +b.dataset.m; paint(); });
  })();

  /* ───── 圖 4：關稅和生產補貼 ───── */
  (function fig4() {
    if (!$('#fig4')) return;
    var M = 1.6, T = 1, mode = 'tariff';
    var bars = GM.bars('#f4-bars', { signed: true, digits: 2 });
    var note = $('#f4-note');

    var pl = GM.plot('#f4-chart', {
      x: [1.5, 8.5], y: [1, 7], h: 380, hCompact: 300, padCompact: { l: 52 },
      xLabel: '數量 Q', yLabel: '價格 P',
      aria: function () {
        return mode === 'tariff'
          ? '供給和需求圖。關稅讓廠商和消費者面對的價格都從 PW 漲到 PW 加 t，生產從 S1 增加到 S2，消費從 D1 減少到 D2，有生產扭曲 a 和消費扭曲 b 兩個三角形。'
          : '供給和需求圖。生產補貼只讓廠商拿到的價格變成 PW 加 s，生產從 S1 增加到 S2，消費者照樣付 PW，消費停在 D1，只有生產扭曲 a 一個三角形。';
      },
      draw: function (c) {
        var sub = mode === 'subsidy';
        var p1 = PW + T, s2 = S1 + T, d2 = D1 - T;
        c.area([[S1, PW], [s2, p1], [s2, PW]], 'p-f-stop');
        if (!sub) c.area([[d2, PW], [d2, p1], [D1, PW]], 'p-f-stop');

        c.line(3, 7, 9, 1, 'p-d');
        c.line(1, 1, 7, 7, 'p-s');
        c.label(7, 7, 'S', { dx: c.compact ? -24 : 10, dy: c.compact ? 4 : 16, cls: 'p-curve-s' });
        c.label(8.5, 1.5, 'D', { dx: c.compact ? -2 : 8, dy: c.compact ? -14 : -8, cls: 'p-curve-d' });

        c.hguide(PW, D1, 'p-g-world');
        c.hguide(p1, sub ? s2 : d2, 'p-g-home');
        c.vguide(S1, PW); c.vguide(s2, p1); c.vguide(D1, PW);
        if (!sub) c.vguide(d2, p1);

        c.yTick(PW, 'P_{W}');
        c.yTick(p1, sub ? 'P_{W}+s' : 'P_{W}+t', { cls: 'p-tick--hot' });
        c.xTick(S1, 'S^{1}'); c.xTick(s2, 'S^{2}'); c.xTick(D1, 'D^{1}');
        if (!sub) c.xTick(d2, 'D^{2}');

        c.letter((S1 + 2 * s2) / 3, (2 * PW + p1) / 3, 'a');
        if (!sub) c.letter((2 * d2 + D1) / 3, (2 * PW + p1) / 3, 'b');

        if (sub) {
          c.label(1.5, p1, c.compact ? '廠商拿到的' : '廠商拿到的價格', { dx: 8, dy: -9, cls: 'p-lab--box' });
          c.label(4.25, PW, c.compact ? '消費者照付 P_{W}' : '消費者照樣付 P_{W}', { dx: 4, dy: -9, cls: 'p-lab--mist' });
        } else {
          c.label(1.5, p1, c.compact ? '國內價格' : '廠商、消費者同一個價格', { dx: 8, dy: -9, cls: 'p-lab--box' });
        }
      }
    });

    function paint() {
      var sub = mode === 'subsidy';
      var c = areaC(M, T), a = tri(T), b = sub ? 0 : tri(T), net = c - a - b;
      bars.set([
        { label: 'c', note: '額外的社會利益', value: c },
        { label: 'a', note: '生產扭曲', value: -a },
        { label: 'b', note: '消費扭曲', value: -b },
        { label: '整體福利', note: sub ? 'c − a' : 'c − (a + b)', value: net, total: true }
      ], 2);
      note.innerHTML = sub
        ? '補貼只讓廠商拿到的價格變高。產量一樣增加，c 和 a 都沒變。消費者照樣付世界價格，沒有 b。整體福利<b>上升 ' + n2(net) + '</b>。'
        : '關稅把國內價格整個墊高。廠商多生產，得到 c、付出 a。消費者也被迫少買，多了一塊 b。整體福利<b>上升 ' + n2(net) + '</b>。';
      pl.redraw();
    }

    GM.segment($('#f4-seg'), function (b) { mode = b.dataset.v; paint(); });
    paint();
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    GM.morph('#fig5', {
      verdict: function (s) {
        var against = s.side === 'against';
        if (s.th === 'the second best') {
          if (against) return { ok: true, text: '市場失靈讓關稅有可能提高福利，所以它是反對自由貿易的理由。它靠的是「修不了源頭，就在別的市場干預」，所以屬於次佳理論。這就是圈題的答案。' };
          return { ok: false, text: '後半句對，前半句站錯邊。這個論點說關稅可能比自由貿易好，所以是 a case against free trade。2025 期末考第 16 題問哪一個不是支持自由貿易的理由，答案就是 the second best theory。' };
        }
        if (s.th === 'the optimum, or first-best') {
          if (against) return { ok: false, text: '前半句對，後半句把兩個詞對調了。First-best 是直接對準源頭的國內政策，例如補貼生產。關稅繞了一圈，還多出消費扭曲，只能算 second best。' };
          return { ok: false, text: '兩個地方都錯。它是反對自由貿易的理由，而且屬於次佳理論。First-best 指的是直接修正市場失靈的國內政策，不是關稅。' };
        }
        if (against) return { ok: false, text: '前半句對，後半句錯。The efficiency case for free trade 是支持自由貿易的理由（第 16 關），它假設市場運作良好。國內市場失靈論點正是在挑戰這個假設，兩個站在對面。' };
        return { ok: false, text: 'The efficiency case 的確是支持自由貿易的理由，但它是另一個論點。國內市場失靈論點是反對自由貿易的理由，這句話把辯論的兩邊混在一起了。' };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '18',
    code: 'CH10 Q08',
    questions: [
      {
        id: 'ch10-ex08', kind: 'circled', source: '老師圈題 Ch10 第 8 題',
        en: 'The domestic market failure argument is a particular case of the theory of',
        zh: '國內市場失靈論點，是下列哪一個理論的特例？',
        back: { href: '#a3', label: 'A3 次佳理論' },
        options: [
          { en: 'the optimum, or first-best.', zh: '最適，也就是最佳。', why: 'First-best 是直接對準源頭的國內政策，例如補貼生產。用關稅處理市場失靈繞了一圈，還多出消費扭曲，不是最佳。' },
          { en: 'the second best.', zh: '次佳。', why: '直接修正市場失靈做不到時，在另一個市場干預可能提高福利。投影片說這個論點是 <span lang="en">theory of the second best</span> 的一個例子。', correct: true },
          { en: 'the third best.', zh: '第三佳。', why: '課本沒有這個理論，是順著 first、second 往下編的選項。' },
          { en: 'the sufficing principle.', zh: '夠用就好原則。', why: '課本這一章沒有這個名詞，和市場失靈的推理無關。' },
          { en: 'the efficiency case for free trade.', zh: '支持自由貿易的效率論點。', why: '效率論點是支持自由貿易的理由，而且假設市場運作良好。國內市場失靈論點站在它的對面。' }
        ],
        explain: '題目的 <span lang="en">a particular case of</span> 就是投影片的 <span lang="en">an example of a more general argument</span>。關稅沒有修好失靈的市場，只是在另一個市場用扭曲去抵銷，所以叫 <span lang="en">second best</span>。看到 <span lang="en">first-best</span> 要想到的是國內政策，不是關稅。'
      },
      {
        id: 'f25-mc03', kind: 'exam', source: '2025 期末考第 3 題', twist: '換問題',
        en: 'Based on the types of market failures, the conditions that sellers are not well informed about the cost of production or buyers are not well informed about value from consumption is ________',
        zh: '依照市場失靈的種類，賣方不清楚生產成本，或買方不清楚消費能得到的價值，這種情況是 ________',
        back: { href: '#a1', label: 'A1 六種市場失靈' },
        options: [
          { en: 'Institutional environment failure.', zh: '制度環境失靈。', why: '制度環境失靈講的是財產權沒有界定清楚或沒有確實執行，關鍵字是 <span lang="en">property rights</span>。' },
          { en: 'Negative externality.', zh: '負的外部性。', why: '負的外部性是生產造成環境成本，廠商卻沒有全額負擔，關鍵字是 <span lang="en">environmental costs</span>。' },
          { en: 'Positive externality.', zh: '正的外部性。', why: '正的外部性是生產帶來技術上的好處，廠商卻賺不到全部，關鍵字是 <span lang="en">technological benefits</span>。' },
          { en: 'Asymmetric information.', zh: '資訊不對稱。', why: '買賣雙方有人不清楚成本或價值，也就是 <span lang="en">not well informed</span>，這是資訊不對稱。', correct: true },
          { en: 'Capital market failure.', zh: '資本市場失靈。', why: '資本市場失靈是廠房、設備等資本長期閒置，價格不調整。' }
        ],
        explain: '這一句是投影片六種市場失靈裡最後一種的描述。抓 <span lang="en">not well informed</span> 這幾個字，講的是資訊，所以是 <span lang="en">asymmetric information</span>。'
      },
      {
        id: 'l18-own1', kind: 'own', source: '自編變化題', twist: '換主角',
        en: 'Economists supporting free trade argue that a domestic market failure should be corrected by',
        zh: '支持自由貿易的經濟學家主張，國內市場失靈應該用什麼來修正？',
        back: { href: '#b1', label: 'B1 First-best' },
        options: [
          { en: 'a tariff on imports that compete with the industry.', zh: '對和這個產業競爭的進口品課關稅。', why: '關稅是在另一個市場繞路，還多出消費扭曲。投影片把它歸在 <span lang="en">second-best</span>。' },
          { en: 'an import quota.', zh: '進口配額。', why: '配額和關稅一樣是貿易政策，沒有對準失靈的那個市場。' },
          { en: 'a domestic policy aimed directly at the source of the problem.', zh: '直接對準問題源頭的國內政策。', why: '這就是投影片對 <span lang="en">first-best policy</span> 的說法，例如補貼勞動成本或補貼生產。', correct: true },
          { en: 'an export subsidy.', zh: '出口補貼。', why: '出口補貼也是貿易政策，同樣沒有對準源頭。' },
          { en: 'a voluntary export restraint.', zh: '自願出口設限。', why: '自願出口設限是要外國少賣，同樣是貿易政策。' }
        ],
        explain: '圈題問的是關稅屬於哪個理論，這一題倒過來問最佳的做法是什麼。A、B、D、E 全是貿易政策，只有 C 是直接對準源頭的國內政策。'
      },
      {
        id: 'l18-own2', kind: 'own', source: '自編變化題', twist: '換說法',
        en: 'With a market failure, the economic efficiency loss calculations for a tariff are misleading because marginal social benefit is not accurately measured by',
        zh: '有市場失靈時，關稅的經濟效率損失計算會誤導人，因為邊際社會利益沒辦法被什麼準確衡量？',
        back: { href: '#a2', label: 'A2 生產者剩餘沒算到的好處' },
        options: [
          { en: 'the tariff revenue collected by the government.', zh: '政府收到的關稅收入。', why: '關稅收入是政府收到的錢，本來就不是用來衡量多生產帶給社會多少好處。' },
          { en: 'the producer surplus of private firms.', zh: '私人廠商的生產者剩餘。', why: '廠商只把自己賺到的算進去。流到社會的好處不在生產者剩餘裡，所以算出來的損失少算了一塊。', correct: true },
          { en: 'the terms of trade gain.', zh: '貿易條件利得。', why: '貿易條件利得是大國壓低進口價格得到的好處（第 17 關），和市場失靈是兩個不同的論點。' },
          { en: 'the quota rents.', zh: '配額租。', why: '配額租是拿到進口許可的人賺的價差，和多生產的社會利益無關。' }
        ],
        explain: '這是投影片的原句改成的題目。算關稅損失時，生產這一邊的好處是用 <span lang="en">producer surplus</span> 量的。有市場失靈時它量不準，少掉的那一塊就是 Figure 10-3 的 c。'
      },
      {
        id: 'l18-own3', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'Which of the following is a case against free trade?',
        zh: '下列哪一個是反對自由貿易的理由？',
        back: { href: '#b3', label: 'B3 這個論點站在哪一邊' },
        options: [
          { en: 'Free trade allows firms or industry to take advantage of economies of scale.', zh: '自由貿易讓廠商或產業可以利用規模經濟。', why: '規模經濟是支持自由貿易的理由。保護會讓太多廠商擠進市場，每一家的規模都太小。' },
          { en: 'Free trade avoids the loss of resources through rent seeking.', zh: '自由貿易避免尋租造成的資源浪費。', why: '避免尋租是支持自由貿易的理由。有配額的時候，大家會花時間和資源去搶配額的權利。' },
          { en: 'Free trade provides competition and opportunities for innovation.', zh: '自由貿易帶來競爭和創新的機會。', why: '競爭和創新的機會也叫動態利益（<span lang="en">dynamic benefits</span>），是支持自由貿易的理由。' },
          { en: 'Domestic market failures may exist that cause free trade to be a suboptimal policy.', zh: '國內可能有市場失靈，讓自由貿易不是最好的政策。', why: '有市場失靈時，關稅可能是次佳的辦法。這是反對自由貿易的理由，也就是這一關的主角。', correct: true },
          { en: 'Free trade is the best feasible political policy.', zh: '自由貿易是政治上做得到的最好政策。', why: '這是支持自由貿易的政治論點：偏離自由貿易的政策很容易被政治團體操縱。' }
        ],
        explain: '2025 期末考第 16 題問的是哪一個「不是」支持自由貿易的理由，答案是 <span lang="en">the second best theory</span>。這一題把它倒回來問。A、B、C、E 都是支持的理由，只有 D 站在反對那一邊。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
