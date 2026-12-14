/* 第 5 關：學習曲線（Ch7 圈題第 10 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;
  var B = Math.log(0.8) / Math.LN2;              /* 累積產量每加倍，成本變成 80% */
  /* 圖 1、圖 2：累積產量 q（萬台，q ≥ 1）時的每台成本 */
  function lc(q) { return 10000 * Math.pow(q, B); }
  /* 圖 3（Figure 7-6）：要能從累積產量 0 開始，所以用 q + 1 */
  function lc0(q) { return 10000 * Math.pow(q + 1, B); }
  function yuan(n) { return num(Math.round(n), 0); }

  /* ───── 圖 1：學習曲線 ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var q = 4, r = null;
    var p = GM.plot('#f1-chart', {
      x: [0, 34], y: [0, 11000],
      xLabel: '累積產量（萬台）', yLabel: '每台成本（元）',
      xTicks: [8, 16, 24, 32], xTicksCompact: [16, 32],
      yTicks: [2000, 4000, 6000, 8000, 10000], yTicksCompact: [5000, 10000],
      aria: '學習曲線：累積產量越多，每台成本越低',
      onDrag: function (x) {
        var v = Math.max(1, Math.min(32, Math.round(x)));
        if (v !== q && r) r.set(v);
      },
      draw: function (c) {
        c.fn(lc, 1, 32, 'p-main', 96);
        c.vguide(q, lc(q)); c.hguide(lc(q), q);
        c.dot(q, lc(q));
        var right = q > (c.compact ? 14 : 22);
        c.label(q, lc(q), '每台 ' + yuan(lc(q)) + ' 元', { dx: right ? -12 : 14, dy: -14, anchor: right ? 'end' : 'start', cls: 'p-lab--box' });
      }
    });
    r = GM.range('#f1-q', function (v) {
      q = v;
      if (p) p.redraw();
      $('#f1-qo').innerHTML = v + '<small>萬台</small>';
      $('#f1-cum').innerHTML = v + '<small>萬台</small>';
      $('#f1-cost').innerHTML = yuan(lc(v)) + '<small>元</small>';
      $('#f1-cut').innerHTML = num((1 - lc(v) / 10000) * 100, 0) + '<small>%</small>';
    });
  })();

  /* ───── 圖 2：每期產量一樣，累積產量不同 ───── */
  (function fig2() {
    if (!$('#f2-a')) return;
    var PER = 2, LAG = 4;
    var ba = GM.bars('#f2-a', { unit: '萬台', digits: 0 });
    var bb = GM.bars('#f2-b', { unit: '萬台', digits: 0 });
    GM.range('#f2-y', function (y) {
      var ca = PER * y, cb = PER * (y - LAG);
      var pa = lc(ca), pb = lc(cb);
      ba.set([{ label: '今年產量', value: PER, cls: 'is-mist' }, { label: '累積產量', value: ca }], 24);
      bb.set([{ label: '今年產量', value: PER, cls: 'is-mist' }, { label: '累積產量', value: cb }], 24);
      $('#f2-a-cost').innerHTML = yuan(pa) + '<small>元／台</small>';
      $('#f2-b-cost').innerHTML = yuan(pb) + '<small>元／台</small>';
      $('#f2-yo').textContent = '第 ' + y + ' 年';
      $('#f2-note').innerHTML = '第 ' + y + ' 年：兩國今年都做 <b>2 萬台</b>。甲國累積 <b>' + ca + ' 萬台</b>，乙國累積 <b>' + cb +
        ' 萬台</b>，所以甲國每台便宜 <b>' + yuan(Math.round(pb) - Math.round(pa)) + ' 元</b>。';
    });
  })();

  /* ───── 圖 3：Figure 7-6 先行者優勢 ───── */
  (function fig3() {
    if (!$('#f3-chart')) return;
    var ql = 8, ratio = 0.7, rq = null;
    var p = GM.plot('#f3-chart', {
      x: [0, 22.5], y: [0, 11000],
      xLabel: '累積產量', yLabel: '單位成本',
      aria: function () { return '課本 Figure 7-6：先行國的學習曲線 L 在上，後進國的學習曲線 L* 在下。'; },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(20, Math.round(x)));
        if (v !== ql && rq) rq.set(v);
      },
      draw: function (c) {
        var star = function (q) { return ratio * lc0(q); };
        var c1 = lc0(ql), c0 = ratio * 10000;
        c.fn(lc0, 0, 20, 'p-s', 96);
        c.fn(star, 0, 20, 'p-main', 96);
        c.label(20, lc0(20), 'L', { dx: 8, dy: 6, cls: 'p-lab--en' });
        c.label(20, star(20), 'L*', { dx: 8, dy: 6, cls: 'p-lab--en' });
        c.hguide(c1, ql);
        c.vguide(ql, c1);
        c.dot(0, c0);
        c.dot(ql, c1, 'p-dot--hull');
        /* 兩個縱軸標籤太近時錯開 */
        var gap = c.Y(c1) - c.Y(c0), d1 = 0, d0 = 0;
        if (Math.abs(gap) < 20) { var push = (20 - Math.abs(gap)) / 2; if (gap >= 0) { d1 = push; d0 = -push; } else { d1 = -push; d0 = push; } }
        c.yTick(c0, 'C_{0}*', { dy: d0, cls: 'p-tick--hot' });
        c.yTick(c1, 'C_{1}', { dy: d1 });
        c.xTick(ql, 'Q_{L}');
      }
    });
    function paint() {
      if (p) p.redraw();
      var c1 = lc0(ql), c0 = ratio * 10000, cs = ratio * c1;
      $('#f3-c1').innerHTML = yuan(c1) + '<small>元</small>';
      $('#f3-c0').innerHTML = yuan(c0) + '<small>元</small>';
      $('#f3-cs').innerHTML = yuan(cs) + '<small>元</small>';
      var note = $('#f3-note');
      if (c0 > c1) {
        note.className = 'fig__note is-stop';
        note.innerHTML = '先行國已經累積 ' + ql + ' 萬台，成本降到 <i>C</i><sub>1</sub> = ' + yuan(c1) + ' 元。後進國從零開始，起步要 ' + yuan(c0) +
          ' 元，比市場上的價格貴，<b>進不來</b>。可是如果它也能累積到 ' + ql + ' 萬台，每台只要 ' + yuan(cs) + ' 元，比先行國便宜 ' + yuan(Math.round(c1) - Math.round(cs)) + ' 元。';
      } else {
        note.className = 'fig__note is-go';
        note.innerHTML = '先行國才累積 ' + ql + ' 萬台，成本還有 ' + yuan(c1) + ' 元。後進國起步的 ' + yuan(c0) +
          ' 元已經不比它貴，<b>進得來</b>。先行國累積得還不夠多，優勢還沒鎖住。';
      }
    }
    rq = GM.range('#f3-q', function (v) {
      ql = v;
      $('#f3-qo').innerHTML = v + '<small>萬台</small>';
      paint();
    });
    GM.range('#f3-r', function (v) {
      ratio = v / 100;
      $('#f3-ro').innerHTML = v + '<small>%</small>';
      paint();
    });
  })();

  /* ───── 圖 4：分類遊戲 ───── */
  (function fig4() {
    if (!$('#f4')) return;
    GM.sorter('#f4', {
      bins: [{ id: 'now', label: '看當期產量' }, { id: 'cum', label: '看累積產量' }, { id: 'no', label: '都不是' }],
      items: [
        { text: 'Average costs fall as cumulative output over time rises.', lang: 'en', bin: 'cum',
          why: '平均成本隨「累積產量」下降，就是動態規模報酬遞增的定義（投影片 7-30）。' },
        { text: '同一個地區現在聚集了很多同業，專門的供應商跟著出現，每一家的成本都比較低。', bin: 'now',
          why: '成本看的是「現在」這個產業有多大，是某個時間點的外部規模經濟（第 1、3 關）。' },
        { text: '工人組裝第 10 萬台時，比組裝第 1 萬台時快很多，出錯也少。', bin: 'cum',
          why: '成本下降來自做過的經驗，看的是到目前為止做了多少，是學習曲線。' },
        { text: 'External economies depend on the amount of current output at a point in time.', lang: 'en', bin: 'now',
          why: 'current output at a point in time 就是當期產量，這是投影片描述前幾關規模經濟的句子。' },
        { text: 'The cost of production depends on the accumulation of knowledge and experience.', lang: 'en', bin: 'cum',
          why: '知識和經驗的累積，正是動態規模報酬遞增的來源（投影片 7-31）。' },
        { text: 'Education has a direct relationship with annual income.', lang: 'en', bin: 'no',
          why: '教育和收入的關係與規模經濟無關。這是練習題第 15 題的干擾項，學習曲線的「學習」不是上學。' },
        { text: 'Unit cost rises as the firm grows larger.', lang: 'en', bin: 'no',
          why: '變大以後成本上升是規模不經濟，不管看當期還是累積，都不是規模經濟。' }
      ]
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    var WHY = {
      y: {
        'output per time period': '第一格錯：output per time period 是每期產量，是前幾關「當期產量」的規模經濟在看的東西。學習曲線的縱軸是 unit cost。',
        'labor productivity': '第一格錯：labor productivity 是勞動生產力，不是學習曲線的軸。學習曲線的縱軸是 unit cost。'
      },
      x: {
        'long-run marginal cost': '第二格錯：long-run marginal cost 是一種成本，不是橫軸。學習曲線的橫軸是 cumulative production（累積產量）。',
        'education': '第二格錯：education 是學校教育。學習曲線的「學習」是生產過程累積的經驗，橫軸是 cumulative production。'
      },
      r: {
        'dynamic decreasing': '第三格錯：方向反了。成本隨累積產量下降，是報酬遞增（increasing），不是 decreasing。',
        'increasing marginal': '第三格錯：increasing marginal returns 是邊際報酬遞增，講多投入一單位要素時產出的變化，和累積經驗無關。學習曲線屬於 dynamic increasing returns。'
      }
    };
    /* 真的出現在考卷上的組合 */
    var REAL = {
      'unit cost|cumulative production|dynamic increasing': '圈題的選項 A，也是 2025 期末考的選項 A。',
      'output per time period|long-run marginal cost|dynamic increasing': '這個組合是圈題的選項 B、2025 期末考的選項 C。第三格對，前兩格都錯。',
      'unit cost|cumulative production|dynamic decreasing': '這個組合是圈題的選項 C、2025 期末考的選項 D。前兩格對，只錯第三格，最容易選錯。',
      'output per time period|long-run marginal cost|dynamic decreasing': '這個組合是圈題的選項 D、2025 期末考的選項 B，三格都錯。',
      'labor productivity|education|increasing marginal': '這個組合是兩份考卷的選項 E，三格都錯。'
    };
    GM.morph('#fig5', {
      verdict: function (s) {
        var key = s.y + '|' + s.x + '|' + s.r;
        var errs = [];
        if (WHY.y[s.y]) errs.push(WHY.y[s.y]);
        if (WHY.x[s.x]) errs.push(WHY.x[s.x]);
        if (WHY.r[s.r]) errs.push(WHY.r[s.r]);
        if (!errs.length) {
          return { ok: true, text: '縱軸是每單位成本，橫軸是累積產量，累積越多越便宜，所以是動態規模報酬遞增。這就是' + REAL[key] };
        }
        return {
          ok: false,
          title: '這句話是錯的（錯 ' + errs.length + ' 格）',
          text: errs.join(' ') + (REAL[key] ? ' ' + REAL[key] : '')
        };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '05',
    code: 'CH07 Q10',
    questions: [
      {
        id: 'ch7-ex10', kind: 'circled', source: '老師圈題 Ch7 第 10 題',
        en: 'A learning curve relates ________ to ________ and is a case of ________ returns.',
        zh: '學習曲線把 ________ 和 ________ 連起來，屬於 ________ 報酬的一種。',
        back: { href: '#a3', label: 'A3 為什麼叫動態規模報酬遞增' },
        options: [
          { en: 'unit cost; cumulative production; dynamic increasing returns', zh: '單位成本；累積產量；動態遞增',
            why: '縱軸是 <b>unit cost</b>，橫軸是 <b>cumulative production</b>，累積越多越便宜，是 <b>dynamic increasing returns</b>。三格都對。', correct: true },
          { en: 'output per time period; long-run marginal cost; dynamic increasing returns', zh: '每期產量；長期邊際成本；動態遞增',
            why: '第三格對，前兩格錯。output per time period 是當期產量，是前幾關規模經濟看的東西；long-run marginal cost 也不是學習曲線的軸。' },
          { en: 'unit cost; cumulative production; dynamic decreasing returns', zh: '單位成本；累積產量；動態遞減',
            why: '前兩格對，第三格方向反了。成本隨經驗下降，是報酬<b>遞增</b>。' },
          { en: 'output per time period; long-run marginal cost; dynamic decreasing returns', zh: '每期產量；長期邊際成本；動態遞減',
            why: '三格都錯：軸不對，方向也反了。' },
          { en: 'labor productivity; education; increasing marginal returns', zh: '勞動生產力；教育；邊際報酬遞增',
            why: '把「學習」誤會成上學。學習曲線講的是生產經驗的累積，和教育無關；increasing marginal returns 也不是它的名稱。' }
        ],
        explain: '先看第三格：成本下降對應 increasing，刪掉 C、D、E。剩下 A、B，再看前兩格：學習曲線看的是<b>累積</b>產量，不是每期產量，所以是 A。2025 期末考第 8 題是同一題：題幹和五個選項的內容都一樣，只有 B、C、D 的順序不同，答案也是 A。不要背字母，要三格逐一核對。'
      },
      {
        id: 'ch7-ex15', kind: 'ex', source: '老師練習題 Ch7 第 15 題', twist: '改問方向',
        en: 'The learning curve describes the ________ relationship between ________ and ________.',
        zh: '學習曲線描述 ________ 和 ________ 之間的 ________ 關係。',
        back: { href: '#a1', label: 'A1 學習曲線' },
        options: [
          { en: 'inverse; unit cost; cumulative output', zh: '反向；單位成本；累積產量',
            why: '累積產量越多，單位成本越低，一個上升另一個下降，是反向關係。曲線往右下斜。', correct: true },
          { en: 'direct; unit cost; cumulative output', zh: '正向；單位成本；累積產量',
            why: '變數對了，方向錯了。正向是兩個一起上升，學習曲線是一升一降。' },
          { en: 'inverse; education; annual income', zh: '反向；教育；年收入',
            why: '變數錯了。教育和收入不是學習曲線的軸。' },
          { en: 'direct; education; annual income', zh: '正向；教育；年收入',
            why: '變數錯了。這是在講教育和收入，和學習曲線無關。' },
          { en: 'direct; education; labor productivity', zh: '正向；教育；勞動生產力',
            why: '學習曲線的「學習」是生產過程累積的經驗，不是學校教育，方向也不對。' }
        ],
        explain: '先把 education 的三個選項刪掉，剩下的兩個變數一樣，只差方向。累積越多、成本越低，所以是 inverse。'
      },
      {
        id: 'l05-own1', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'Dynamic increasing returns to scale exist if average costs ________ as ________ rises.',
        zh: '如果平均成本隨著 ________ 增加而 ________，就存在動態規模報酬遞增。',
        back: { href: '#a3', label: 'A3 為什麼叫動態規模報酬遞增' },
        options: [
          { en: 'rise; current output at a point in time', zh: '上升；某個時間點的當期產量',
            why: '方向和產量都錯。成本上升不是規模經濟，當期產量也不是「動態」。' },
          { en: 'fall; current output at a point in time', zh: '下降；某個時間點的當期產量',
            why: '方向對，但看的是當期產量。這是前幾關的規模經濟，不是動態的。' },
          { en: 'fall; cumulative output over time', zh: '下降；一段時間下來的累積產量',
            why: '投影片 7-30 的原句：average costs fall as cumulative output over time rises。', correct: true },
          { en: 'remain constant; cumulative output over time', zh: '不變；一段時間下來的累積產量',
            why: '成本不變就沒有報酬遞增，學習曲線也不會往右下斜。' },
          { en: 'rise; cumulative output over time', zh: '上升；一段時間下來的累積產量',
            why: '方向反了。累積經驗讓成本下降，不是上升。' }
        ],
        explain: '「dynamic」對應 cumulative output over time，「increasing returns」對應成本 fall。兩個條件都要有。'
      },
      {
        id: 'l05-own2', kind: 'own', source: '自編變化題', twist: '改問後果',
        en: 'Like external economies of scale at a point in time, dynamic increasing returns to scale can',
        zh: '和某一個時間點的外部規模經濟一樣，動態規模報酬遞增可能會',
        back: { href: '#b1', label: 'B1 起步早的國家，可能一直領先' },
        options: [
          { en: 'guarantee that the country with the lowest potential costs supplies the world market.', zh: '保證成本潛力最低的國家供應世界市場。',
            why: '剛好相反。Figure 7-6 裡 L* 整條比較低，但後進國起步成本 C<sub>0</sub>* 高於先行國的 C<sub>1</sub>，進不來。' },
          { en: 'lock in an initial advantage or a head start in an industry.', zh: '把一個產業的初始優勢或起步領先鎖住。',
            why: '投影片 7-33 的原句。先開始的國家累積了經驗、成本已經降下來，後來的國家很難進入。', correct: true },
          { en: 'arise only when output per time period rises.', zh: '只在每期產量增加時才會出現。',
            why: '動態規模報酬遞增看的是累積產量，不是每期產量。' },
          { en: 'make unit costs rise as cumulative output rises.', zh: '讓單位成本隨累積產量增加而上升。',
            why: '方向反了。學習曲線是累積產量越多、單位成本越低。' }
        ],
        explain: '學習曲線最重要的後果是先行者優勢：誰先開始、累積得多，誰就可能一直領先。這也是有人主張用暫時保護幫本國產業累積經驗（infant industry argument）的原因。'
      },
      {
        id: 'l05-own3', kind: 'own', source: '自編變化題', twist: '改問政策',
        en: 'Temporary protection that enables an industry to gain experience and move down its learning curve is the idea behind the',
        zh: '暫時保護一個產業，讓它累積經驗、沿著學習曲線往下走，這是哪一種主張的想法？',
        back: { href: '#b2', label: 'B2 幼稚產業論' },
        options: [
          { en: 'law of one price.', zh: '單一價格法則。',
            why: '單一價格法則講的是同一個商品在各地價格相同，和保護產業累積經驗無關。' },
          { en: 'infant industry argument.', zh: '幼稚產業論。',
            why: '投影片 7-33：Temporary protection of industries enables them to gain experience: infant industry argument。', correct: true },
          { en: 'assumption of constant returns to scale.', zh: '固定規模報酬的假設。',
            why: '固定規模報酬代表成本不隨規模或經驗下降，根本不會有學習曲線，也就沒有累積經驗的理由。' },
          { en: 'theory of diseconomies of scale.', zh: '規模不經濟的理論。',
            why: '規模不經濟是變大以後成本上升，方向和學習曲線相反。' }
        ],
        explain: '學習曲線可以被拿來支持保護：讓本國產業先累積經驗。投影片也提醒，「暫時」常常拖很久，而且很難判斷外部規模經濟是否真的存在。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
