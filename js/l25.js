/* 第 25 關：東亞奇蹟與出口導向（Ch11 圈題第 9 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var f1 = function (n) { return GM.num(n, 1); };

  /* ───── 圖 1：投影片 Fig. 11-3、11-4（從圖上讀出的近似值）───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;

    /* Fig. 11-4 出口佔 GDP（%），1960–2008 */
    var EXP = {
      start: 1960,
      kr: [3.6, 5.3, 5.0, 4.8, 5.8, 8.7, 10.1, 11.1, 12.4, 13.2, 13.8, 15.3, 19.7, 28.5, 27.2, 27.2, 30.3, 30.6, 28.9, 27.1, 32.1, 34.4, 33.6, 33.4, 33.7, 32.4, 36.0, 38.5, 36.6, 31.0, 28.3, 26.8, 26.9, 26.9, 26.9, 29.1, 28.2, 32.9, 46.2, 39.5, 38.9, 36.0, 33.7, 35.6, 40.9, 39.6, 39.9, 42.7, 52.7],
      cn: [null, null, null, null, null, null, null, null, null, null, 2.8, 3.0, 3.4, 4.8, 5.3, 4.8, 5.0, 4.9, 7.0, 8.6, 10.7, 12.8, 12.5, 11.1, 11.4, 10.3, 12.2, 16.4, 17.2, 17.0, 19.4, 20.9, 22.5, 23.7, 24.8, 23.2, 20.4, 22.0, 20.7, 20.8, 23.6, 23.1, 25.8, 29.6, 34.2, 37.6, 40.2, 39.9, 37.2],
      in: [4.8, 4.6, 4.5, 4.6, 4.0, 3.7, 4.3, 4.2, 4.2, 4.0, 4.0, 4.0, 4.2, 4.4, 5.0, 6.0, 7.0, 6.6, 6.6, 7.0, 6.4, 6.3, 6.3, 6.3, 6.6, 5.7, 5.5, 5.8, 6.4, 7.2, 7.5, 8.7, 9.2, 10.2, 10.3, 11.2, 10.9, 11.0, 11.4, 11.9, 13.4, 13.2, 14.6, 15.1, 18.2, 20.0, 22.3, 21.5, 22.8]
    };
    /* Fig. 11-3 每人 GDP 相當於美國的 %，1955–2009 */
    var GDP = {
      start: 1955,
      kr: [10.6, 10.5, 11.0, 11.5, 11.0, 10.7, 10.8, 10.4, 10.6, 10.8, 10.6, 11.0, 11.5, 12.1, 13.4, 14.4, 15.1, 15.4, 16.8, 18.2, 19.4, 20.4, 21.4, 22.0, 22.6, 22.1, 22.9, 24.9, 26.2, 26.6, 27.4, 29.5, 31.6, 33.7, 34.9, 37.7, 41.0, 42.0, 43.6, 45.7, 48.7, 50.1, 49.8, 45.6, 47.8, 49.9, 51.6, 54.0, 54.4, 55.5, 56.3, 58.1, 59.9, 61.3, 61.9],
      cn: [3.5, 3.7, 3.9, 4.3, 4.0, 3.8, 3.2, 3.1, 3.2, 3.3, 3.5, 3.5, 3.2, 3.0, 3.1, 3.4, 3.4, 3.3, 3.3, 3.4, 3.5, 3.3, 3.4, 3.5, 3.7, 3.8, 3.9, 4.3, 4.4, 4.6, 4.9, 5.0, 5.3, 5.4, 5.3, 5.4, 5.7, 6.1, 6.5, 6.9, 7.6, 7.6, 7.6, 7.3, 7.5, 8.0, 8.8, 9.7, 10.8, 11.6, 12.5, 13.7, 15.1, 16.6, 18.2],
      in: [4.3, 4.4, 4.3, 4.6, 4.4, 4.6, 4.6, 4.4, 4.4, 4.4, 3.9, 3.7, 3.9, 3.7, 3.8, 4.0, 3.8, 3.6, 3.5, 3.5, 3.8, 3.6, 3.6, 3.6, 3.3, 3.5, 3.6, 3.7, 3.8, 3.6, 3.6, 3.6, 3.6, 3.7, 3.8, 3.9, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.4, 4.5, 4.5, 4.5, 4.7, 4.7, 5.0, 5.2, 5.4, 5.8, 6.1, 6.5, 6.9]
    };
    var SETS = { exp: EXP, gdp: GDP };
    var LINES = [
      { k: 'kr', name: '南韓', cls: 'p-main' },
      { k: 'cn', name: '中國', cls: 'p-alt p-thin' },
      { k: 'in', name: '印度', cls: 'p-soft p-thin p-dash' }
    ];

    var mode = 'exp', yr = 2008;
    function val(set, k, y) {
      var i = y - set.start;
      return i >= 0 && i < set[k].length ? set[k][i] : null;
    }
    function pts(set, k) {
      var out = [];
      set[k].forEach(function (v, i) { if (v != null) out.push([set.start + i, v]); });
      return out;
    }

    var opts = {
      x: [1955, 2010], y: [0, 66],
      xLabel: '年份', yLabel: '出口佔 GDP（%）',
      xTicks: [{ v: 1960, t: '1960' }, { v: 1970, t: '1970' }, { v: 1980, t: '1980' }, { v: 1990, t: '1990' }, { v: 2000, t: '2000' }],
      xTicksCompact: [{ v: 1960, t: '1960' }, { v: 1980, t: '1980' }, { v: 2000, t: '2000' }],
      yTicks: [10, 20, 30, 40, 50, 60], yTicksCompact: [20, 40, 60],
      aria: function () {
        return mode === 'exp' ? '投影片 Fig. 11-4：南韓、中國、印度的出口佔 GDP，1960 到 2008 年' : '投影片 Fig. 11-3：南韓、中國、印度的每人所得相當於美國的百分比，1955 到 2009 年';
      },
      onDrag: function (x) {
        var v = Math.max(1960, Math.min(2008, Math.round(x)));
        if (v !== yr && rg) rg.set(v);
      },
      draw: function (c) {
        var set = SETS[mode];
        c.vguide(yr, 66, 'p-thin');
        LINES.forEach(function (L) { c.path(pts(set, L.k), L.cls); });
        /* 線尾的名字 */
        var lastYr = mode === 'exp' ? 2008 : 2009;
        LINES.forEach(function (L) {
          var v = val(set, L.k, lastYr);
          var dy = -12;
          if (mode === 'exp' && L.k !== 'kr') dy = 24;
          if (mode === 'gdp' && L.k === 'in') dy = -6;
          c.label(lastYr, v, L.name, { anchor: 'end', dx: -4, dy: dy, cls: L.k === 'kr' ? 'p-lab--box' : 'p-lab--mist' });
        });
        LINES.forEach(function (L) {
          var v = val(set, L.k, yr);
          if (v != null) c.dot(yr, v, L.k === 'kr' ? '' : 'p-dot--hull');
        });
      }
    };
    var p = GM.plot(host, opts);

    var unitHtml = function () { return '<small>%</small>'; };
    function paint() {
      var set = SETS[mode];
      ['kr', 'cn', 'in'].forEach(function (k) {
        var v = val(set, k, yr);
        $('#f1-' + k).innerHTML = v == null ? '無資料' : f1(v) + unitHtml();
      });
      $('#f1-yo').textContent = String(yr);
      var e = val(EXP, 'kr', yr), g = val(GDP, 'kr', yr);
      $('#f1-note').innerHTML = yr === 1960 ?
        '1960 年的南韓：出口只佔 GDP 的 <b>3.6%</b>，每人所得是美國的 <b>10.7%</b>。往右拉，看兩個數字怎麼一起變。' :
        yr + ' 年的南韓：出口佔 GDP <b>' + f1(e) + '%</b>，每人所得是美國的 <b>' + f1(g) + '%</b>。1960 年時分別只有 3.6% 和 10.7%，<b>兩個數字一起變大</b>。';
    }
    var rg = GM.range('#f1-y', function (v) { yr = v; if (p) p.redraw(); paint(); });
    GM.segment($('#f1-mode'), function (b) {
      mode = b.dataset.v;
      opts.yLabel = mode === 'exp' ? '出口佔 GDP（%）' : '每人所得是美國的幾 %';
      p.redraw(); paint();
    });
  })();

  /* ───── 圖 2：三種故事與一個實驗 ───── */
  (function fig2() {
    var dia = $('#f2-dia');
    if (!dia) return;
    function node(id, x, y, text) {
      return '<g class="l25-node" id="f2-n-' + id + '"><rect x="' + x + '" y="' + y + '" width="128" height="46" rx="10"/>' +
        '<text x="' + (x + 64) + '" y="' + (y + 29) + '" text-anchor="middle">' + text + '</text></g>';
    }
    dia.innerHTML =
      '<svg viewBox="0 0 340 236" role="img" aria-label="三個方塊：高儲蓄與投資、出口快速成長、經濟快速成長，箭頭表示誰造成誰">' +
        '<defs><marker id="f2-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path class="l25-ah" d="M0 0 10 5 0 10z"/></marker></defs>' +
        '<line class="l25-corr" x1="138" y1="183" x2="202" y2="183"/>' +
        '<line class="l25-edge" id="f2-e-ex" x1="140" y1="168" x2="196" y2="168" marker-end="url(#f2-ah)"/>' +
        '<line class="l25-edge" id="f2-e-gr" x1="200" y1="198" x2="144" y2="198" marker-end="url(#f2-ah)"/>' +
        '<line class="l25-edge" id="f2-e-s1" x1="140" y1="64" x2="92" y2="150" marker-end="url(#f2-ah)"/>' +
        '<line class="l25-edge" id="f2-e-s2" x1="200" y1="64" x2="248" y2="150" marker-end="url(#f2-ah)"/>' +
        node('sv', 106, 12, '高儲蓄與投資') +
        node('ex', 6, 160, '出口快速成長') +
        node('gr', 206, 160, '經濟快速成長') +
        '<text class="l25-cap" x="170" y="228" text-anchor="middle">虛線：資料看得到的「一起變動」</text>' +
      '</svg>';

    var story = 'ex', exp = false;
    var A = { x: 12, g: 8 }, B = { x: 3, g: 2 };
    var bars = GM.bars('#f2-bars', { unit: '%', digits: 0 });
    var note = $('#f2-note');

    var NOTE = {
      ex: ['在這個故事裡，<b>出口推動成長</b>：外國市場讓工廠賣得更多，經濟跟著長大。',
           '<b>B 國的成長也變快了。</b>只有在「出口帶動成長」的世界，硬推出口才有用。可是在真實世界，我們不知道自己在不在這個世界。'],
      gr: ['在這個故事裡，<b>成長帶動出口</b>：經濟先長大，工廠變多、變有效率，東西才賣得到國外。',
           '出口推高了，<b>B 國的成長卻沒動</b>。在這個故事裡，箭頭是從成長指向出口，反過來推沒有用。'],
      sv: ['在這個故事裡，<b>高儲蓄與投資同時推動兩者</b>，出口和成長之間沒有直接的箭頭，只是一起動。',
           '出口推高了，<b>B 國的成長卻沒動</b>，因為成長真正的來源是儲蓄和投資。投影片說墨西哥和巴西也轉向出口，卻沒有類似的起飛，所以一定還有其他因素。']
    };

    function paint() {
      $('#f2-e-ex').classList.toggle('is-off', story !== 'ex');
      $('#f2-e-gr').classList.toggle('is-off', story !== 'gr');
      $('#f2-e-s1').classList.toggle('is-off', story !== 'sv');
      $('#f2-e-s2').classList.toggle('is-off', story !== 'sv');
      $('#f2-n-sv').classList.toggle('is-dim', story !== 'sv');
      $('#f2-n-sv').classList.toggle('l25-node--hot', story === 'sv');

      var bx = exp ? A.x : B.x;
      var bg = exp && story === 'ex' ? A.g : B.g;
      bars.set([
        { label: 'A 國出口', value: A.x },
        { label: 'A 國經濟', value: A.g, cls: 'is-hull' },
        { label: 'B 國出口', value: bx, cls: exp ? 'is-buoy' : '' },
        { label: 'B 國經濟', value: bg, cls: exp ? (story === 'ex' ? 'is-go' : 'is-mist') : 'is-hull' }
      ], 14);

      if (!exp) {
        note.className = 'fig__note';
        note.innerHTML = NOTE[story][0] + '不管選哪個故事，資料都長一樣：A 國兩個都快，B 國兩個都慢。';
      } else {
        note.className = 'fig__note ' + (story === 'ex' ? 'is-go' : 'is-stop');
        note.innerHTML = NOTE[story][1];
      }
    }
    GM.segment($('#f2-story'), function (b) { story = b.dataset.v; paint(); });
    GM.segment($('#f2-exp'), function (b) { exp = b.dataset.v === '1'; paint(); });
    paint();
  })();

  /* ───── 圖 3：資料撐得住，還是說得太滿 ───── */
  (function fig3() {
    if (!$('#f3')) return;
    GM.sorter('#f3', {
      bins: [{ id: 'ok', label: '資料撐得住' }, { id: 'over', label: '說得太滿' }],
      items: [
        { text: 'Exports and growth were positively related in the HPAEs.', lang: 'en', bin: 'ok', why: '這就是資料本身：出口快的時候成長也快，正相關。練習題第 15 題的正解就是這句。' },
        { text: 'The correlation proves that export promotion causes rapid growth.', lang: 'en', bin: 'over', why: '相關不能證明因果。也可能是成長帶動出口，或儲蓄投資同時帶動兩者。' },
        { text: 'It is possible to develop through export-oriented growth.', lang: 'en', bin: 'ok', why: '投影片原句。「可能」只需要一個成功的例子，HPAE 就是例子。' },
        { text: 'Trade liberalization always leads to rapid economic growth.', lang: 'en', bin: 'over', why: '墨西哥和巴西也開放貿易、轉向出口，卻沒有類似的起飛。一個反例就推翻「always」。' },
        { text: 'Exports help growth, whereas imports impede growth.', lang: 'en', bin: 'over', why: 'HPAE 的出口和進口相對於產出都很大，資料裡看不到進口有害。' },
        { text: 'High saving and investment rates could have led to both export growth and overall growth.', lang: 'en', bin: 'ok', why: '投影片的說法，用的是 could have（可能），只是提出另一種解釋，沒有說得太滿。' },
        { text: 'Trade policy was the most important factor in the Asian miracle.', lang: 'en', bin: 'over', why: '投影片列了其他因素：儲蓄、投資、教育、其他改革。資料分不出哪一個最重要。' }
      ]
    });
  })();

  /* ───── 圖 4：反例檢查器 ───── */
  (function fig4() {
    var fig = $('#fig4');
    if (!fig) return;
    var EN = {
      req: 'Economic development requires import substitution policies.',
      alw: 'Trade liberalization always leads to rapid economic growth.',
      isi: 'Import substitution promoted economic development.',
      pos: 'It is possible to develop through export-oriented growth.'
    };
    /* 每筆證據：[標籤, 類型] 類型 go＝支持、stop＝反例、''＝不夠或沒關係 */
    var MAP = {
      req: { e: [['反例', 'stop'], ['沒關係', ''], ['不支持', '']], ok: false,
        note: '<b>被推翻。</b>HPAE 沒走進口替代也發展起來了，一個反例就推翻「一定需要」。這就是練習題第 12 題的正解：HPAE 的成功 rejects 這個看法。' },
      alw: { e: [['符合，但不夠', ''], ['反例', 'stop'], ['沒關係', '']], ok: false,
        note: '<b>被推翻。</b>東亞成功的例子再多，也證明不了「一定」；墨西哥和巴西開放了卻沒起飛，就是反例。所以圈題的正解是 does not prove that trade liberalization always leads to rapid growth。' },
      isi: { e: [['沒有直接關係', ''], ['沒關係', ''], ['反例', 'stop']], ok: false,
        note: '<b>資料不支持。</b>拉丁美洲靠進口替代把製造業做起來了，但目標是經濟發展，而採用的國家成長得比較慢。這是第 23、24 關的內容。' },
      pos: { e: [['支持', 'go'], ['不推翻', ''], ['沒關係', '']], ok: true,
        note: '<b>成立。</b>「可能」只要一個成功的例子，HPAE 就是。墨西哥和巴西的失敗不推翻它，因為這句話沒有說「一定」。投影片的原句就是這一句。' }
    };
    function paint(k) {
      var m = MAP[k];
      $('#f4-en').textContent = EN[k];
      [1, 2, 3].forEach(function (i) {
        var card = $('#f4-e' + i), e = m.e[i - 1];
        card.classList.toggle('card--go', e[1] === 'go');
        card.classList.toggle('card--stop', e[1] === 'stop');
        $('#f4-t' + i).textContent = e[0];
      });
      var n = $('#f4-note');
      n.className = 'fig__note ' + (m.ok ? 'is-go' : 'is-stop');
      n.innerHTML = m.note;
    }
    GM.segment($('#f4-claim'), function (b) { paint(b.dataset.v); });
    paint('req');
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    GM.morph('#fig5', {
      verdict: function (s) {
        var prove = s.v === 'proves';
        var c = s.c;
        if (c === 'exports and growth were positively related') {
          return prove ?
            { ok: true, text: '這句話沒錯，但只是把題目自己的話再說一次：高度相關，當然就是正相關。考卷上更常見的寫法是練習題第 15 題的 illustrates a clear case in which exports and growth were positively related。' } :
            { ok: false, text: '資料本身就是出口和成長一起往上，也就是正相關。說「相關證明不了正相關」自相矛盾。' };
        }
        if (c === 'export promotion leads to rapid growth') {
          return prove ?
            { ok: false, text: '這是圈題的選項 A。把相關當成因果，而且指定了方向「出口 → 成長」。投影片說不清楚是 caused 還是 merely correlated。' } :
            { ok: true, text: '對。相關證明不了「推廣出口會帶來成長」這個因果。也可能是成長帶動出口，或儲蓄投資同時帶動兩者。' };
        }
        if (c === 'trade liberalization always leads to rapid growth') {
          return prove ?
            { ok: false, text: '錯兩次：相關證明不了因果，更證明不了「always」。墨西哥和巴西就是開放了卻沒有起飛的反例。' } :
            { ok: true, text: '這就是圈題的正解 E。說法很保守，只說證明不了「一定」，而且有拉丁美洲的反例撐腰。' };
        }
        return prove ?
          { ok: false, text: '這是圈題的選項 D。投影片列了其他因素：高儲蓄與投資、教育、其他經濟改革。資料分不出哪一個最重要，練習題第 15 題的 trade policy dominated other considerations 也是同一個錯。' } :
          { ok: true, text: '對。出口和成長一起動，說明不了貿易政策比儲蓄、投資、教育更重要。' };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '25',
    code: 'CH11 Q09',
    questions: [
      {
        id: 'ch11-ex09', kind: 'circled', source: '老師圈題 Ch11 第 9 題',
        en: 'The high correlation between rapid growth in exports and rapid economic growth observed in several East Asia countries in recent decades',
        zh: '近幾十年在幾個東亞國家觀察到，出口快速成長和經濟快速成長之間高度相關。這件事',
        back: { href: '#a3', label: 'A3 為什麼 proves 都說得太滿' },
        options: [
          { en: 'proves that export promoting trade policy leads to relatively rapid economic growth.', zh: '證明了推廣出口的貿易政策會帶來比較快的經濟成長。', why: '把相關當成因果，還指定了方向「出口 → 成長」。投影片說不清楚出口是 <span lang="en">caused</span> 成長，還是只是 <span lang="en">correlated</span>。' },
          { en: 'proves that a free-trade orientation of trade policy results in rapid economic growth.', zh: '證明了自由貿易導向的貿易政策會帶來快速的經濟成長。', why: '一樣是把相關當因果。而且 HPAE 推廣的是 <span lang="en">targeted industries</span> 的出口，本來就不等於自由貿易。' },
          { en: 'proves that exports help growth, whereas imports impede growth.', zh: '證明了出口幫助成長，而進口阻礙成長。', why: 'HPAE 的出口<b>和進口</b>相對於產出都很大，資料裡看不到進口阻礙成長。' },
          { en: 'proves that trade policy is the most important policy area for promotion of economic development.', zh: '證明了貿易政策是促進經濟發展最重要的政策領域。', why: '投影片列了其他因素：高儲蓄與投資、教育、其他經濟改革；墨西哥和巴西也開放卻沒起飛。分不出貿易政策是不是最重要。' },
          { en: 'does not prove that trade liberalization always leads to rapid economic growth.', zh: '並不能證明貿易自由化一定會帶來快速的經濟成長。', why: '相關證明不了因果，更證明不了 <span lang="en">always</span>。墨西哥和巴西就是開放貿易卻沒有起飛的反例。', correct: true }
        ],
        explain: '題幹給的只是 <b>correlation</b>。前四個選項都用 <b>proves</b> 說出比相關更強的結論，全部刪掉。剩下的 E 很保守：相關不能證明「一定」，所以是對的。'
      },
      {
        id: 'ch11-ex13', kind: 'ex', source: '老師練習題 Ch11 第 13 題', twist: '問政策名稱',
        en: 'Taiwan and South Korea are examples of developing nations that have recently pursued these industrialization policies',
        zh: '台灣和南韓是近年來採用哪一種工業化政策的開發中國家例子',
        back: { href: '#a1', label: 'A1 東亞的起飛' },
        options: [
          { en: 'import substitution.', zh: '進口替代。', why: '進口替代的代表是 1950–60 年代的拉丁美洲。東亞的特色正好是不走這條路。' },
          { en: 'export promotion.', zh: '出口推廣。', why: '投影片說東亞國家 <span lang="en">adopted trade policies that promoted exports in targeted industries</span>，台灣和南韓都在名單裡。', correct: true },
          { en: 'commercial dumping.', zh: '商業傾銷。', why: '傾銷是廠商在外國賣得比國內便宜的定價行為（Ch8），不是一個國家的工業化政策。' },
          { en: 'multilateral contract.', zh: '多邊契約。', why: '這不是工業化政策的名稱，和台灣、南韓的發展路線無關。' },
          { en: 'trade embargoes.', zh: '貿易禁運。', why: '禁運是禁止和某個國家貿易，和台灣、南韓大量出口剛好相反。' }
        ],
        explain: 'HPAE（日本、香港、台灣、南韓、新加坡等）走的是 <b>export promotion</b>；和它對立的 <b>import substitution</b> 是拉丁美洲的路線。'
      },
      {
        id: 'ch11-ex10', kind: 'ex', source: '老師練習題 Ch11 第 10 題', twist: '問好處',
        en: 'Export-led growth tends to',
        zh: '出口導向的成長傾向於',
        back: { href: '#b3', label: 'B3 出口導向、開放、自由貿易' },
        options: [
          { en: 'discourage competition in the global economy.', zh: '抑制全球經濟裡的競爭。', why: '出口導向是讓本國廠商到世界市場去和別人競爭，不是抑制競爭。' },
          { en: 'exploit domestic comparative advantages.', zh: '發揮本國的比較利益。', why: '把資源放在自己相對做得好的產業，再賣到全世界，就是在發揮比較利益。', correct: true },
          { en: 'lead to unemployment among domestic workers.', zh: '造成本國勞工失業。', why: '投影片沒有這種說法。HPAE 是出口部門快速成長的例子，不是失業的例子。' },
          { en: 'help firms benefit from diseconomies of large-scale production.', zh: '幫助廠商從大規模生產的規模不經濟中得到好處。', why: '字首陷阱：<span lang="en">diseconomies</span> 是越做越貴，沒有人能從中得到好處。賣到世界市場能享受的是 <span lang="en">economies of scale</span>。' },
          { en: 'lower the overall volume of imports.', zh: '降低整體的進口量。', why: '投影片說 HPAE 的出口和進口相對於產出都很大，出口導向沒有讓進口變少。' }
        ],
        explain: '出口導向 = 做自己相對擅長的東西，賣給全世界，也就是 <b>exploit comparative advantage</b>。D 只差一個字首 dis-，要看清楚。'
      },
      {
        id: 'ch11-ex15', kind: 'ex', source: '老師練習題 Ch11 第 15 題', twist: '倒過來問',
        en: 'The HPAE "economic miracle" illustrates a clear case in which',
        zh: 'HPAE 的「經濟奇蹟」清楚說明了哪一種情況',
        back: { href: '#a2', label: 'A2 一起發生，不等於誰造成誰' },
        options: [
          { en: 'exports and growth were positively related.', zh: '出口和成長是正相關的。', why: '這是資料本身能說的：出口快的時候成長也快。題目問的是 <span lang="en">clear case</span>，能清楚說的只有相關。', correct: true },
          { en: 'exports were promoted by successful economic growth.', zh: '出口是由成功的經濟成長所帶動的。', why: '這是「成長 → 出口」的因果方向，也就是反向因果。可能是真的，但投影片說不清楚，不能說是 <span lang="en">clear case</span>。' },
          { en: 'economic growth was determined by successful export promotion.', zh: '經濟成長是由成功的出口推廣所決定的。', why: '這是「出口 → 成長」的因果方向。投影片說不清楚出口是 <span lang="en">caused</span> 成長，還是只是 <span lang="en">correlated</span>。' },
          { en: 'trade policy dominated other considerations in promoting economic growth.', zh: '在促進經濟成長上，貿易政策壓過了其他因素。', why: '投影片列了其他重要因素：高儲蓄與投資、教育、其他經濟改革。拉丁美洲的結果也顯示一定還有其他因素。' },
          { en: 'import substitution enhanced economic development.', zh: '進口替代促進了經濟發展。', why: 'HPAE 走的是出口推廣，不是進口替代。' }
        ],
        explain: '這題是圈題倒過來問：不問「證明不了什麼」，改問「清楚說明了什麼」。B、C 各講一個因果方向，D 說貿易政策最重要，都超過資料。只有 <b>positively related</b> 是資料撐得住的。'
      },
      {
        id: 'ch11-ex14', kind: 'ex', source: '老師練習題 Ch11 第 14 題', twist: '問共同點',
        en: 'The HPAE (High Performance Asian Economies) countries',
        zh: 'HPAE（高績效亞洲經濟體）國家',
        back: { href: '#b3', label: 'B3 出口導向、開放、自由貿易' },
        options: [
          { en: 'have all consistently supported free trade policies.', zh: '全都一貫支持自由貿易政策。', why: '它們推廣的是政府挑出來的 <span lang="en">targeted industries</span>，有政府介入。開放不等於自由貿易。' },
          { en: 'have all consistently maintained import-substitution policies.', zh: '全都一貫維持進口替代政策。', why: '方向相反。投影片說它們 <span lang="en">Instead of import substitution</span>，改推廣出口。' },
          { en: 'have all consistently maintained non-biased efficient free capital markets.', zh: '全都一貫維持沒有偏差、有效率的自由資本市場。', why: '課本和投影片沒有這樣描述 HPAE。「全都、一貫」這種說法也太滿，找不到依據就不能選。' },
          { en: 'have all maintained openness to international trade.', zh: '全都對國際貿易保持開放。', why: '投影片說 HPAE 的進出口相對於產出都很大，政策改革之後開放程度大幅上升。這是它們真正的共同點。', correct: true },
          { en: 'have all outperformed the U.S.', zh: '全都表現得比美國好。', why: '說得太滿，而且投影片沒有這樣比較。就算看成長率，也不是每一個 HPAE、每一段時期都勝過美國；看所得水準，Fig. 11-3 裡的南韓到 2009 年也只有美國的六成左右，中國不到兩成。' }
        ],
        explain: '看到 <b>have all consistently</b>，先想哪一句是每一個 HPAE 都成立的。唯一撐得住的是 <b>openness</b>：貿易量相對於經濟規模很大。開放是結果，自由貿易是政策，兩個不一樣。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
