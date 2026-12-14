/* 第 16 關：自由貿易的效率論點（Ch10 圈題第 1 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$, num = GM.num;

  /* 整關共用的例子（為了說明而舉的）：小國的小麥市場
     需求 P = 14 − Q，供給 P = Q，世界價格 4 元。價格單位元，數量單位萬公斤，面積單位萬元。
     關稅 2 元時：a = 10、b = 2、c = 4、d = 2。 */
  function wheat(extra) {
    var o = {
      demand: { a: 14, b: 1 }, supply: { c: 0, d: 1 }, pw: 4, policy: 'tariff',
      x: [0, 14.5], y: [0, 10], numbers: true,
      xLabel: '數量（萬公斤）', yLabel: '價格（元）'
    };
    Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }

  /* ───── 圖 1：關稅越高，兩個三角形越大 ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var hi = 'bd';
    var bars = GM.bars('#f1-bars', { unit: '萬元', digits: 2 });
    var mk = GM.market('#f1-chart', wheat({
      t: 2, hi: ['b', 'd'],
      aria: '小麥的供給與需求。關稅把國內價格從世界價格 4 元往上推，供給線下方多出生產扭曲的三角形 b，需求線下方多出消費扭曲的三角形 d。'
    }));
    var out = $('#f1-to'), note = $('#f1-note');

    function paint() {
      var r = mk.calc();
      var b = r.areas.b, d = r.areas.d;
      var more = r.qs1 - r.qs0, less = r.qd0 - r.qd1;
      bars.set([
        { label: '生產扭曲 b', note: '多做的浪費', value: b, cls: 'is-stop' },
        { label: '消費扭曲 d', note: '少買的損失', value: d, cls: 'is-stop' },
        { label: '兩塊合計', note: 'deadweight loss', value: b + d, cls: 'is-stop', total: true }
      ], 9);
      out.innerHTML = num(r.t) + '<small>元</small>';

      var html;
      if (r.t <= 0) {
        html = '沒有關稅：國內價格就是世界價格 <b>4 元</b>。農民只做比進口便宜的部分，消費者想買的都買得到。沒有三角形，也沒有損失。';
      } else if (hi === 'b') {
        html = '農民多做了 <b>' + num(more) + ' 萬公斤</b>（從 ' + num(r.qs0) + ' 到 ' + num(r.qs1) + '）。這些小麥在國內做的成本從 4 元升到 ' + num(r.p1) +
          ' 元，向國外買每公斤只要 4 元。多花的成本就是 b，<b>' + num(b, 2) + ' 萬元</b>。';
      } else if (hi === 'd') {
        html = '消費者少買了 <b>' + num(less) + ' 萬公斤</b>（從 ' + num(r.qd0) + ' 到 ' + num(r.qd1) + '）。這些小麥對他們的價值在 4 元到 ' + num(r.p1) +
          ' 元之間，本來用 4 元就買得到。少掉的好處就是 d，<b>' + num(d, 2) + ' 萬元</b>。';
      } else {
        html = '關稅 <b>' + num(r.t) + ' 元</b>：國內價格變成 ' + num(r.p1) + ' 元。農民多做 ' + num(more) + ' 萬公斤，消費者少買 ' + num(less) +
          ' 萬公斤，兩個三角形合計 <b>' + num(b + d, 2) + ' 萬元</b>。' + (r.m1 <= 1e-9 ? '這時候進口剛好變成 0。' : '');
      }
      note.innerHTML = html;
    }

    GM.range('#f1-t', function (v) { mk.set({ t: v }); paint(); });
    GM.segment($('#f1-hi'), function (btn) {
      hi = btn.dataset.v;
      mk.set({ hi: hi.split('') });
      paint();
    });
  })();

  /* ───── 圖 2：拿掉關稅的三本帳 ───── */
  (function fig2() {
    if (!$('#f2-chart')) return;
    var bars = GM.bars('#f2-bars', { signed: true, unit: '萬元' });
    var opts = wheat({
      t: 2, hi: [],
      aria: '關稅 2 元時的小麥市場。國內價格 6 元和世界價格 4 元之間有四塊面積 a、b、c、d，拿掉關稅以後，四塊都回到消費者手上。'
    });
    var mk = GM.market('#f2-chart', opts);
    var r = mk.calc();
    /* 拿掉關稅 = 把課關稅的變化反過來 */
    var rows = [
      { label: '消費者', note: '拿回 a+b+c+d', value: -r.dCS },
      { label: '國內生產者', note: '失去 a', value: -r.dPS },
      { label: '政府', note: '失去 c', value: -r.gov },
      { label: '全國', note: '多出 b+d', value: -r.dW, total: true }
    ];
    /* 第一步四塊都先淡淡地畫出來，之後每一步只亮那一步在講的面積 */
    var HI = [[], ['a', 'b', 'c', 'd'], ['a'], ['c'], ['b', 'd']];

    GM.steps('#fig2', {
      onStep: function (i) {
        /* 最後一步：b 和 d 從「關稅的損失」變成「拿回來的好處」，改成綠色 */
        opts.areaCls = i === 4 ? { b: 'p-f-go', d: 'p-f-go' } : null;
        mk.set({ hi: HI[i] });
        bars.set(rows.map(function (row, k) {
          if (k < i) return row;
          return { label: row.label, note: row.note, value: 0, text: '？', total: row.total };
        }), 18);
      }
    });
  })();

  /* ───── 圖 3：課本 Table 10-1 ───── */
  (function fig3() {
    var grid = $('#f3-grid');
    if (!grid) return;
    /* Table 10-1: Benefits of a Move to Worldwide Free Trade (percent of GDP) */
    var DATA = [
      { id: 'us', name: '美國', v: 0.57 },
      { id: 'eu', name: '歐盟', v: 0.61 },
      { id: 'jp', name: '日本', v: 0.85 },
      { id: 'dev', name: '開發中國家', v: 1.4 },
      { id: 'world', name: '全世界', v: 0.93 }
    ];
    var cells = '';
    for (var i = 0; i < 100; i++) cells += '<i></i>';
    grid.innerHTML = cells;
    var list = $$('i', grid);
    var bars = GM.bars('#f3-bars', { unit: '%', digits: 2 });
    var numEl = $('#f3-num'), whoEl = $('#f3-who');

    function set(id) {
      var cur = DATA.filter(function (d) { return d.id === id; })[0];
      list.forEach(function (c, k) {
        c.style.setProperty('--f', Math.max(0, Math.min(1, cur.v - k)).toFixed(2));
      });
      numEl.textContent = num(cur.v, 2);
      whoEl.textContent = cur.name + '的所得多出';
      bars.set(DATA.map(function (d) {
        return { label: d.name, value: d.v, cls: d.id === id ? 'is-go' : 'is-mist' };
      }), 1.5);
    }
    GM.segment($('#f3-seg'), function (btn) { set(btn.dataset.v); });
    set('world');
  })();

  /* ───── 圖 4：題目變形器 ───── */
  GM.morph('#fig4', {
    verdict: function (s) {
      var dwl = s.what === 'deadweight losses';
      var dec = s.dir === 'decrease';
      var up = s.w === 'increasing';
      if (dwl) {
        if (dec && up) return { ok: true, text: '拿掉關稅，生產扭曲和消費扭曲這兩個三角形消失，全國福利多出這兩塊。這就是圈題的正解，選項 C。' };
        if (dec) return { ok: false, text: '前半句對，結論反了。損失變少，福利只會增加，不會減少。這是圈題的選項 D。' };
        if (up) return { ok: false, text: '兩個地方有問題。拿掉關稅，無謂損失是減少，不是增加；而且損失增加還說福利上升，前後自己矛盾。' };
        return { ok: false, text: '這句話前後講得通，但它描述的是「加上」關稅：課了關稅，無謂損失增加，福利下降。題目講的是拿掉關稅，方向整個相反。' };
      }
      if (dec && up) return { ok: false, title: '兩件事都會發生，因果卻接錯', text: '稅收確實減少，福利也確實增加，可是福利增加不是因為稅收減少。少收的稅只是從政府回到消費者手上，全國不增不減。真正的原因是兩個三角形的損失消失。這是圈題的選項 B。' };
      if (dec) return { ok: false, text: '只看了政府那一本帳。少收的關稅沒有消失，是回到消費者手上；消費者另外還拿回兩個三角形，所以全國福利是增加。這是圈題的選項 A。' };
      if (up) return { ok: false, text: '關稅都拿掉了，關稅收入只會變成 0，不可能增加。這是圈題的選項 E。' };
      return { ok: false, text: '兩句都錯。拿掉關稅，稅收是減少，福利是增加。' };
    }
  });

  /* ───── 圖 5：贊成還是反對 ───── */
  GM.sorter('#f5-sort', {
    bins: [{ id: 'for', label: '贊成' }, { id: 'against', label: '反對' }],
    items: [
      { text: 'Producers and consumers allocate resources most efficiently.', lang: 'en', bin: 'for',
        why: '第 1 個理由，效率論點，也就是這一關的圈題。' },
      { text: 'A small tariff will lead to an increase in national welfare for a large country.', lang: 'en', bin: 'against',
        why: '大國課一點點關稅可以壓低進口品的世界價格，福利上升。這是最適關稅的論點，下一關的主題。' },
      { text: 'Take advantage of economies of scale.', lang: 'en', bin: 'for',
        why: '第 2 個理由，規模經濟。保護會讓太多廠商擠進來，每家的規模都太小。' },
      { text: 'Avoid the loss of resources through rent seeking.', lang: 'en', bin: 'for',
        why: '第 4 個理由，避免競租。沒有配額可以搶，就不會有人花資源去搶。' },
      { text: 'Domestic market failures may exist.', lang: 'en', bin: 'against',
        why: '國內市場失靈的論點：市場本身有毛病的時候，自由貿易不一定是最好的政策。第 18 關的主題。' },
      { text: 'Provide dynamic benefits.', lang: 'en', bin: 'for',
        why: '第 3 個理由，動態利益：競爭和創新的機會。' },
      { text: 'The theory of the second best', lang: 'en', bin: 'against',
        why: '次佳理論是國內市場失靈論點背後比較一般的說法，屬於反對的一邊。2025 期末考第 16 題的答案就是它。' },
      { text: 'Free trade is the best feasible political policy.', lang: 'en', bin: 'for',
        why: '第 5 個理由，政治論點。理論上也許有更好的，但實際做得到的裡面，自由貿易最好。' }
    ]
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '16',
    code: 'CH10 Q01',
    questions: [
      {
        id: 'ch10-ex01', kind: 'circled', source: '老師圈題 Ch10 第 1 題',
        en: 'The efficiency case made for free trade is that as trade distortions such as tariffs are dismantled and removed,',
        zh: '自由貿易的效率論點是：當關稅這類貿易扭曲被拆除、拿掉之後，',
        back: { href: '#a2', label: 'A2 三本帳加起來' },
        options: [
          { en: 'government tariff revenue will decrease, and therefore national economic welfare will decrease.', zh: '政府的關稅收入會減少，所以國家的經濟福利會下降。',
            why: '前半句是事實，結論錯。政府少收的關稅回到消費者手上，只是換人拿；消費者另外還拿回兩個三角形，全國福利是上升。' },
          { en: 'government tariff revenue will decrease, and therefore national economic welfare will increase.', zh: '政府的關稅收入會減少，所以國家的經濟福利會上升。',
            why: '兩件事都會發生，但因果接錯了。福利上升不是因為稅收減少，稅收只是轉手。真正的原因是無謂損失消失。' },
          { en: 'deadweight losses for producers and consumers will decrease, hence increasing national economic welfare.', zh: '生產者和消費者的無謂損失會減少，因此國家的經濟福利上升。',
            why: '拿掉關稅，生產扭曲和消費扭曲這兩個三角形消失，全國福利多出這兩塊。原因和結論都對。', correct: true },
          { en: 'deadweight losses for producers and consumers will decrease, hence decreasing national economic welfare.', zh: '生產者和消費者的無謂損失會減少，因此國家的經濟福利下降。',
            why: '前半句對，結論反了。損失變少，福利只會增加。' },
          { en: 'government tariff revenue will increase, hence increasing national economic welfare.', zh: '政府的關稅收入會增加，因此國家的經濟福利上升。',
            why: '關稅都拿掉了，關稅收入只會變成 0，不會增加。' }
        ],
        explain: '先看前半句：<span lang="en">efficiency</span> 講的是 <span lang="en">deadweight losses</span>，不是政府的收入，所以只剩 C 和 D。再看後半句：損失減少，福利是 <span lang="en">increasing</span>。'
      },
      {
        id: 'l16-own1', kind: 'own', source: '自編變化題', twist: '換說法',
        en: 'With a tariff, domestic consumers pay higher prices and ________, while domestic firms ________.',
        zh: '有關稅的時候，國內消費者付比較高的價格，而且 ________；國內廠商則 ________。',
        back: { href: '#a1', label: 'A1 多做和少買' },
        options: [
          { en: 'consume too much; produce too little', zh: '買得太多；做得太少', why: '兩格都反了。這是價格被壓低的時候才會發生的事，關稅是把國內價格拉高。' },
          { en: 'consume too little; produce too much', zh: '買得太少；做得太多', why: '價格被關稅拉高，消費者買得比該買的少（消費扭曲），廠商做得比該做的多（生產扭曲）。投影片的原句就是這樣寫的。', correct: true },
          { en: 'consume too little; produce too little', zh: '買得太少；做得太少', why: '第一格對。但價格變高，國內廠商是增產，不是減產。' },
          { en: 'consume too much; produce too much', zh: '買得太多；做得太多', why: '第二格對。但價格變高，消費者是少買，不是多買。' }
        ],
        explain: '關稅只做一件事：把國內價格拉高。價格高，買的人少買，做的人多做。兩個方向各對應一個三角形，合起來就是 <span lang="en">deadweight loss</span>。'
      },
      {
        id: 'l16-own2', kind: 'own', source: '自編變化題', twist: '改成算帳',
        en: 'When a small country removes its tariff on an imported good, national welfare increases by an amount equal to',
        zh: '小國把某項進口品的關稅拿掉之後，國家福利增加的金額等於',
        back: { href: '#a2', label: 'A2 三本帳加起來' },
        options: [
          { en: 'the tariff revenue that the government gives up.', zh: '政府放棄的關稅收入。', why: '關稅收入（c）是政府少拿、消費者多拿，在全國的帳上一進一出抵銷，不是淨增加。' },
          { en: 'the entire gain in consumer surplus.', zh: '消費者剩餘增加的全部。', why: '消費者多拿的是 a + b + c + d，其中 a 是生產者讓出來的、c 是政府讓出來的，要扣掉。' },
          { en: 'the loss in producer surplus.', zh: '生產者剩餘的損失。', why: '生產者失去的 a 轉到消費者手上，也是一進一出，不是全國多出來的部分。' },
          { en: 'the production distortion loss and the consumption distortion loss that are eliminated.', zh: '消失的生產扭曲損失和消費扭曲損失。', why: '(a + b + c + d) − a − c = b + d。全國多出來的剛好是這兩個三角形。', correct: true },
          { en: 'the terms of trade gain.', zh: '貿易條件利得。', why: '小國影響不了世界價格，貿易條件不會變。這一塊只有大國的關稅才有，是第 12 關和下一關的內容。' }
        ],
        explain: '把三本帳加起來：消費者拿回 a + b + c + d，生產者失去 a，政府失去 c，剩下 b + d。用這一關的數字就是 18 − 10 − 4 = 4 萬元。'
      },
      {
        id: 'ch10-ex02', kind: 'ex', source: '老師練習題 Ch10 第 2 題', twist: '換理由',
        en: 'The opportunity to exploit economies of scale is one of the gains to be made from removing tariffs and other trade distortions. These gains will be found by a decrease in',
        zh: '能夠利用規模經濟，是拿掉關稅和其他貿易扭曲可以得到的好處之一。這種好處會表現在下面哪一項的減少？',
        back: { href: '#b1', label: 'B1 規模經濟、動態利益、避免競租' },
        options: [
          { en: 'world prices of imports.', zh: '進口品的世界價格。', why: '進口品的世界價格怎麼變，是貿易條件的問題，和規模經濟無關。' },
          { en: 'the consumption distortion loss triangle.', zh: '消費扭曲損失的三角形。', why: '這個三角形變小是效率論點（第 1 個理由）的好處。題目問的是另一個理由：規模經濟。' },
          { en: 'the production distortion loss triangle.', zh: '生產扭曲損失的三角形。', why: '同樣屬於效率論點。規模經濟的好處不在這兩個三角形裡面，是另外多出來的。' },
          { en: 'international labor mobility.', zh: '國際間的勞動移動。', why: '勞工跨國移動，和保護之下廠商的規模沒有關係。' },
          { en: 'excessive entry and inefficient business practices.', zh: '過多的廠商進入，和沒有效率的經營方式。', why: '保護讓太多廠商擠進國內市場，每一家的規模都太小。拿掉保護，過度進入減少，留下來的廠商才做得到有效率的規模。', correct: true }
        ],
        explain: '題目問的是規模經濟這個理由。投影片的說法是：保護之下 <span lang="en">too many firms</span> 進入，每家的 <span lang="en">scale of production</span> 變得 <span lang="en">inefficient</span>。B 和 C 的三角形是效率論點，不要選。'
      },
      {
        id: 'ch10-ex09', kind: 'ex', source: '老師練習題 Ch10 第 9 題', twist: '換論點',
        en: 'It is argued that special interest groups are likely to take over and promote protectionist policies, which may lead to a decrease in national economic welfare. This argument leads to',
        zh: '有人主張，特殊利益團體很可能會把持並推動保護主義政策，使國家的經濟福利下降。這個論點會導出',
        back: { href: '#b2', label: 'B2 政治論點' },
        options: [
          { en: 'a presumption that in practice a free trade policy is likely to be better than alternatives.', zh: '一個推定：實務上，自由貿易政策很可能比其他選擇好。',
            why: '這就是政治論點。理論上也許有更好的政策，但只要偏離自由貿易就容易被利益團體操縱，所以實務上自由貿易最可行。', correct: true },
          { en: 'a presumption that trade policy should be shifted to Non-Governmental Organizations, so as to limit taxpayer burden.', zh: '一個推定：貿易政策應該交給非政府組織，以減輕納稅人的負擔。',
            why: '這個論點談的是政策會被利益團體把持，沒有說要把政策交給誰，也和納稅人的負擔無關。' },
          { en: 'a presumption that free trade is generally a second-best policy, to be avoided if feasible alternatives are available.', zh: '一個推定：自由貿易通常是次佳的政策，有可行的替代方案就該避免。',
            why: '方向相反。政治論點的結論是自由貿易最可行，不是要避開它。' },
          { en: 'a presumption that free trade is the likely equilibrium solution if the government allows special interest groups to dictate its trade policy.', zh: '一個推定：如果政府讓特殊利益團體主導貿易政策，結果很可能是自由貿易。',
            why: '題幹自己說了，利益團體推動的是保護主義。讓他們主導，結果是保護，不是自由貿易。' },
          { en: 'a presumption that protectionist policies will better serve a country as a whole than free trade policies.', zh: '一個推定：保護主義政策比自由貿易政策更能照顧整個國家。',
            why: '題幹說保護主義政策會讓全國福利下降，這個選項和題幹的前提互相矛盾。' }
        ],
        explain: '題幹描述的就是 <span lang="en">the political argument for free trade</span>。關鍵字 <span lang="en">in practice</span> 對應投影片的 <span lang="en">best feasible political policy</span>：不是理論上最好，而是實際做得到的裡面最好。'
      },
      {
        id: 'f25-mc16', kind: 'exam', source: '2025 期末考第 16 題', twist: '反過來問',
        en: 'Which of the following is not the case for free trade?',
        zh: '下列哪一項不是贊成自由貿易的理由？',
        back: { href: '#b1', label: 'B1 規模經濟、動態利益、避免競租' },
        options: [
          { en: 'Allow firms or industry to take advantage of economies of scale.', zh: '讓廠商或產業可以利用規模經濟。', why: '贊成的第 2 個理由。' },
          { en: 'Avoid the loss of resources through rent seeking.', zh: '避免資源因為競租而損失。', why: '贊成的第 4 個理由。' },
          { en: 'Provide dynamic benefits.', zh: '提供動態利益。', why: '贊成的第 3 個理由：競爭和創新的機會。' },
          { en: 'The second best theory.', zh: '次佳理論。', why: '次佳理論說，國內市場失靈的時候，政府干預貿易可能反而提高福利。這是反對自由貿易的理由，第 18 關會講。', correct: true },
          { en: 'The political argument says that it is the best feasible political policy.', zh: '政治論點說，自由貿易是最可行的政治政策。', why: '贊成的第 5 個理由。' }
        ],
        explain: '贊成的理由有五個：效率、規模經濟、動態利益、避免競租、政治論點。A、B、C、E 各占一個，剩下的 D 是反對那一邊的。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
