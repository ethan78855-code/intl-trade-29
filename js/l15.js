/* 第 15 關：自願出口設限（Ch9 圈題第 14 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var n = function (v) { return GM.num(v, 2); };

  /* 為了說明而舉的市場：需求 P = 10 − Q，供給 P = Q，世界價格 2
     進口上限 m 時，國內價格 P = (10 − m) / 2，等效關稅 t = P − 2 = 3 − m/2 */
  var DEM = { a: 10, b: 1 }, SUP = { c: 0, d: 1 }, PW = 2;
  function tFor(m) { return 3 - m / 2; }

  /* ───── 圖 1：配額數量 → 國內價格 ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var mk = GM.market('#f1-chart', {
      demand: DEM, supply: SUP, pw: PW, policy: 'quota', t: tFor(2),
      numbers: true, show: [], x: [0, 10.5], y: [0, 10.5],
      aria: '進口配額讓國內價格高於世界價格 2 的供需圖'
    });
    GM.range('#f1-q', function (m) {
      var r = mk.set({ t: tFor(m) });
      $('#f1-qo').textContent = m;
      $('#f1-s').textContent = n(r.qs1);
      $('#f1-d').textContent = n(r.qd1);
      $('#f1-p').textContent = n(r.p1);
      $('#f1-t').textContent = n(r.t);
      var note = $('#f1-note');
      if (m >= 6) {
        note.className = 'fig__note';
        note.innerHTML = '配額 6 單位剛好等於自由貿易時的進口量，<b>沒有綁住任何人</b>（not binding），價格停在世界價格 2。';
      } else if (m === 0) {
        note.className = 'fig__note is-stop';
        note.innerHTML = '配額是 0，等於完全不能進口。國內價格回到國內供需相等的 <b>5</b>，生產和消費都是 5 單位。';
      } else {
        note.className = 'fig__note';
        note.innerHTML = '國內價格 <b>' + n(r.p1) + '</b>：國內生產 ' + n(r.qs1) + ' + 進口 ' + m + ' = 消費 ' + n(r.qd1) + '。換成每單位 ' + n(r.t) + ' 的關稅，結果完全一樣。';
      }
    });
  })();

  /* ───── 圖 2：美國糖配額（課本 Figure 9-13） ─────
     用直線連過圖上的點：供給過 (1.8, 275)、(2.7, 426)；需求過 (6.9, 275)、(5.7, 426) */
  (function fig2() {
    if (!$('#f2-chart')) return;
    var sd = 151 / 0.9, db = 151 / 1.2;
    var mk = GM.market('#f2-chart', {
      demand: { a: 275 + db * 6.9, b: db }, supply: { c: 275 - sd * 1.8, d: sd },
      pw: 275, policy: 'quota', t: 0, numbers: true, show: [],
      x: [0, 8], y: [150, 700],
      xLabel: '糖（百萬噸）', yLabel: '價格（美元／噸）',
      aria: '美國糖配額：世界價格每噸 275 美元，配額讓美國價格漲到 426 美元'
    });
    GM.steps('#fig2', {
      onStep: function (i) {
        mk.set({
          t: i === 0 ? 0 : 151,
          show: i < 2 ? [] : null,
          hi: i === 3 ? ['c'] : null
        });
      }
    });
  })();

  /* ───── 圖 3：關稅、配額、VER 比一比 ───── */
  (function fig3() {
    if (!$('#f3-chart')) return;
    var pol = 'ver', m = 2;
    var mk = GM.market('#f3-chart', {
      demand: DEM, supply: SUP, pw: PW, policy: pol, t: tFor(m),
      numbers: true, x: [0, 10.5], y: [0, 10.5],
      aria: '同樣的國內價格下，關稅、配額、VER 的面積 a、b、c、d'
    });
    var bars = GM.bars('#f3-bars', { signed: true, digits: 2 });
    var WHO = { tariff: '本國政府，是關稅收入', quota: '本國許可證持有人，是配額租', ver: '外國，配額租被外國賺走' };

    function paint() {
      var r = mk.set({ policy: pol, t: tFor(m) });
      var c = r.areas.c, home = pol === 'ver' ? 0 : c;
      bars.set([
        { label: '消費者剩餘', note: '−(a+b+c+d)', value: r.dCS },
        { label: '生產者剩餘', note: '+a', value: r.dPS },
        { label: pol === 'tariff' ? '政府收入' : (pol === 'quota' ? '許可證持有人' : '本國拿到的 c'), note: pol === 'ver' ? 'c 歸外國' : '+c', value: home, cls: pol === 'ver' ? 'is-mist' : null },
        { label: '整體福利', note: pol === 'ver' ? '−(b+c+d)' : '−(b+d)', value: r.dW, total: true }
      ], 18);
      $('#f3-mo').textContent = m;
      var note = $('#f3-note');
      note.className = 'fig__note' + (pol === 'ver' ? ' is-stop' : '');
      note.innerHTML = '國內價格 <b>' + n(r.p1) + '</b>，進口 ' + n(r.m1) + ' 單位。c = ' + n(r.p1 - r.p0) + ' × ' + n(r.m1) + ' = <b>' + n(c) + '</b>，歸' + WHO[pol] + '。本國整體福利 <b>' + n(r.dW) + '</b>。';
    }

    GM.segment($('#f3-pol'), function (b) { pol = b.dataset.v; paint(); });
    GM.range('#f3-m', function (v) { m = v; paint(); });
  })();

  /* ───── 圖 4：Table 9-1 ───── */
  (function fig4() {
    var box = $('#f4-tbl');
    if (!box) return;
    var rows = $$('tbody tr', box);
    var NOTE = {
      tariff: '關稅：政府收入<b>增加</b>（c，大國再加 e）。整體福利是 e − (b + d)，大國<b>不一定</b>，小國沒有 e，一定下降。',
      subsidy: '出口補貼：政府要發錢，收入<b>減少</b>。補貼只有扭曲損失，大國還會壓低自己的出口價格，整體福利一定<b>下降</b>。',
      quota: '進口配額：政府收入<b>不變</b>，c 是本國許可證持有人的配額租。和關稅一樣，整體福利<b>不一定</b>，小國一定下降。',
      ver: 'VER：政府收入<b>不變</b>，配額租歸外國。本國沒有任何東西可以抵銷 b + c + d，整體福利一定<b>下降</b>。這就是圈題的答案。',
      qv: '前三格完全一樣，差別只在<b>整體福利</b>那一格（政府收入的括號也透露了原因）：租歸本國的配額是「不一定」，租歸外國的 VER 是「下降」。'
    };
    function set(v) {
      rows.forEach(function (r) {
        var on = v === 'qv' ? (r.dataset.r === 'quota' || r.dataset.r === 'ver') : r.dataset.r === v;
        r.classList.toggle('is-hot', on);
        var cells = $$('td', r);
        cells.forEach(function (td, k) { td.classList.toggle('l15-diff', v === 'qv' && on && k === 3); });
      });
      $('#f4-note').innerHTML = NOTE[v];
    }
    GM.segment($('#f4-seg'), function (b) { set(b.dataset.v); });
    set('ver');
  })();

  /* ───── 圖 5：這塊錢歸誰 ───── */
  (function fig5() {
    if (!$('#f5')) return;
    GM.sorter('#f5', {
      bins: [
        { id: 'gov', label: '本國政府' },
        { id: 'hold', label: '本國許可證持有人' },
        { id: 'for', label: '外國' },
        { id: 'none', label: '沒有人拿到' }
      ],
      items: [
        { text: '課關稅之後，價差乘上進口量那一塊 c', bin: 'gov', why: '關稅是稅，c 就是政府的關稅收入，等於 t 乘上進口量。' },
        { text: '本國政府發進口許可證給本國進口商，限制進口之後的價差 c', bin: 'hold', why: '這是配額租（quota rents）。政府沒收錢，拿許可證的人低價買進、高價賣出，賺走價差。' },
        { text: 'The profits or rents from this policy are earned by foreign governments or foreign producers.', lang: 'en', bin: 'for', why: '這是投影片講 VER 的原句。出口國執行限量，價差歸外國政府或外國生產者。' },
        { text: '日本依協定自我限制出口到美國的數量，美國國內價格上漲的那一塊價差', bin: 'for', why: '這是 VER。用高價賣進美國的是日本的出口商，c 歸外國。' },
        { text: 'Foreigners sell a restricted quantity at an increased price.', lang: 'en', bin: 'for', why: '外國人賣得少但賣得貴，多出來的價差被外國人賺走。這也是投影片講 VER 的句子。' },
        { text: '本地自製率要求之下，政府收入和配額租這兩筆錢', bin: 'none', why: '投影片說本地自製率要求既不產生政府收入，也不產生配額租。較貴的零件成本攤進最終產品的價格，轉嫁給消費者，國內的零件廠因此受到保護。' },
        { text: '任何一種限制進口的政策下，三角形 b 和 d', bin: 'none', why: 'b 是生產扭曲、d 是消費扭曲，是整個社會白白損失掉的部分，沒有任何人拿到。' }
      ]
    });
  })();

  /* ───── 圖 6：題目變形器 ───── */
  (function fig6() {
    if (!$('#fig6')) return;
    var TXT = {
      'voluntary export restraint': {
        'have no effect on|decrease': [true, '這句話是對的', 'VER 不是稅，政府收入不變；配額租被外國賺走，本國沒有東西可以抵銷損失，整體福利一定下降。這就是圈題的正確答案 C。'],
        'have no effect on|have an ambiguous effect on': [false, '這句話是錯的', '前三格對了，但這是進口配額的答案（練習題第 13 題）。配額租歸本國時，大國可能有貿易條件利得，福利才會不一定。VER 的租歸外國，福利一定下降。'],
        'increase|decrease': [false, '這句話是錯的', 'VER 不是稅，進口國政府收不到錢，政府收入不會增加。會增加政府收入的是關稅。'],
        'increase|have an ambiguous effect on': [false, '這句話是錯的', '這是關稅的組合，也是圈題的選項 A。VER 不收稅，政府收入不變；租歸外國，福利一定下降。'],
        'decrease|decrease': [false, '這句話是錯的', '這是出口補貼的組合，也是圈題的選項 B。VER 之下政府沒有花錢，收入不會減少。'],
        'decrease|have an ambiguous effect on': [false, '這句話是錯的', '兩格都錯。VER 不需要政府花錢，政府收入不變；租歸外國，福利不是不一定，而是一定下降。']
      },
      'import quota': {
        'have no effect on|have an ambiguous effect on': [true, '這句話是對的', '這是練習題第 13 題的答案 B，照 Table 9-1：政府收入不變（租歸許可證持有人），整體福利不一定，小國才一定下降。'],
        'have no effect on|decrease': [false, '這句話是錯的', '這是 VER 的答案。配額租在本國人手上，大國還可能有貿易條件利得，所以 Table 9-1 寫的是不一定（小國下降）。題目沒說小國，就選 ambiguous。'],
        'increase|have an ambiguous effect on': [false, '這句話是錯的', '最後一格對了，但這是關稅的組合。配額不是稅，價差變成配額租，政府收入不變。'],
        'increase|decrease': [false, '這句話是錯的', '配額不會增加政府收入，那是關稅。最後一格也不對，配額的福利是不一定。'],
        'decrease|decrease': [false, '這句話是錯的', '這是出口補貼的組合。配額不需要政府花錢，收入不會減少。'],
        'decrease|have an ambiguous effect on': [false, '這句話是錯的', '最後一格對了，但政府沒有花錢，收入不會減少，應該是不變。']
      },
      'tariff': {
        'increase|have an ambiguous effect on': [true, '這句話是對的', '這是 Table 9-1 的關稅那一欄：政府收到關稅收入，整體福利是 e − (b + d)，大國不一定，小國一定下降。'],
        'increase|decrease': [false, '這句話是錯的', '只有小國一定下降。題目沒說小國，大國可能因為貿易條件利得 e 而變好，所以要選 ambiguous。'],
        'have no effect on|have an ambiguous effect on': [false, '這句話是錯的', '關稅是稅，政府收入會增加，等於每單位關稅乘上進口量。收入不變的是配額。'],
        'have no effect on|decrease': [false, '這句話是錯的', '這是 VER 的組合。關稅會帶來政府收入，福利也不一定下降。'],
        'decrease|decrease': [false, '這句話是錯的', '這是出口補貼的組合。關稅是政府收錢，不是花錢。'],
        'decrease|have an ambiguous effect on': [false, '這句話是錯的', '關稅讓政府收入增加，不是減少。']
      }
    };
    GM.morph('#fig6', {
      verdict: function (s) {
        var r = TXT[s.pol][s.gov + '|' + s.w];
        return { ok: r[0], title: r[1], text: r[2] };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '15',
    code: 'CH09 Q14',
    questions: [
      {
        id: 'ch9-ex14', kind: 'circled', source: '老師圈題 Ch9 第 14 題',
        en: 'A voluntary export restraint will ________ producer surplus, ________ consumer surplus, ________ government revenue, and ________ overall domestic national welfare.',
        zh: '自願出口設限會 ________ 生產者剩餘、________ 消費者剩餘、________ 政府收入，並 ________ 本國的整體福利。',
        back: { href: '#a3', label: 'A3 自願出口設限' },
        options: [
          { en: 'increase; decrease; increase; have an ambiguous effect on', zh: '增加；減少；增加；不一定', why: '這是關稅那一欄。VER 不是稅，進口國政府收不到錢；租歸外國，福利也不是不一定。' },
          { en: 'increase; decrease; decrease; decrease', zh: '增加；減少；減少；減少', why: '這是出口補貼那一欄。補貼要政府花錢，收入才會減少；VER 之下政府沒有花錢。' },
          { en: 'increase; decrease; have no effect on; decrease', zh: '增加；減少；沒有影響；減少', why: '價格上漲，生產者得到、消費者損失；VER 不是稅，政府收入不變；配額租被外國賺走，整體福利一定下降。', correct: true },
          { en: 'increase; decrease; have no effect on; have an ambiguous effect on', zh: '增加；減少；沒有影響；不一定', why: '這是進口配額那一欄（練習題第 13 題）。配額租留在本國時福利才會不一定；VER 的租歸外國，一定下降。' },
          { en: 'increase; increase; decrease; have an ambiguous effect on', zh: '增加；增加；減少；不一定', why: '國內價格上漲，消費者剩餘不可能增加，第二格就錯了。' }
        ],
        explain: '前兩格四種政策都一樣（PS 增加、CS 減少），先看第三格：VER 不收稅也不花錢，是 <span lang="en">have no effect on</span>，剩下 C 和 D。再看最後一格：VER 的 <span lang="en">rents</span> 歸 <span lang="en">foreigners</span>，本國損失 b + c + d，所以是 <span lang="en">decrease</span>。'
      },
      {
        id: 'ch9-ex13', kind: 'ex', source: '老師練習題 Ch9 第 13 題', twist: '換政策',
        en: 'An import quota will ________ producer surplus, ________ consumer surplus, ________ government revenue, and ________ overall domestic national welfare.',
        zh: '進口配額會 ________ 生產者剩餘、________ 消費者剩餘、________ 政府收入，並 ________ 本國的整體福利。',
        back: { href: '#b1', label: 'B1 Table 9-1 四種政策的總表' },
        options: [
          { en: 'increase; decrease; increase; have an ambiguous effect on', zh: '增加；減少；增加；不一定', why: '這是關稅那一欄。配額不是稅，價差變成配額租，政府收入不變。' },
          { en: 'increase; decrease; have no effect on; have an ambiguous effect on', zh: '增加；減少；沒有影響；不一定', why: 'Table 9-1 的配額欄：租歸許可證持有人，政府收入不變；整體福利不一定（小國下降）。', correct: true },
          { en: 'increase; decrease; decrease; decrease', zh: '增加；減少；減少；減少', why: '這是出口補貼那一欄。配額不需要政府花錢。' },
          { en: 'increase; decrease; have no effect on; decrease', zh: '增加；減少；沒有影響；減少', why: '這是 VER 那一欄，也就是上一題的答案。配額租留在本國，大國還可能有貿易條件利得，所以課本寫的是不一定。' },
          { en: 'increase; increase; decrease; have an ambiguous effect on', zh: '增加；增加；減少；不一定', why: '國內價格上漲，消費者剩餘不可能增加。' }
        ],
        explain: '和圈題只差主角。配額和 VER 前三格完全一樣，差在最後一格：配額的租在本國人手上，福利和關稅一樣是 <span lang="en">ambiguous</span>（小國才一定下降）；VER 的租在外國人手上，一定下降。'
      },
      {
        id: 'l15-own1', kind: 'own', source: '自編變化題', twist: '問誰要求',
        en: 'Voluntary export restraints are usually',
        zh: '自願出口設限通常是',
        back: { href: '#b2', label: 'B2 出口國為什麼願意「自願」' },
        options: [
          { en: 'requested by the importing country.', zh: '由進口國要求的。', why: '投影片原句：These restraints are usually requested by the importing country。名字叫自願，其實是進口國要求的。', correct: true },
          { en: "requested by the exporting country's consumers.", zh: '由出口國的消費者要求的。', why: '出口國的消費者跟這件事沒有關係，受影響的是進口國的消費者，而且他們是受害的一方。' },
          { en: "imposed by the importing country's government.", zh: '由進口國政府實施的。', why: '由進口國實施的是進口配額。VER 是由出口國實施，這是它和配額唯一的差別。' },
          { en: "a source of tariff revenue for the importing country's government.", zh: '進口國政府關稅收入的來源。', why: 'VER 不是關稅，進口國政府收不到任何錢，租歸外國。' }
        ],
        explain: '記住兩個方向：VER 由 <span lang="en">exporting country</span> 實施（imposed），通常由 <span lang="en">importing country</span> 要求（requested）。老師最常把這兩個國家對調。'
      },
      {
        id: 'l15-own2', kind: 'own', source: '自編變化題', twist: '和配額比',
        en: 'Unlike an import quota, a voluntary export restraint',
        zh: '和進口配額不同，自願出口設限',
        back: { href: '#a3', label: 'A3 自願出口設限' },
        options: [
          { en: 'raises the price of the good in the importing country.', zh: '會提高進口國的商品價格。', why: '配額也會推高國內價格，這是兩者共同的地方，不是差別。' },
          { en: "generates revenue for the importing country's government.", zh: '會為進口國政府帶來收入。', why: '兩者都不會。配額和 VER 的政府收入都是不變，會帶來收入的是關稅。' },
          { en: 'lets foreign governments or foreign producers earn the rents.', zh: '讓外國政府或外國生產者賺走租。', why: '投影片：The profits or rents from this policy are earned by foreign governments or foreign producers。配額的租歸許可證持有人，VER 的租歸外國。', correct: true },
          { en: 'is imposed by the importing country.', zh: '由進口國實施。', why: '方向反了。由進口國實施的是配額，VER 由出口國實施。' }
        ],
        explain: '題目問的是「不同」的地方，所以兩者都有的效果（價格上漲）要刪掉。VER 和配額的差別只有一個：由出口國執行，所以租歸外國。'
      },
      {
        id: 'l15-own3', kind: 'own', source: '自編變化題', twist: '和關稅比',
        en: 'Compared with a tariff that restricts imports by the same amount, a voluntary export restraint leaves the importing country',
        zh: '和一個把進口限制到同樣數量的關稅相比，自願出口設限讓進口國',
        back: { href: '#fig3', label: '圖 3 關稅、配額、VER 比一比' },
        options: [
          { en: 'better off, because the domestic price rises by less.', zh: '比較好，因為國內價格漲得比較少。', why: '進口量一樣，國內價格就一樣。兩種政策的價格、生產、消費完全相同。' },
          { en: 'equally well off, because the domestic price rises by the same amount.', zh: '一樣好，因為國內價格上漲的幅度一樣。', why: '價格確實一樣，所以 a、b、d 都一樣；但中間那塊 c 的歸屬不同，福利不會一樣。' },
          { en: 'worse off, because the revenue that the tariff would have raised is earned by foreigners.', zh: '比較差，因為原本會變成關稅收入的那一塊被外國人賺走。', why: '關稅時 c 是本國政府的收入，本國只損失 b + d；VER 時 c 歸外國，本國損失 b + c + d。', correct: true },
          { en: 'better off, because the government collects the quota rents.', zh: '比較好，因為政府收到配額租。', why: 'VER 的配額租歸外國政府或外國生產者，不是本國政府。' }
        ],
        explain: '進口量一樣，價格就一樣，a、b、d 三塊都相同。唯一的差別是 c：關稅留在本國政府，VER 送給外國。所以 VER 比效果相同的關稅更傷本國。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
