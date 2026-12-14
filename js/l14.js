/* 第 14 關：出口補貼（Ch9 圈題第 12 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var n = function (v) { return GM.num(v, 2); };

  /* ───── 圖 1：小國出口補貼的面積和福利帳 ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var bars = GM.bars('#f1-bars', { signed: true });
    var mk = GM.market('#f1-chart', {
      demand: { a: 12, b: 1 }, supply: { c: 0, d: 1 }, pw: 8,
      policy: 'subsidy', t: 2, x: [0, 12.6], y: [0, 12.6],
      aria: '出口補貼讓國內價格從世界價格上升，面積 a、b、c、d'
    });
    function paint() {
      var r = mk.calc(), A = r.areas;
      bars.set([
        { label: '生產者剩餘', note: '+(a+b+c)', value: r.dPS },
        { label: '消費者剩餘', note: '−(a+b)', value: r.dCS },
        { label: '政府收入', note: '−(b+c+d)', value: r.gov },
        { label: '整體福利', note: '−(b+d)', value: r.dW, total: true }
      ], 30);
      $('#f1-so').innerHTML = n(r.t) + '<small>元</small>';
      $('#f1-p').innerHTML = n(r.p1) + '<small>元</small>';
      $('#f1-qs').textContent = n(r.qs1);
      $('#f1-qd').textContent = n(r.qd1);
      $('#f1-x').textContent = n(r.x1);
      var note = $('#f1-note');
      if (r.t <= 0) {
        note.className = 'fig__note';
        note.innerHTML = '沒有補貼：國內價格等於世界價格 8，生產 8、消費 4、出口 4，沒有任何損失。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '國內價格從 8 漲到 <b>' + n(r.p1) + '</b>，出口從 4 增加到 <b>' + n(r.x1) + '</b>。政府付 ' + n(r.t) + ' × ' + n(r.x1) + ' = ' + n(-r.gov) +
          '，全國少了 b + d = ' + n(A.b) + ' + ' + n(A.d) + ' = <b>' + n(-r.dW) + '</b>。';
      }
    }
    GM.range('#f1-s', function (v) { mk.set({ t: v }); paint(); });
    GM.segment($('#f1-hi'), function (b) { mk.set({ hi: b.dataset.v ? b.dataset.v.split('') : null }); });
  })();

  /* ───── 圖 2：小國和大國 ───── */
  (function fig2() {
    if (!$('#f2-chart')) return;
    var bars = GM.bars('#f2-bars', { signed: true });
    var mk = GM.market('#f2-chart', {
      demand: { a: 12, b: 1 }, supply: { c: 0, d: 1 }, pw: 8,
      policy: 'subsidy', t: 2, large: true, pass: 0.5, x: [0, 12.6], y: [4, 12.6],
      aria: '大國的出口補貼：國內價格上升，外國價格下跌，多了貿易條件損失 e+f+g'
    });
    function paint() {
      var r = mk.calc(), big = r.large;
      bars.set([
        { label: '生產者剩餘', note: '+(a+b+c)', value: r.dPS },
        { label: '消費者剩餘', note: '−(a+b)', value: r.dCS },
        { label: '政府收入', note: big ? '−(b+c+d+e+f+g)' : '−(b+c+d)', value: r.gov },
        { label: '整體福利', note: big ? '−(b+d+e+f+g)' : '−(b+d)', value: r.dW, total: true }
      ], 30);
      $('#f2-so').innerHTML = n(r.t) + '<small>元</small>';
      $('#f2-p').innerHTML = n(r.p1) + '<small>元</small>';
      $('#f2-pf').innerHTML = n(r.pf) + '<small>元</small>';
      $('#f2-x').textContent = n(r.x1);
      $('#f2-w').textContent = n(-r.dW);
    }
    GM.range('#f2-s', function (v) { mk.set({ t: v }); paint(); });
    GM.segment($('#f2-size'), function (b) { mk.set({ large: b.dataset.v === 'large' }); paint(); });
  })();

  /* ───── 圖 3：Table 9-1 ───── */
  (function fig3() {
    var box = $('#f3-tbl'), note = $('#f3-note');
    if (!box) return;
    var NOTE = {
      tar: '<b>關稅</b>：政府收到關稅收入，所以政府收入增加。大國課關稅可以壓低進口品的價格，得到貿易條件利得 e，福利可能上升，所以是「不一定」；小國沒有 e，一定下降。',
      sub: '<b>出口補貼</b>：政府要付 b+c+d（大國再加 e+f+g），政府收入減少。貿易條件只會變差，沒有利得可以抵銷 b+d，所以福利一定下降。這一欄就是圈題的答案。',
      quo: '<b>進口配額</b>：政府不收稅，中間那塊錢（<span lang="en">quota rents</span>）歸拿到進口許可證的人，所以政府收入不變。和關稅一樣，大國可能有貿易條件利得，所以福利不一定，小國一定下降。',
      ver: '<b>自願出口設限</b>：由出口國執行，中間那塊錢歸外國的政府或廠商，本國政府收入不變。這塊錢送給了外國，本國福利一定下降。'
    };
    function set(k) {
      $$('[data-col]', box).forEach(function (c) { c.classList.toggle('is-hot', c.dataset.col === k); });
      note.innerHTML = NOTE[k];
    }
    GM.segment($('#f3-seg'), function (b) { set(b.dataset.v); });
    set('sub');
  })();

  /* ───── 圖 4：題目變形器 ───── */
  (function fig4() {
    if (!$('#fig4')) return;
    var KEY = {
      'An export subsidy': { gov: 'decrease', w: 'decrease', zh: '出口補貼' },
      'A tariff': { gov: 'increase', w: 'have an ambiguous effect on', zh: '關稅' },
      'An import quota': { gov: 'have no effect on', w: 'have an ambiguous effect on', zh: '進口配額' },
      'A voluntary export restraint': { gov: 'have no effect on', w: 'decrease', zh: '自願出口設限' }
    };
    var GOVWHY = {
      'An export subsidy': '出口補貼要政府付錢（b+c+d），政府收入是 decrease。',
      'A tariff': '關稅是政府收的稅，政府收入是 increase。',
      'An import quota': '配額不收稅，中間那塊錢是拿到許可證的人的，政府收入是 have no effect on。',
      'A voluntary export restraint': 'VER 由出口國執行，中間那塊錢歸外國，本國政府收入是 have no effect on。'
    };
    var WWHY = {
      'An export subsidy': '補貼只有效率損失 b+d，大國再加貿易條件損失，福利一定 decrease。',
      'A tariff': '大國可能有貿易條件利得 e，福利 have an ambiguous effect on（小國才一定下降）。',
      'An import quota': '和關稅一樣，大國可能有貿易條件利得，福利 have an ambiguous effect on（小國一定下降）。',
      'A voluntary export restraint': '中間那塊錢送給外國，福利一定 decrease。'
    };
    var GOVWHO = { 'decrease': '出口補貼', 'increase': '關稅', 'have no effect on': '進口配額和 VER' };
    var WWHO = { 'decrease': '出口補貼和 VER', 'have an ambiguous effect on': '關稅和進口配額' };

    GM.morph('#fig4', {
      verdict: function (s) {
        var k = KEY[s.pol], okG = s.gov === k.gov, okW = s.w === k.w;
        if (okG && okW) {
          return {
            ok: true,
            text: GOVWHY[s.pol] + WWHY[s.pol] + (s.pol === 'An export subsidy' ? '這就是圈題的正解 D。' : '這是 Table 9-1 裡' + k.zh + '那一欄。')
          };
        }
        var parts = [];
        if (!okG) parts.push('政府收入那一格錯了：' + GOVWHY[s.pol] + '你選的「' + s.gov + '」是' + GOVWHO[s.gov] + '的寫法。');
        if (!okW) parts.push('整體福利那一格錯了：' + WWHY[s.pol] + '你選的「' + s.w + '」是' + WWHO[s.w] + '的寫法。');
        return { ok: false, text: parts.join('<br>') };
      }
    });
  })();

  /* ───── 圖 5：2025 期末考畫圖第 1 題 ───── */
  (function fig5() {
    if (!$('#f5-chart')) return;
    var stage = 0;
    var mk = GM.market('#f5-chart', {
      demand: { a: 10, b: 1 }, supply: { c: 0, d: 1 }, pw: 7,
      policy: 'subsidy', t: 0, numbers: true, x: [0, 10.5], y: [0, 10.5], show: [],
      aria: '2025 期末考畫圖第 1 題：供給 P = Q，需求 P = 10 − Q，世界價格 7，補貼 1',
      after: function (c) {
        var cp = c.compact;
        if (stage === 1 || stage === 3) {
          var p = stage === 1 ? 7 : 8, qd = 10 - p;
          c.area([[0, p], [0, 10], [qd, p]], 'p-f-mist');
          c.area([[0, 0], [0, p], [p, p]], 'p-f-box');
          c.label(qd + 0.4, 9.3, 'CS = ' + (stage === 1 ? '4.5' : '2'), { cls: 'p-lab--box' });
          c.label(p * 0.36, p * 0.62, 'PS = ' + (stage === 1 ? '24.5' : '32'), { anchor: 'middle', cls: 'p-lab--box' });
        }
        if (stage === 4) {
          c.label(5, 8.8, cp ? '補貼 1 × 6 = 6' : '補貼支出 = 1 × 6 = 6', { anchor: 'middle', cls: 'p-lab--box' });
        }
        if (stage === 5) {
          c.label(3.3, 8.7, cp ? 'b 0.5' : '消費扭曲 b = 0.5', { cls: 'p-lab--box' });
          c.label(cp ? 9.9 : 9.4, 5.6, cp ? 'd 0.5' : '生產扭曲 d = 0.5', { anchor: 'end', cls: 'p-lab--box' });
        }
      }
    });
    var NA = '待算';
    var STAT = [
      [NA, NA, NA, NA],
      ['4.5', '24.5', '0', '29'],
      ['4.5', '24.5', '0', '29'],
      ['2', '32', NA, NA],
      ['2', '32', '6', '28'],
      ['2', '32', '6', '28<small>（−1）</small>']
    ];
    var ids = ['#f5-cs', '#f5-ps', '#f5-g', '#f5-w'];
    GM.steps('#fig5', {
      onStep: function (i) {
        stage = i;
        var show = i === 4 ? ['b', 'c', 'd'] : (i === 5 ? ['b', 'd'] : []);
        mk.set({ t: i >= 2 ? 1 : 0, show: show });
        ids.forEach(function (id, k) { $(id).innerHTML = STAT[i][k]; });
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '14',
    code: 'CH09 Q12',
    questions: [
      {
        id: 'ch9-ex12', kind: 'circled', source: '老師圈題 Ch9 第 12 題',
        en: 'An export subsidy will ________ producer surplus, ________ consumer surplus, ________ government revenue, and ________ overall domestic national welfare.',
        zh: '出口補貼會 ________ 生產者剩餘、________ 消費者剩餘、________ 政府收入，並 ________ 國內的整體福利。',
        back: { href: '#a4', label: 'A4 四個空格，逐一對回' },
        options: [
          { en: 'increase; decrease; increase; have an ambiguous effect on', zh: '增加；減少；增加；不一定', why: '這是<b>關稅</b>那一欄。關稅政府收稅，大國可能有貿易條件利得；出口補貼是政府付錢，貿易條件只會變差。' },
          { en: 'increase; decrease; have no effect on; decrease', zh: '增加；減少；不影響；減少', why: '這是 <b>VER</b> 那一欄：政府收入不變，租歸外國。出口補貼的政府收入要減少，因為政府得付補貼。' },
          { en: 'increase; decrease; have no effect on; have an ambiguous effect on', zh: '增加；減少；不影響；不一定', why: '這是<b>進口配額</b>那一欄。補貼的第三格錯了（政府要付錢），第四格也錯了（補貼沒有貿易條件利得，福利一定下降）。' },
          { en: 'increase; decrease; decrease; decrease', zh: '增加；減少；減少；減少', why: '生產者 +(a+b+c)、消費者 −(a+b)、政府 −(b+c+d)、全國 −(b+d)。四格全對。', correct: true },
          { en: 'increase; increase; decrease; have an ambiguous effect on', zh: '增加；增加；減少；不一定', why: '國內價格上升，消費者一定受損，第二格就錯了。福利也不是不一定。' }
        ],
        explain: '前兩格四種政策都一樣（生產者增加、消費者減少），可以先刪掉 E。剩下看後兩格：出口補貼要政府付錢，所以政府收入 decrease；只有效率損失、沒有貿易條件利得，所以福利 decrease。'
      },
      {
        id: 'f25-mc12', kind: 'exam', source: '2025 期末考第 12 題', twist: '換說法',
        en: 'In the exporting country, an export subsidy will',
        zh: '在出口國，出口補貼會',
        back: { href: '#a2', label: 'A2 誰賺、誰賠、政府付多少' },
        options: [
          { en: 'help consumers and raise the overall economic welfare of the exporting country.', zh: '幫助消費者，並提高出口國的整體經濟福利。', why: '兩個都反了。國內價格上升，消費者受損；全國福利下降 b+d。' },
          { en: 'hurt consumers but raise the overall economic welfare of the exporting country.', zh: '傷害消費者，但提高出口國的整體經濟福利。', why: '消費者受損是對的，但生產者多得的 a+b+c 補不回消費者和政府付出的，全國福利是下降。' },
          { en: 'hurt consumers and lower the overall economic welfare of the exporting country.', zh: '傷害消費者，並降低出口國的整體經濟福利。', why: '國內價格上升，消費者少了 a+b；全國淨損失 b+d（大國再加 e+f+g）。', correct: true },
          { en: 'help consumers but lower economic welfare of the exporting country.', zh: '幫助消費者，但降低出口國的經濟福利。', why: '福利下降對，但補貼讓國內價格變高，消費者是受損，不是得利。' },
          { en: 'help consumers and have no effect on the economic welfare of the exporting country.', zh: '幫助消費者，且不影響出口國的經濟福利。', why: '兩個都錯。消費者受損，福利也一定改變（下降）。' }
        ],
        explain: '這題就是圈題的前兩格加最後一格，換成 help / hurt、raise / lower 的說法。補貼讓出口國的國內價格上升：消費者 hurt，全國福利 lower。'
      },
      {
        id: 'l14-own1', kind: 'own', source: '自編變化題', twist: '換國家大小',
        en: 'If a large country imposes an export subsidy, the price of its exports in world markets will ________ and its terms of trade will ________.',
        zh: '如果一個大國實施出口補貼，它的出口品在世界市場的價格會 ________，它的貿易條件會 ________。',
        back: { href: '#a3', label: 'A3 大國更慘' },
        options: [
          { en: 'rise; improve', zh: '上升；改善', why: '補貼讓大國拚命出口，世界上這項商品變多，價格是下跌，不是上升。' },
          { en: 'fall; improve', zh: '下跌；改善', why: '價格下跌對，但跌的是自己「賣出去」的東西，出口賣得更便宜，貿易條件是變差。改善是大國課關稅的情況。' },
          { en: 'fall; worsen', zh: '下跌；惡化', why: '外國付的價格 P<sub>S</sub>* = P<sub>S</sub> − s 下跌，出口品變便宜，貿易條件惡化，多出 e+f+g 的損失。', correct: true },
          { en: 'not change; not change', zh: '不變；不變', why: '這是小國的情況。題目說的是大國，大國的出口量大到會影響世界價格。' }
        ],
        explain: '投影片原句：In contrast to a tariff, an export subsidy worsens the terms of trade by lowering the price of exports in world markets. 關鍵是「和關稅相反」：關稅壓低的是進口價格（變好），補貼壓低的是出口價格（變差）。'
      },
      {
        id: 'l14-own2', kind: 'own', source: '自編變化題', twist: '換成計算',
        en: 'In a small country, the inverse supply of steel is P = Q and the inverse demand is P = 10 − Q. The world price is 7. If the government pays an export subsidy of 1 per unit exported, the quantity of exports will be',
        zh: '一個小國的鋼鐵反供給是 P = Q，反需求是 P = 10 − Q，世界價格 7。如果政府每出口一單位補貼 1，出口量會是',
        back: { href: '#c2', label: 'C2 2025 期末考畫圖第 1 題' },
        options: [
          { en: '4.', zh: '4。', why: '這是補貼前的出口量：7 − 3 = 4。補貼後國內價格變成 8，要重算。' },
          { en: '2.', zh: '2。', why: '2 是補貼後的國內消費量（10 − 8），不是出口。' },
          { en: '6.', zh: '6。', why: '國內價格 7 + 1 = 8，生產 8、消費 2，出口 8 − 2 = 6。', correct: true },
          { en: '8.', zh: '8。', why: '8 是補貼後的國內生產量，還要扣掉國內自己消費的 2。' }
        ],
        explain: '小國的世界價格不動，國內價格 = 世界價格 + 補貼 = 8。出口 = 國內生產 − 國內消費 = 8 − 2 = 6。'
      },
      {
        id: 'l14-own3', kind: 'own', source: '自編變化題', twist: '換成計算',
        en: 'Continuing the previous question (P = Q, P = 10 − Q, world price 7, export subsidy of 1), the export subsidy changes the national welfare of this small country by',
        zh: '承上題（P = Q、P = 10 − Q、世界價格 7、出口補貼 1），出口補貼讓這個小國的全國福利改變了',
        back: { href: '#c2', label: 'C2 2025 期末考畫圖第 1 題' },
        options: [
          { en: '+7.5', zh: '+7.5', why: '+7.5 只是生產者剩餘的增加（32 − 24.5），沒有扣掉消費者和政府的損失。' },
          { en: '−2.5', zh: '−2.5', why: '−2.5 只是消費者剩餘的減少（4.5 − 2）。' },
          { en: '−6', zh: '−6', why: '6 是政府的補貼支出（1 × 6），不是全國的淨損失。' },
          { en: '−1', zh: '−1', why: '7.5 − 2.5 − 6 = −1，也就是福利從 29 降到 28，等於 b + d = 0.5 + 0.5。', correct: true },
          { en: '0', zh: '0', why: '補貼不只是把錢從政府轉給生產者，還有 b、d 兩塊效率損失，所以福利不會不變。' }
        ],
        explain: '全國福利的變化 = 生產者得到 − 消費者損失 − 政府支出 = 7.5 − 2.5 − 6 = −1。也可以直接算兩個效率損失三角形：½ × 1 × 1 + ½ × 1 × 1 = 1。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
