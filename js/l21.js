/* 第 21 關：幼稚產業論（Ch11 圈題第 3 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;

  /* ───── 圖 1：保護幾年，成本追不追得上世界價格（數字是舉例） ───── */
  (function fig1() {
    var host = $('#f1-chart'), slider = $('#f1-t');
    if (!host || !slider) return;

    /* 開工後第 0 到 15 年，每台的成本（美元）。只要每年都開工就照這條路下降 */
    var C = [160, 147, 135, 125, 117, 110, 104, 99, 95, 91, 88, 85, 83, 81, 79, 78];
    var PW = 100, N = 15, TMAX = 12;
    var GROWN = 7;                                         /* 做滿 7 年，成本才低於世界價格 */
    var CROSS = 6 + (C[6] - PW) / (C[6] - C[7]);           /* 成本線穿過世界價格的位置：6.8 年 */
    var T = +slider.value;
    var out = $('#f1-to'), costEl = $('#f1-cost'), resEl = $('#f1-res'), note = $('#f1-note');
    var ctl = null;

    function pts(a, b) {
      var r = [], i;
      for (i = a; i <= b; i++) r.push([i, C[i]]);
      return r;
    }

    var pl = GM.plot(host, {
      x: [0, N], y: [40, 180],
      xLabel: '開工後幾年', yLabel: '每台的成本（美元）',
      xTicks: [0, 3, 6, 9, 12, 15], xTicksCompact: [0, 5, 10, 15],
      yTicks: [70, 100, 130, 160],
      aria: function () {
        var s = '新工廠每台的成本從 160 美元逐年下降，世界價格固定 100 美元。';
        if (T === 0) return s + '沒有保護，工廠沒有開工，成本停在 160 美元。';
        if (T >= GROWN) return s + '保護 ' + T + ' 年後拿掉，成本 ' + C[T] + ' 美元，低於世界價格，工廠站得住。';
        return s + '保護 ' + T + ' 年就拿掉，成本 ' + C[T] + ' 美元，還高於世界價格，工廠關門。';
      },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(TMAX, Math.round(x)));
        if (v !== T && ctl) ctl.set(v);
      },
      draw: function (c) {
        var ok = T >= GROWN;

        /* 紅色：保護期間每台比世界價格多花的。綠色：長大後每台比世界價格省下的 */
        if (T > 0) {
          var red = [[0, PW]].concat(pts(0, Math.min(T, 6)));
          red.push(ok ? [CROSS, PW] : [T, PW]);
          c.area(red, 'p-f-stop2');
        }
        if (ok) c.area([[CROSS, PW]].concat(pts(GROWN, N)).concat([[N, PW]]), 'p-f-go');

        /* 世界價格 */
        c.line(0, PW, N, PW, 'p-alt p-thin');
        c.label(N, PW, '世界價格 100', { anchor: 'end', dy: -9, cls: 'p-lab--mist' });

        /* 成本：實線是工廠真的走到的，虛線是關廠之後沒走到的 */
        if (ok) {
          c.path(pts(0, N), 'p-main');
        } else {
          c.path(pts(T, N), 'p-soft p-dash');
          if (T > 0) c.path(pts(0, T), 'p-main');
        }

        /* 拿掉保護的那一年 */
        c.vguide(T, 180);
        c.label(T, 180, T === 0 ? '沒有保護' : '拿掉保護', {
          anchor: T >= 10 ? 'end' : 'start', dx: T >= 10 ? -7 : 7, dy: 13, cls: 'p-lab--small p-lab--mist'
        });
        c.dot(0, C[0], T === 0 ? 'p-dot--stop' : '');
        if (T > 0) c.dot(T, C[T], ok ? 'p-dot--go' : 'p-dot--stop');
        if (!ok) c.label(T, C[T], T === 0 ? '賣不掉，沒開工' : '關廠', { dx: 13, dy: 5, cls: 'p-lab--stop' });
      }
    });

    ctl = GM.range(slider, function (v) {
      T = v;
      var cost = C[T], ok = T >= GROWN;
      out.innerHTML = T + '<small>年</small>';
      costEl.innerHTML = cost + '<small>美元</small>';
      resEl.textContent = T === 0 ? '沒有開工' : (ok ? '站得住' : '關廠');
      if (T === 0) {
        note.className = 'fig__note';
        note.innerHTML = '<b>自由貿易，沒有保護。</b>外國貨 100 美元，自己做要 160 美元，一台都賣不掉。沒有產量就沒有經驗，成本停在 160 美元，虛線那條路一步也沒走。';
      } else if (ok) {
        note.className = 'fig__note is-go';
        note.innerHTML = '<b>保護 ' + T + ' 年，長大了。</b>拿掉保護時成本 ' + cost + ' 美元，比世界價格便宜 ' + (PW - cost) + ' 美元，之後不靠保護也賣得掉。' +
          (T > GROWN ? '成本在做滿 7 年時就低於世界價格，之後的保護已經沒有必要。' : '');
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '<b>保護 ' + T + ' 年就拿掉，太早了。</b>成本降到 ' + cost + ' 美元，還比世界價格貴 ' + (cost - PW) + ' 美元。保護一拿掉工廠就賣不掉，前面 ' + T + ' 年多花的錢也收不回來。';
      }
      if (pl) pl.redraw();
    });
  })();

  /* ───── 圖 2：現在的成本、做熟之後的成本，和世界價格比（數字是舉例） ───── */
  (function fig2() {
    var host = $('#f2-bars'), sNow = $('#f2-now'), sLater = $('#f2-later');
    if (!host || !sNow || !sLater) return;

    var PW = 100;
    var bars = GM.bars(host, { unit: '美元', digits: 0 });
    var oNow = $('#f2-nowo'), oLater = $('#f2-latero'), note = $('#f2-note');

    function tone(v) { return v > PW ? 'is-stop' : 'is-go'; }
    function sells(v) { return v > PW ? '比世界價格貴，賣不掉' : '不比世界價格貴，賣得掉'; }
    function cmp(v) { return v > PW ? '比世界價格貴' : (v < PW ? '比世界價格便宜' : '和世界價格一樣'); }

    function upd() {
      var now = +sNow.value, later = +sLater.value;
      if (later > now) {                    /* 做熟之後不會比現在貴 */
        later = now;
        sLater.value = later;
        GM.paintRange(sLater);
      }
      oNow.innerHTML = now + '<small>美元</small>';
      oLater.innerHTML = later + '<small>美元</small>';
      bars.set([
        { label: '現在的成本', note: sells(now), value: now, cls: tone(now) },
        { label: '世界價格', note: '外國老廠商賣的價格', value: PW, cls: 'is-hull' },
        { label: '做熟之後的成本', note: sells(later), value: later, cls: tone(later) }
      ], 180);

      if (now <= PW) {
        note.className = 'fig__note';
        note.innerHTML = '<b>現在就有比較利益。</b>現在的成本 ' + now + ' 美元，' + cmp(now) + '，自己就賣得掉，不需要保護。少了 potential 的那種說法講的是這一種，它不是幼稚產業。';
      } else if (later <= PW) {
        note.className = 'fig__note is-go';
        note.innerHTML = '<b>有潛在的比較利益。</b>現在 ' + now + ' 美元，比世界價格貴，賣不掉；做熟之後 ' + later + ' 美元，' + cmp(later) + '，賣得掉。幼稚產業論講的就是這一種。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '<b>沒有比較利益，也沒有潛力。</b>做熟之後還要 ' + later + ' 美元，還是比世界價格貴。保護一拿掉就賣不掉，只能一直保護下去。它不是幼稚產業。';
      }
    }

    GM.range(sNow, upd);
    GM.range(sLater, upd);
  })();

  /* ───── 圖 3：先課關稅、邊做邊學、再拿掉關稅（數字是舉例） ───── */
  (function fig3() {
    var fig = $('#fig3'), host = $('#f3-chart');
    if (!fig || !host) return;

    var OLD = 3, NEW = 1;                 /* 供給線 P = c + Q 的截距：學會之前 3，學會之後 1 */
    var mk = null;
    mk = GM.market(host, {
      demand: { a: 12, b: 1 }, supply: { c: OLD, d: 1 }, pw: 4, t: 0, policy: 'tariff', numbers: true,
      aria: '小國的供需圖：世界價格 4，課關稅 2 之後國內價格是 6；本國廠商學會之後，供給線整條往下移。',
      after: function (c) {
        if (mk && mk.state.c !== OLD) c.line(0, OLD, c.y1 - OLD, c.y1, 'p-soft p-dash');
      }
    });

    var STATES = [
      { t: 0, c: OLD },     /* 自由貿易：本國產量 1，進口 7 */
      { t: 2, c: OLD },     /* 關稅 2：價格 6，本國產量 3，進口 3；a=4 b=2 c=6 d=2 */
      { t: 2, c: NEW },     /* 學會之後：價格 6，本國產量 5，進口 1 */
      { t: 0, c: NEW },     /* 拿掉關稅：價格 4，本國產量 3，進口 5 */
      { t: 0, c: OLD }      /* 成本沒降就拿掉：回到本國產量 1 */
    ];
    GM.steps(fig, { onStep: function (i) { mk.set(STATES[i]); } });
  })();

  /* ───── 圖 4：哪些話是幼稚產業論說的 ───── */
  GM.sorter('#f4-sort', {
    bins: [{ id: 'yes', label: '符合' }, { id: 'no', label: '不符合' }],
    items: [
      {
        text: 'Developing countries have a potential comparative advantage in manufacturing.', lang: 'en', bin: 'yes',
        why: '這就是論點本身：製造業，而且是潛在的。'
      },
      {
        text: 'Developing countries already have a comparative advantage in manufacturing.', lang: 'en', bin: 'no',
        why: 'already 是現在就有。現在就有的產業自己賣得掉，不需要保護；論點說的是 potential。'
      },
      {
        text: 'New industries cannot initially compete with well-established industries in other countries.', lang: 'en', bin: 'yes',
        why: '新產業一開始比不過外國已經站穩的產業，這是它需要保護的原因。'
      },
      {
        text: 'Governments should protect new industries permanently.', lang: 'en', bin: 'no',
        why: '論點說的是 temporarily：保護到產業長大就拿掉，不是永久保護。'
      },
      {
        text: 'Governments should temporarily support new industries until they can compete internationally.', lang: 'en', bin: 'yes',
        why: '暫時扶植，直到產業能在國際上競爭。這是論點的結論。'
      },
      {
        text: 'Comparative advantage is irrelevant to economic growth.', lang: 'en', bin: 'no',
        why: '幼稚產業論整個建立在比較利益上，只是看的是以後的比較利益。'
      },
      {
        text: 'Developing countries have no chance to compete with industrialized countries.', lang: 'en', bin: 'no',
        why: '剛好相反。論點認為新產業長大以後比得過，所以才值得暫時保護。'
      }
    ]
  });

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var errs = [];
      if (s.have === 'a') errs.push('少了 potential，意思變成現在就有比較利益。現在就有，產業自己賣得掉，不需要保護。');
      if (s.have === 'no') errs.push('說沒有比較利益，等於說做熟了也比不過，那就沒有保護的理由。論點說的是有潛力。');
      if (s.sector === 'agricultural goods') errs.push('幼稚產業論要扶植的是製造業，不是農產品。');
      if (s.how === 'permanently protect') errs.push('保護是暫時的（temporarily），產業長大就拿掉，不是永久保護。');
      if (s.how === 'not support') errs.push('論點的結論是政府應該暫時扶植新產業；主張不扶植，就不是幼稚產業論。');
      if (!errs.length) {
        return { ok: true, title: '這句話是對的', text: '製造業、潛在的、暫時的，三個地方都對。這就是幼稚產業論，前半句也是圈題要你選的說法。' };
      }
      return {
        ok: false,
        title: errs.length === 1 ? '這句話是錯的' : '這句話有 ' + errs.length + ' 個地方不對',
        text: errs.join('')
      };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '21',
    code: 'CH11 Q03',
    questions: [
      {
        id: 'ch11-ex03', kind: 'circled', source: '老師圈題 Ch11 第 3 題',
        en: 'The infant industry argument is that',
        zh: '幼稚產業論的主張是',
        back: { href: '#a3', label: 'A3 三種產業' },
        options: [
          { en: 'comparative advantage is irrelevant to economic growth.', zh: '比較利益和經濟成長無關。', why: '幼稚產業論整個建立在比較利益上，只是看的是以後的比較利益，不是無關。' },
          { en: 'developing countries have a comparative advantage in agricultural goods.', zh: '開發中國家在農產品有比較利益。', why: '產業不對。幼稚產業論要扶植的是製造業，這一句講的頂多是現況。' },
          { en: 'developing countries have a comparative advantage in manufacturing.', zh: '開發中國家在製造業有比較利益。', why: '少了 potential。現在就有比較利益的產業自己賣得掉，不需要保護。最容易選錯的就是這個。' },
          { en: 'developing countries have a potential comparative advantage in manufacturing.', zh: '開發中國家在製造業有潛在的比較利益。', why: '製造業加上 potential：現在比不過，做熟之後比得過，所以值得暫時保護。', correct: true },
          { en: 'developing countries have no chance to compete with industrialized countries.', zh: '開發中國家沒有機會和工業國競爭。', why: '剛好相反。論點認為新產業長大以後能競爭，所以才要先保護它。' }
        ],
        explain: '先看產業：論點談的是 manufacturing，可以刪掉農產品。再看時間：比較利益是「以後會有」，所以要有 potential。C 和 D 只差這一個字。'
      },
      {
        id: 'ch11-ex01', kind: 'ex', source: '老師練習題 Ch11 第 1 題', twist: '換問題',
        en: 'The infant industry argument was an important theoretical basis for',
        zh: '幼稚產業論是下列哪一項的重要理論基礎？',
        back: { href: '#b1', label: 'B1 進口替代工業化' },
        options: [
          { en: 'neo-colonialist theory of international exploitation.', zh: '新殖民主義的國際剝削理論。', why: '幼稚產業論談的是保護本國的新產業，不是誰剝削誰。' },
          { en: 'import-substituting industrialization.', zh: '進口替代工業化。', why: '限制進口、扶植本國製造業的政策，主要理由就是幼稚產業論。', correct: true },
          { en: 'historiography of the industrial revolution in Western Europe.', zh: '西歐工業革命的歷史研究。', why: '歷史研究不是貿易政策，和這個論點無關。' },
          { en: 'the East-Asian miracle.', zh: '東亞奇蹟。', why: '東亞的高成長走的是出口導向（export-oriented growth），是第 25 關的主題。' },
          { en: 'the reduction of tariffs on Western Europe.', zh: '降低對西歐的關稅。', why: '幼稚產業論是主張保護的理由，不會是降低關稅的理論基礎。' }
        ],
        explain: '幼稚產業論是理由，進口替代工業化是做法。題目問 theoretical basis，就是問這個理由撐起了哪一種政策。'
      },
      {
        id: 'ch11-ex02', kind: 'ex', source: '老師練習題 Ch11 第 2 題', twist: '給做法，問名字',
        en: 'Which trade strategy have developing countries used to restrict imports of manufactured goods so that the domestic market is preserved for home producers?',
        zh: '開發中國家曾經用哪一種貿易策略限制工業產品的進口，把國內市場保留給本國生產者？',
        back: { href: '#b1', label: 'B1 進口替代工業化' },
        options: [
          { en: 'international commodity agreement', zh: '國際商品協定', why: '商品協定處理的是原料和農產品的價格，不是限制工業產品進口。' },
          { en: 'export promotion', zh: '出口促進', why: '方向相反：這是鼓勵把產品賣到國外，不是把國內市場留給本國廠商。' },
          { en: 'multilateral contract', zh: '多邊契約', why: '不是一種發展策略，湊數的名詞。' },
          { en: 'import substitution', zh: '進口替代', why: '限制進口，用本國生產取代進口品，正是進口替代。', correct: true },
          { en: 'export subsidies', zh: '出口補貼', why: '補貼的是出口，沒有限制進口。' }
        ],
        explain: '題目把做法整個描述出來，要你說出名字。關鍵字是 restrict imports 和 preserved for home producers：限制進口、把國內市場留給本國生產者，就是 import substitution。'
      },
      {
        id: 'l21-own1', kind: 'own', source: '自編變化題', twist: '問原因',
        en: 'According to the infant industry argument, new industries in developing countries need temporary support because they',
        zh: '根據幼稚產業論，開發中國家的新產業需要暫時扶植，因為它們',
        back: { href: '#a2', label: 'A2 潛在的比較利益' },
        options: [
          { en: 'cannot initially compete with well-established industries in other countries.', zh: '一開始無法和其他國家已經站穩的產業競爭。', why: '這是投影片的說法。新產業成本還高，要先活下來才有機會累積經驗。', correct: true },
          { en: 'will never be able to compete with foreign industries.', zh: '永遠無法和外國產業競爭。', why: '永遠比不過，就沒有潛在的比較利益，也沒有保護的理由。' },
          { en: 'already have lower costs than well-established industries in other countries.', zh: '成本已經比其他國家站穩的產業還低。', why: '成本已經比較低，就是現在就有比較利益，不需要扶植。' },
          { en: 'produce agricultural goods instead of manufactured goods.', zh: '生產的是農產品，不是工業產品。', why: '幼稚產業論要扶植的正是製造業。' },
          { en: 'face no competition from imports.', zh: '沒有面對進口品的競爭。', why: '剛好相反。就是因為被比較便宜的進口品壓著，新產業才賣不掉。' }
        ],
        explain: '關鍵字是 initially：比不過是「一開始」的事，不是永遠。它和 potential 是同一件事的兩種說法。'
      },
      {
        id: 'l21-own2', kind: 'own', source: '自編變化題', twist: '問做法',
        en: 'According to the infant industry argument, governments should support new industries',
        zh: '根據幼稚產業論，政府應該扶植新產業',
        back: { href: '#a2', label: 'A2 潛在的比較利益' },
        options: [
          { en: 'permanently, because they can never compete internationally.', zh: '永久扶植，因為它們永遠無法在國際上競爭。', why: '永遠比不過的產業沒有潛在的比較利益，不在這個論點的範圍內。' },
          { en: 'temporarily, until they have grown strong enough to compete internationally.', zh: '暫時扶植，直到它們強到能在國際上競爭。', why: '這是投影片的說法。保護是暫時的，產業長大就拿掉。', correct: true },
          { en: 'only after they have become exporters.', zh: '等它們成為出口產業之後才扶植。', why: '順序反了。已經能出口就代表有競爭力，不需要再扶植。' },
          { en: 'only if they produce agricultural goods.', zh: '只有在它們生產農產品的時候才扶植。', why: '論點談的是製造業，不是農產品。' },
          { en: 'by removing all tariffs on competing imports.', zh: '做法是取消所有競爭性進口品的關稅。', why: '取消關稅會讓外國貨更容易進來。扶植的做法是限制競爭的進口品。' }
        ],
        explain: '兩個關鍵字：temporarily 和 until。保護有終點，終點是產業能在國際上競爭的那一天。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
