/* 第 4 關：外部規模經濟下的貿易與福利（Ch7 圈題第 9 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;

  /* 釦子（圖 1、圖 2）：數字是為了說明而舉的例子，曲線的形狀照課本 Figure 7-2、7-3、7-4。
     AC_CHINA   = 2 + 300 / (35 + Q)
     AC_US      = 4 + 300 / (40 + Q)      整條在 AC_CHINA 上面
     AC_VIETNAM = 2 + 270 / (45 + Q)      整條在 AC_CHINA 下面，Q = 0 時是 8（C0）
     一國自己的需求 P = 14 − 0.4Q；兩國加起來 P = 14 − 0.2Q
     貿易前：中國 (15, 8)、美國 (10, 10)。貿易後全部在中國：(40, 6)。如果由越南供應全世界：(45, 5)。 */
  function acC(q) { return 2 + 300 / (35 + q); }
  function acU(q) { return 4 + 300 / (40 + q); }
  function acV(q) { return 2 + 270 / (45 + q); }
  var XMAX = 56, YMAX = 14;
  function dWorld(q) { return 14 - 0.2 * q; }

  /* ───── 圖 1：開放貿易前後（Figure 7-2、7-3 合在一張） ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;
    var step = 0;
    var ARIA = [
      '貿易之前的中國：往右下走的平均成本曲線和國內需求交在 15 億顆、每顆 8 元',
      '貿易之前的美國：成本曲線比中國高，和國內需求交在 10 億顆、每顆 10 元',
      '開放貿易：中國的產量沿著曲線往右、成本下降，美國的產量往左、成本上升',
      '最後全部的釦子都在中國生產：40 億顆、每顆 6 元，比兩國貿易前的價格都低'
    ];
    var qc = $('#f1-qc'), pc = $('#f1-pc'), qu = $('#f1-qu'), pu = $('#f1-pu');

    var pl = GM.plot(host, {
      x: [0, XMAX], y: [0, YMAX],
      xLabel: '釦子的數量（億顆）', yLabel: '價格、成本（元）',
      aria: function () { return ARIA[step]; },
      draw: function (c) {
        var open = step >= 2, done = step === 3;

        /* 需求：一國自己的 D，開放後多一條 D_WORLD */
        c.line(0, 14, 35, 0, 'l04-dem l04-dem--home' + (open ? ' p-dash' : ''));
        if (open) c.line(0, 14, XMAX, dWorld(XMAX), 'l04-dem');

        /* 成本曲線 */
        if (step >= 1) c.fn(acU, 0, XMAX, 'p-alt', 80);
        c.fn(acC, 0, XMAX, 'p-main', 80);

        /* 貿易前的兩個均衡 */
        c.hguide(8, 15); c.vguide(15, 8);
        if (step >= 1) { c.hguide(10, 10); c.vguide(10, 10); }
        if (done) { c.hguide(6, 40); c.vguide(40, 6); }

        if (step === 2) {
          c.arrow(19.5, 7, 34, 5.85);        /* 中國：沿著曲線往右下 */
          c.arrow(5.5, 11.3, 1.2, 11.95);    /* 美國：沿著曲線往左上 */
        }

        c.dot(15, 8, done ? 'l04-ghost' : '');
        if (step >= 1) c.dot(10, 10, done ? 'l04-ghost' : 'p-dot--hull');
        if (done) c.dot(40, 6, 'p-dot--go');

        /* 軸上的數字 */
        c.yTick(8, '8', done ? null : { cls: 'p-tick--hot' });
        c.xTick(15, '15');
        if (step >= 1) { c.yTick(10, '10'); c.xTick(10, '10'); }
        if (done) { c.yTick(6, '6', { cls: 'p-tick--hot' }); c.xTick(40, '40', { cls: 'p-tick--hot' }); }

        /* 曲線的名字 */
        c.label(XMAX, acC(XMAX), 'AC_{CHINA}', { anchor: 'end', dy: -12, cls: 'p-lab--box' });
        if (step >= 1) c.label(XMAX, acU(XMAX), 'AC_{US}', { anchor: 'end', dy: -12 });
        c.label(31, 1.6, 'D', { dx: 8, dy: 4, cls: 'p-lab--mist' });
        if (open) c.label(7, dWorld(7), 'D_{WORLD}', { dx: 10, dy: -4, cls: 'p-lab--mist' });
      }
    });

    GM.steps('#fig1', {
      onStep: function (i) {
        step = i;
        if (pl) pl.redraw();
        var done = i === 3;
        qc.innerHTML = (done ? 40 : 15) + '<small>億顆</small>';
        pc.innerHTML = (done ? 6 : 8) + '<small>元</small>';
        qu.innerHTML = (done ? 0 : 10) + '<small>億顆</small>';
        pu.innerHTML = (done ? 6 : 10) + '<small>元</small>';
        /* 第一步還沒講到美國，先把美國的兩格調淡 */
        qu.parentNode.style.opacity = pu.parentNode.style.opacity = i === 0 ? '.35' : '';
      }
    });
  })();

  /* ───── 圖 2：先開始的國家守得住（Figure 7-4） ───── */
  (function fig2() {
    var host = $('#f2-chart'), slider = $('#f2-q');
    if (!host || !slider) return;
    var P1 = 6, q = 0, rng = null;
    var qo = $('#f2-qo'), costEl = $('#f2-cost'), gapEl = $('#f2-gap'), gapLab = $('#f2-gaplab'), note = $('#f2-note');
    function r1(v) { return Math.round(v * 10) / 10; }

    var pl = GM.plot(host, {
      x: [0, XMAX], y: [0, YMAX],
      xLabel: '釦子的數量（億顆）', yLabel: '價格、成本（元）',
      xTicks: [10, 20, 30, 40, 50], xTicksCompact: [20, 40],
      yTicks: [2, 4, 6, 8, 10, 12],
      aria: function () {
        return '課本 Figure 7-4。中國已經做到 40 億顆，每顆賣 6 元。越南的成本曲線整條比中國低，產業規模是 ' + q +
          ' 億顆時，每顆成本大約 ' + num(acV(q), 1) + ' 元';
      },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(45, Math.round(x / 5) * 5));
        if (rng && v !== q) rng.set(v);
      },
      draw: function (c) {
        var cost = acV(q), dear = r1(cost) > P1;
        c.line(0, 14, XMAX, dWorld(XMAX), 'l04-dem');
        c.hguide(P1, 46);
        c.fn(acV, 0, XMAX, 'p-alt', 80);
        c.fn(acC, 0, XMAX, 'p-main', 80);
        if (q > 0) c.line(q, cost, q, P1, (dear ? 'p-stop' : 'p-go') + ' p-thin');
        c.dot(40, 6);
        if (q !== 45) c.dot(45, 5, 'l04-ghost');
        c.dot(q, cost, dear ? 'p-dot--stop' : 'p-dot--go');

        c.label(40, 6, '1', { dy: -14, anchor: 'middle', cls: 'p-lab--big' });
        c.label(45, 5, '2', { dy: 27, anchor: 'middle', cls: 'p-lab--big' });
        c.label(XMAX, acC(XMAX), 'AC_{CHINA}', { anchor: 'end', dy: -12, cls: 'p-lab--box' });
        c.label(27, acV(27), 'AC_{VIETNAM}', { anchor: 'middle', dy: 24 });
        c.label(7, dWorld(7), 'D_{WORLD}', { dx: 10, dy: -4, cls: 'p-lab--mist' });
      }
    });

    rng = GM.range(slider, function (v) {
      q = v;
      if (pl) pl.redraw();
      var cost = r1(acV(q)), gap = r1(Math.abs(cost - P1));
      var exact = Math.abs(acV(q) - cost) < 1e-9;
      var about = exact ? '' : '<small>約</small>';
      qo.innerHTML = q + '<small>億顆</small>';
      costEl.innerHTML = about + num(cost, 1) + '<small>元</small>';
      if (cost > P1) {
        gapLab.textContent = '越南比中國貴';
        gapEl.innerHTML = about + num(gap, 1) + '<small>元</small>';
      } else {
        gapLab.textContent = '越南比中國便宜';
        gapEl.innerHTML = about + num(gap, 1) + '<small>元</small>';
      }
      if (q === 0) {
        note.className = 'fig__note is-stop';
        note.innerHTML = '越南的釦子產業還不存在。第一家工廠開張時，每顆的成本是 <b>8 元</b>，課本叫它 <i>C</i><sub>0</sub>。中國賣 6 元，每賣一顆賠 2 元，<b>沒有人會開第一家</b>。';
      } else if (cost > P1) {
        note.className = 'fig__note is-stop';
        note.innerHTML = '假如越南的產業已經有 ' + q + ' 億顆，每顆的成本' + (exact ? '是' : '大約是') + ' <b>' + num(cost, 1) +
          ' 元</b>，還是比中國的 6 元貴。規模不夠大，一樣撐不下去。';
      } else if (q === 45) {
        note.className = 'fig__note is-go';
        note.innerHTML = '這是圖上的點 2：由越南供應全世界，45 億顆，每顆只要 <b>5 元</b>，比中國的 6 元便宜。<b>問題是它到不了這裡</b>：產業得從最左邊的 0 開始，那時候的成本是 8 元。';
      } else {
        note.className = 'fig__note is-go';
        note.innerHTML = '假如越南的產業已經有 ' + q + ' 億顆，每顆的成本' + (exact ? '是' : '大約是') + ' <b>' + num(cost, 1) +
          ' 元</b>，比中國的 6 元便宜，搶得下市場。<b>問題是它到不了這裡</b>：產業得從最左邊的 0 開始，那時候的成本是 8 元。';
      }
    });
  })();

  /* 手錶（圖 3）：數字是為了說明而舉的例子，曲線的形狀照課本 Figure 7-5。
     AC_SWISS = 4 + 160 / (20 + Q)；AC_THAI = 2 + 156 / (26 + Q)，Q = 0 時是 8（C0）
     世界需求 P = 18 − 0.2Q。瑞士供應全世界：(60, 6)，也就是 P1 = 6。
     泰國的市場占全世界 s：泰國的需求 P = 18 − (0.2 / s) Q。
     s = 40% 時泰國自己做：(26, 5)，P2 = 5 < P1。s 大約低於 21.7% 時，P2 會高過 6。 */
  function acS(q) { return 4 + 160 / (20 + q); }
  function acT(q) { return 2 + 156 / (26 + q); }
  function thaiQ(s) {
    var b = 0.2 / s, k = 16 - 26 * b;
    return (k + Math.sqrt(k * k + 1040 * b)) / (2 * b);
  }

  /* ───── 圖 3：貿易可能讓一國比不貿易還差（Figure 7-5） ───── */
  (function fig3() {
    var host = $('#f3-chart'), slider = $('#f3-s');
    if (!host || !slider) return;
    var P1 = 6, pct = 40, rng = null;
    var so = $('#f3-so'), p2El = $('#f3-p2'), gapEl = $('#f3-gap'), gapLab = $('#f3-gaplab'), note = $('#f3-note');
    function r1(v) { return Math.round(v * 10) / 10; }

    var pl = GM.plot(host, {
      x: [0, 80], y: [0, YMAX],
      xLabel: '手錶的數量（百萬支）', yLabel: '價格、成本（千元）',
      xTicks: [20, 40, 60, 80], xTicksCompact: [20, 40, 60, 80],
      yTicks: [2, 4, 6, 8, 10, 12],
      aria: function () {
        var s = pct / 100, q2 = thaiQ(s);
        return '課本 Figure 7-5。瑞士供應全世界，每支 6 千元。泰國的市場占全世界 ' + pct + '% 時，不貿易、自己做的價格大約是 ' +
          num(acT(q2), 1) + ' 千元';
      },
      onDrag: function (x) {
        var best = pct, gap = Infinity;
        for (var p = 10; p <= 50; p += 5) {
          var g = Math.abs(thaiQ(p / 100) - x);
          if (g < gap) { gap = g; best = p; }
        }
        if (rng && best !== pct) rng.set(best);
      },
      draw: function (c) {
        var s = pct / 100, q2 = thaiQ(s), p2 = acT(q2);
        var worse = r1(p2) < P1;                      /* 貿易讓泰國變差 */
        var qd = function (p) { return (18 - p) * 5 * s; };

        /* P1 和 P2 之間、泰國需求線左邊的那一塊 */
        c.area([[0, P1], [qd(P1), P1], [qd(p2), p2], [0, p2]], worse ? 'p-f-stop' : 'p-f-go');

        c.line(20, 14, 80, 2, 'l04-dem');                                   /* D_WORLD */
        c.line(20 * s, 14, 90 * s, 0, 'l04-dem l04-dem--home');             /* D_THAI */
        c.fn(acT, 0, 80, 'p-alt', 80);
        c.fn(acS, 0, 80, 'p-main', 80);
        c.hguide(P1, 60); c.vguide(60, P1);
        c.hguide(p2, q2); c.vguide(q2, p2);
        c.dot(60, P1);
        c.dot(q2, p2, 'p-dot--hull');

        c.label(60, P1, '1', { dy: -14, anchor: 'middle', cls: 'p-lab--big' });
        var tight = c.X(q2) - c.X(0) < 46;
        c.label(q2, p2, '2', tight ? { dx: 11, dy: 26, cls: 'p-lab--big' } : { dx: -11, dy: 26, anchor: 'end', cls: 'p-lab--big' });
        c.label(80, acS(80), 'AC_{SWISS}', { anchor: 'end', dy: -12, cls: 'p-lab--box' });
        c.label(50, acT(50), 'AC_{THAI}', { anchor: 'middle', dy: 24 });
        c.label(26, 12.8, 'D_{WORLD}', { dx: 10, dy: -2, cls: 'p-lab--mist' });
        c.label(83 * s, 1.4, 'D_{THAI}', { dx: 8, dy: 4, cls: 'p-lab--mist' });
      }
    });

    rng = GM.range(slider, function (v) {
      pct = v;
      if (pl) pl.redraw();
      var s = pct / 100, q2 = thaiQ(s), p2 = r1(acT(q2)), gap = r1(Math.abs(p2 - P1));
      var exact = Math.abs(acT(q2) - p2) < 1e-6;
      var about = exact ? '' : '<small>約</small>';
      var q2t = num(q2, 1);
      so.innerHTML = pct + '<small>%</small>';
      p2El.innerHTML = about + num(p2, 1) + '<small>千元</small>';
      gapEl.innerHTML = about + num(gap, 1) + '<small>千元</small>';
      if (p2 < P1) {
        gapLab.textContent = '貿易讓泰國的手錶貴了';
        note.className = 'fig__note is-stop';
        note.innerHTML = '泰國自己的市場夠大。關起門來自己做，產業可以做到' + (exact ? ' ' : '大約 ') + q2t + ' 百萬支，價格降到' +
          (exact ? ' ' : '大約 ') + '<b>' + num(p2, 1) + ' 千元</b>，比跟瑞士買的 6 千元便宜。<b>貿易讓泰國變差</b>' +
          (pct === 40 ? '，這就是課本 Figure 7-5 畫的情況。' : '。');
      } else {
        gapLab.textContent = '貿易讓泰國的手錶便宜了';
        note.className = 'fig__note is-go';
        note.innerHTML = '泰國自己的市場太小。關起門來只做得到大約 ' + q2t + ' 百萬支，價格大約是 <b>' + num(p2, 1) +
          ' 千元</b>，比跟瑞士買的 6 千元還貴。<b>這時候貿易對泰國比較好</b>。';
      }
    });
  })();

  /* ───── 圖 4：這句話在講哪一種模型 ───── */
  GM.sorter('#f4-sort', {
    bins: [
      { id: 'std', label: '標準貿易模型' },
      { id: 'ext', label: '外部規模經濟' }
    ],
    items: [
      { text: 'Relative prices converge as a result of trade.', lang: 'en', bin: 'std',
        why: '投影片 7-20 的原句。一國的價格上升，另一國下降，兩國互相靠近。' },
      { text: 'The effect of trade is to reduce prices everywhere.', lang: 'en', bin: 'ext',
        why: '生產集中以後產業變大，成本下降，兩國的價格都降（投影片 7-20）。' },
      { text: '貿易前這樣產品比較便宜的國家，開放貿易後價格上漲。', bin: 'std',
        why: '投影片的例子是 the effect of trade was to raise cloth prices in Home。有外部規模經濟時剛好相反：出口國的產業變大，價格下降。' },
      { text: 'Countries that start as large producers in certain industries tend to remain large producers.', lang: 'en', bin: 'ext',
        why: '先做大的國家成本已經降下來，後來的國家進不來（投影片 7-22）。' },
      { text: '誰出口哪一樣產品，由比較利益決定。', bin: 'std',
        why: '期中前的模型都是這樣。有外部規模經濟時，貿易型態還可能來自 historical accidents。' },
      { text: "It's possible that a country is worse off with trade than it would have been without trade.", lang: 'en', bin: 'ext',
        why: '投影片 7-26 的原句，例子是泰國的手錶。' }
    ]
  });

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (st) {
      var both = st.who === 'both countries';
      if (st.verb === 'may or may not improve') {
        return both
          ? { ok: true, text: '這就是圈題的答案 A。釦子的例子兩國都變好，手錶的例子泰國變差。兩種結果都可能出現，所以是 may or may not。' }
          : { ok: true, text: '進口國可能變好，也可能變差。釦子的美國是進口國，價格從 10 元降到 6 元；手錶的泰國也是進口國，卻比不貿易的時候貴。' };
      }
      if (st.verb === 'will unambiguously improve') {
        return both
          ? { ok: false, text: '這是圈題的選項 B。手錶是反例：泰國自己做只要 5 千元，貿易後跟瑞士買要 6 千元。找得到一個反例，unambiguously 就錯了。' }
          : { ok: false, text: '選項 D 的後半句就是這個說法。泰國是進口國，卻因為貿易變差，所以不能說進口國一定變好。' };
      }
      return both
        ? { ok: false, text: '這是圈題的選項 C。釦子是反例：中國從 8 元降到 6 元，美國從 10 元降到 6 元，兩國都變好。' }
        : { ok: false, text: '選項 E 的後半句就是這個說法。釦子的美國是進口國，價格從 10 元降到 6 元，變好了，所以不能說進口國一定變差。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '04',
    code: 'CH07 Q09',
    questions: [
      {
        id: 'ch7-ex09', kind: 'circled', source: '老師圈題 Ch7 第 9 題',
        en: 'In the presence of external economies of scale, trade',
        zh: '有外部規模經濟時，貿易',
        back: { href: '#a4', label: 'A4 貿易讓一國比不貿易還差' },
        options: [
          { en: 'may or may not improve welfare in both countries.', zh: '可能讓兩國的福利都提高，也可能不會。', why: '生產集中、價格下降，兩國可能都變好（釦子）。但誰來生產可能只是誰先開始，被擋在外面的國家可能比不貿易還差（泰國的手錶）。投影片的說法是 an ambiguous effect on national welfare。', correct: true },
          { en: 'will unambiguously improves welfare in both countries.', zh: '一定會讓兩國的福利都提高。', why: 'unambiguously 說得太滿。泰國的手錶是反例：不貿易時泰國的價格可以比較低，貿易反而讓泰國變差。' },
          { en: 'will unambiguously worsens welfare in both countries.', zh: '一定會讓兩國的福利都下降。', why: '釦子是反例：貿易後的價格比兩國原本的價格都低，兩國都變好。' },
          { en: 'will unambiguously worsen welfare in the exporting country and improve welfare in the importing country.', zh: '一定會讓出口國的福利下降、進口國的福利提高。', why: '兩半都有反例。釦子的出口國是中國，產業變大，價格沿著自己的曲線下降；手錶的進口國是泰國，反而變差。' },
          { en: 'will unambiguously improve welfare in the exporting country and worsen welfare in the importing country.', zh: '一定會讓出口國的福利提高、進口國的福利下降。', why: '進口國不一定變差。釦子的美國是進口國，價格從 10 元降到 6 元（圖 1 的數字），變好了。' }
        ],
        explain: '先看用詞：B 到 E 都寫 will unambiguously，只有 A 寫 may or may not。課本的結論是 Trade based on external economies has an ambiguous effect on national welfare：集中生產對世界整體有利得，但個別國家可能比不貿易還差。結論是「不一定」，有 unambiguously 的選項就全部刪掉。'
      },
      {
        id: 'ch7-ex08', kind: 'ex', source: '老師練習題 Ch7 第 8 題', twist: '改問誰擴張',
        en: 'If two countries begin trade and both produce a product subject to external economies of scale, then the country with the ________ rate of production will ________ production until it controls ________ of the market.',
        zh: '兩國開始貿易，而且都生產一種有外部規模經濟的產品。那麼產量比較＿＿的國家會＿＿生產，直到它掌握＿＿的市場。',
        back: { href: '#b2', label: 'B2 為什麼一路擴張到 100%' },
        options: [
          { en: 'lower; increase; 100%', zh: '低；增加；100%', why: '產量比較小的國家成本比較高、價格比較貴，訂單不會流向它。它是收縮的那一邊。' },
          { en: 'higher; increase; 50%', zh: '高；增加；50%', why: '前兩格對，第三格錯。每擴張一步，它的成本又更低、對手的成本又更高，差距只會越拉越大，不會停在一半。' },
          { en: 'higher; increase; 100%', zh: '高；增加；100%', why: '產量大的國家成本低、價格低，訂單流向它。它越大越便宜，對手越小越貴，最後全部的生產都在它那裡。', correct: true },
          { en: 'lower; increase; 50%', zh: '低；增加；50%', why: '第一格和第三格都錯。擴張的是產量比較大的那一國，而且會一路到 100%。' },
          { en: 'higher; decrease; 0%', zh: '高；減少；0%', why: '產量大的那一國是擴張，不是收縮。會掉到 0% 的是產量小的那一國。' }
        ],
        explain: 'rate of production 就是產量。供給曲線往右下走，產量越大成本越低。投影片說 This process feeds on itself，結局是 all button production will be in China，也就是 100%。'
      },
      {
        id: 'l04-own1', kind: 'own', source: '自編變化題', twist: '改問價格',
        en: 'Two countries open trade in a good produced with external economies of scale. Compared with the prices before trade, the price after trade will be',
        zh: '兩國開放一種有外部規模經濟的產品的貿易。和貿易前的價格相比，貿易後的價格會',
        back: { href: '#a2', label: 'A2 開放貿易' },
        options: [
          { en: "somewhere between the two countries' prices before trade.", zh: '落在兩國貿易前的價格之間。', why: '這是標準貿易模型的結果：relative prices converge，一國上升、一國下降。有外部規模經濟時不是這樣。' },
          { en: 'equal to the lower of the two prices before trade.', zh: '等於兩國貿易前比較低的那個價格。', why: '還要再更低。原本比較便宜的那一國繼續擴張，成本和價格會沿著曲線再往下降。' },
          { en: 'lower than the price in either country before trade.', zh: '比兩國任何一國貿易前的價格都低。', why: '投影片的說法是 prices that are lower than the prices in either country before trade。圖 1 的例子是 8 元和 10 元都變成 6 元。', correct: true },
          { en: 'higher than the price in either country before trade.', zh: '比兩國任何一國貿易前的價格都高。', why: '方向反了。生產集中以後產業變大，成本是下降，不是上升。' }
        ],
        explain: '有外部規模經濟時，貿易的效果是 reduce prices everywhere。不要用期中前的直覺回答「兩國的價格互相靠近」。'
      },
      {
        id: 'l04-own2', kind: 'own', source: '自編變化題', twist: '改問誰來生產',
        en: 'If external economies exist, a country that starts as a large producer in an industry tends to remain a large producer',
        zh: '如果有外部規模經濟，一開始就是某個產業大生產國的國家，往往會一直是大生產國，',
        back: { href: '#a3', label: 'A3 誰來生產' },
        options: [
          { en: 'only if it has lower wages than every other country.', zh: '前提是它的工資比其他所有國家都低。', why: '不需要。課本的例子裡，越南的工資比中國低，中國照樣守得住。' },
          { en: 'even if another country could potentially produce more cheaply.', zh: '就算另一個國家有潛力做得更便宜。', why: '已經做大的國家，成本已經降下來。後來的國家要從很高的起步成本開始，進不來。', correct: true },
          { en: 'only until trade opens, when production moves to the lowest-cost country.', zh: '但只到開放貿易為止，之後生產會移到成本最低的國家。', why: '開放貿易不保證生產移到成本潛力最低的國家。投影片說 No guarantee that the right country will produce a good。' },
          { en: 'because comparative advantage always determines the pattern of trade.', zh: '因為貿易型態永遠由比較利益決定。', why: '有外部規模經濟時，貿易型態可能來自 historical accidents，不一定是比較利益。' }
        ],
        explain: '這就是 head start：先開始、已經做大的國家，靠比較低的成本守住市場。所以貿易型態可能只是 historical accidents。老師在投影片上舉的例子是台積電的晶圓代工。'
      },
      {
        id: 'l04-own3', kind: 'own', source: '自編變化題', twist: '換成例子',
        en: 'Thailand could make watches more cheaply than Switzerland, but Switzerland got there first and supplies the world market. Which statement is consistent with the model of external economies?',
        zh: '泰國做手錶可以比瑞士便宜，但瑞士先開始，而且供應整個世界市場。下面哪一句符合外部規模經濟的模型？',
        back: { href: '#a4', label: 'A4 貿易讓一國比不貿易還差' },
        options: [
          { en: 'Thai firms will enter at once, because their cost curve lies below the Swiss curve.', zh: '泰國廠商會馬上進入市場，因為它們的成本曲線在瑞士的下面。', why: '曲線在下面，只代表同樣的產量時泰國比較便宜。泰國的產業要從 0 開始，起步的成本比瑞士現在的價格高，進不來。' },
          { en: 'The price of watches could be lower in Thailand with no trade.', zh: '不貿易的話，泰國的手錶價格可能比較低。', why: '投影片 7-27 的原句。泰國的產業如果只供應國內市場，價格可以比跟瑞士買還低（圖 3）。', correct: true },
          { en: 'Trade must make Thailand better off, because world production is concentrated.', zh: '貿易一定讓泰國變好，因為全世界的生產集中了。', why: '集中生產對世界整體有利得，但個別國家可能比不貿易還差。泰國就是課本舉的例子。' },
          { en: 'Switzerland must have a comparative advantage in watches.', zh: '瑞士在手錶上一定有比較利益。', why: '瑞士領先是因為先開始（got there first），不是因為成本潛力比較低。' }
        ],
        explain: '泰國的例子是 may or may not 的關鍵：投影片說 Trade could make Thailand worse off。所以泰國有動機保護還沒長大的手錶產業，這是後面幼稚產業論的起點。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
