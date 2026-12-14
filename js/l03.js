/* 第 3 關：產業聚集的三個來源（Ch7 圈題第 14 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;

  /* ───── 圖 1：專門供應商要多少家客戶才養得起 ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;
    var F = 240, V = 60, IMP = 100;          /* 固定成本、每台變動成本、從外地買的價格（萬元） */
    var price = function (n) { return F / n + V; };
    var n = 10;
    var r = null;

    var p = GM.plot(host, {
      x: [0, 25], y: [0, 170],
      xLabel: '這個地區的晶片廠（家）', yLabel: '每台專用機器（萬元）',
      xTicks: [5, 10, 15, 20, 25], xTicksCompact: [5, 10, 15, 20, 25], yTicks: [50, 100, 150],
      aria: '專用機器的價格：晶片廠越多，本地供應商每台的價格越低；少於 6 家時，本地沒有供應商，只能用 100 萬元從外地買',
      onDrag: function (x) {
        var v = Math.max(2, Math.min(24, Math.round(x)));
        if (v !== n && r) r.set(v);
      },
      draw: function (c) {
        var has = price(n) <= IMP + 1e-9;
        var paid = has ? price(n) : IMP;
        c.fn(price, 1.6, 6, 'p-soft p-dash');
        c.fn(price, 6, 24, 'p-main');
        c.line(0, IMP, 25, IMP, 'p-alt p-dash');
        c.label(25, IMP, '從外地買', { dx: -2, dy: -10, anchor: 'end', cls: 'p-lab--small' });
        c.vguide(6, IMP);
        c.label(6, IMP, '6 家', { dy: -10, anchor: 'middle', cls: 'p-lab--small' });
        c.vguide(n, paid);
        c.dot(n, paid, has ? 'p-dot--go' : '');
        var txt = has ? '每台 ' + GM.num(paid, 1) + ' 萬' : '只能從外地買';
        var right = n > 15;
        c.label(n, paid, txt, { dx: right ? -12 : 12, dy: 30, anchor: right ? 'end' : 'start', cls: 'p-lab--box' });
      }
    });

    var no = $('#f1-no'), hasEl = $('#f1-has'), pEl = $('#f1-p'), saveEl = $('#f1-save'), note = $('#f1-note');
    r = GM.range('#f1-n', function (v) {
      n = v;
      if (p) p.redraw();
      var has = price(n) <= IMP + 1e-9;
      var paid = has ? price(n) : IMP;
      no.innerHTML = n + '<small>家</small>';
      hasEl.textContent = has ? '有' : '沒有';
      pEl.innerHTML = GM.num(paid, 1) + '<small>萬元</small>';
      saveEl.innerHTML = GM.num((IMP - paid) / IMP * 100, 1) + '<small>%</small>';
      if (has) {
        note.className = 'fig__note is-go';
        note.innerHTML = '<b>' + n + '</b> 家晶片廠：每台分攤固定成本 240 ÷ ' + n + ' ＝ ' + GM.num(F / n, 1) +
          ' 萬元，加 60 萬元，賣 <b>' + GM.num(paid, 1) + '</b> 萬元就打平，供應商會來。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '只有 <b>' + n + '</b> 家：每台要賣 240 ÷ ' + n + ' ＋ 60 ＝ <b>' + GM.num(price(n), 1) +
          '</b> 萬元才打平，比外地貴，供應商不會來，只好付 100 萬元從外地買。';
      }
    });
  })();

  /* ───── 圖 2：勞動市場共享 ───── */
  (function fig2() {
    var fig = $('#fig2'), host = $('#f2-pool');
    if (!fig || !host) return;
    var GOOD = 125, BAD = 75, TOWN = 100, UNIT = 5;
    var YEARS = { gb: [GOOD, BAD], bg: [BAD, GOOD], gg: [GOOD, GOOD], bb: [BAD, BAD] };
    var state = { mode: 'apart', year: 'gb' };

    function dots(list) {
      var h = '';
      list.forEach(function (d) { for (var i = 0; i < d[1] / UNIT; i++) h += '<i class="' + d[0] + '"></i>'; });
      return '<div class="l03-dots" aria-hidden="true">' + h + '</div>';
    }

    function town(name, workers, body, read) {
      return '<div class="l03-town"><p class="l03-town__name">' + name + '<small>' + workers + ' 位工程師</small></p>' +
        dots(body) + '<p class="l03-town__read">' + read + '</p></div>';
    }

    function render() {
      var need = YEARS[state.year], a = need[0], b = need[1];
      var gap = 0, idle = 0, hired = 0, html = '';
      if (state.mode === 'apart') {
        var side = function (name, firm, cls, n) {
          var h = Math.min(n, TOWN), g = Math.max(0, n - TOWN), id = Math.max(0, TOWN - n);
          gap += g; idle += id; hired += h;
          var read = firm + '今年要 <b>' + n + '</b> 人，請到 ' + h + ' 人' +
            (g ? '，<b class="is-bad">缺 ' + g + ' 人</b>' : '') + (id ? '，<b class="is-bad">' + id + ' 人沒工作</b>' : '') + '。';
          return town(name, TOWN, [[cls, h], ['is-idle', id], ['is-gap', g]], read);
        };
        html = side('城鎮一', 'A 廠', 'is-a', a) + side('城鎮二', 'B 廠', 'is-b', b);
      } else {
        var total = TOWN * 2, want = a + b;
        var ha = want > total ? a * total / want : a, hb = want > total ? b * total / want : b;
        gap = Math.max(0, want - total); idle = Math.max(0, total - want); hired = ha + hb;
        var read = 'A 廠要 <b>' + a + '</b> 人，B 廠要 <b>' + b + '</b> 人，一共要 ' + want + ' 人，這裡有 ' + total + ' 位工程師' +
          (gap ? '，<b class="is-bad">還是缺 ' + gap + ' 人</b>' : '') + (idle ? '，<b class="is-bad">' + idle + ' 人沒工作</b>' : '') +
          (!gap && !idle ? '，剛好全部對上' : '') + '。';
        html = town('同一個地區', total, [['is-a', ha], ['is-b', hb], ['is-idle', idle], ['is-gap', gap]], read);
      }
      host.innerHTML = html;
      host.classList.toggle('is-one', state.mode !== 'apart');
      $('#f2-gap').innerHTML = gap + '<small>個</small>';
      $('#f2-idle').innerHTML = idle + '<small>人</small>';
      $('#f2-hired').innerHTML = hired + '<small>人</small>';

      var note = $('#f2-note'), mixed = a !== b, msg, tone;
      if (mixed && state.mode === 'apart') {
        tone = 'is-stop';
        msg = '一個城鎮<b>缺 25 人</b>，另一個同時有 <b>25 人失業</b>，兩邊對不上。按「聚在同一個地區」看看。';
      } else if (mixed) {
        tone = 'is-go';
        msg = '一家用不到的人剛好補上另一家的缺，缺工和失業<b>同時歸零</b>。';
      } else if (a === GOOD) {
        tone = '';
        msg = '兩家都好，要 250 人卻只有 200 人，聚不聚都<b>缺 50 人</b>。聚集的好處來自景氣錯開。';
      } else {
        tone = '';
        msg = '兩家都差，只要 150 人卻有 200 人，聚不聚都有 <b>50 人沒工作</b>。聚集的好處來自景氣錯開。';
      }
      note.className = 'fig__note' + (tone ? ' ' + tone : '');
      note.innerHTML = msg;
    }

    GM.segment($('#f2-mode'), function (btn) { state.mode = btn.dataset.v; render(); });
    GM.segment($('#f2-year'), function (btn) { state.year = btn.dataset.v; render(); });
    render();
  })();

  /* ───── 圖 3：知識外溢的交流網 ───── */
  (function fig3() {
    var host = $('#f3-net');
    if (!host) return;
    var W = 420, H = 250, CX = 210, CY = 125, R = 92;

    function draw(n) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var ang = -Math.PI / 2 + i * 2 * Math.PI / n;
        pts.push([CX + R * Math.cos(ang), CY + R * Math.sin(ang)]);
      }
      var others = '', mine = '';
      for (var a = 0; a < n; a++) {
        for (var b = a + 1; b < n; b++) {
          var ln = '<line class="l03-net__edge' + (a === 0 ? ' is-me' : '') + '" x1="' + pts[a][0].toFixed(1) + '" y1="' + pts[a][1].toFixed(1) +
            '" x2="' + pts[b][0].toFixed(1) + '" y2="' + pts[b][1].toFixed(1) + '"/>';
          if (a === 0) mine += ln; else others += ln;
        }
      }
      var nodes = pts.map(function (p, i) {
        return '<circle class="l03-net__node' + (i === 0 ? ' is-me' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === 0 ? 15 : 12) + '"/>';
      }).join('');
      host.innerHTML = '<svg class="l03-net" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="同一個地區裡有 ' + n +
        ' 家同行，每兩家之間有一條交流的線，一共 ' + (n * (n - 1) / 2) + ' 條">' +
        '<rect class="l03-net__zone" x="8" y="6" width="' + (W - 16) + '" height="' + (H - 12) + '" rx="18"/>' +
        others + mine + nodes + '</svg>';
    }

    GM.range('#f3-n', function (n) {
      draw(n);
      $('#f3-no').innerHTML = n + '<small>家</small>';
      $('#f3-me').innerHTML = (n - 1) + '<small>家</small>';
      $('#f3-all').innerHTML = (n * (n - 1) / 2) + '<small>條</small>';
    });
  })();

  /* ───── 圖 4：可貿易／不可貿易 ───── */
  GM.sorter('#f4-sort', {
    bins: [{ id: 'tr', label: '可貿易' }, { id: 'non', label: '不可貿易' }],
    items: [
      { text: '電影 Motion pictures', bin: 'tr', why: '電影拍好以後，可以在全國的戲院放映。好萊塢就是把電影「出口」到其他州。' },
      { text: '獸醫服務 Veterinary services', bin: 'non', why: '寵物生病只能帶去附近的獸醫院。投影片說它通常必須在當地提供。' },
      { text: '證券、商品交易 Securities, commodities', bin: 'tr', why: '金融交易可以替遠方的客戶做。紐約的金融公司服務全美國的客戶。' },
      { text: '報紙出版 Newspaper publishers', bin: 'non', why: '課本 Table 7-2 把報紙出版列為不可貿易，因為地方報紙主要賣給當地的讀者。' },
      { text: '科學研究 Scientific research', bin: 'tr', why: '研究可以在一個地方做，成果交給外地的客戶。Table 7-2 把它列為可貿易。' },
      { text: '儲蓄機構 Savings institutions', bin: 'non', why: 'Table 7-2 把儲蓄機構列為不可貿易，它們主要服務附近的存款人。' },
      { text: '餐廳的一餐 Restaurant meals', bin: 'non', why: '一餐要在餐廳裡吃，不能在外地煮好再寄過來。練習題第 11 題就考這個。' },
      { text: '衣服 Clothing', bin: 'tr', why: '衣服在工廠做好，可以運到全國甚至全世界賣。練習題第 11 題就考這個。' }
    ]
  });

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    var fig = $('#fig5');
    if (!fig) return;
    var WHAT = {
      'specialized suppliers': '專門供應商：同行夠多，做專用設備和服務的公司才養得活，大家買得便宜',
      'labor market pooling': '勞動市場共享：同行聚在一起形成人才庫，廠商少缺工、勞工少失業',
      'knowledge spillovers': '知識外溢：不同公司的人常碰面，點子在公司之間流動'
    };
    GM.morph(fig, {
      verdict: function (s) {
        var internal = s.a === 'internal economies of scale';
        if (s.q === 'are not') {
          if (internal) return { ok: true, title: '這樣選是對的', text: '題目問「不是」來源的。<span lang="en">Internal economies of scale</span> 來自一家廠商自己變大，跟聚在一起無關，所以是答案，也就是 2025 期末考第 10 題的正解 D。' };
          return { ok: false, title: '這樣選是錯的', text: WHAT[s.a] + '，是聚集的三個主要來源之一。題目問的是 <span lang="en">are not</span>，要選不是來源的那一個，也就是 <span lang="en">internal economies of scale</span>。' };
        }
        if (internal) return { ok: false, title: '這樣選是錯的', text: '題目改成問「是」來源的，就不能選它。<span lang="en">Internal economies of scale</span> 來自廠商自己變大，不是聚在一起帶來的好處。' };
        return { ok: true, title: '這樣選是對的', text: '題目問「是」來源的，這個對。' + WHAT[s.a] + '。問 <span lang="en">are</span> 時，三個來源都對。' };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '03',
    code: 'CH07 Q14',
    questions: [
      {
        id: 'ch7-ex14', kind: 'circled', source: '老師圈題 Ch7 第 14 題',
        en: 'External economies of scale often arise because similar firms',
        zh: '外部規模經濟常常是因為同類的廠商……而出現',
        back: { href: '#a5', label: 'A5 對回老師圈的題目' },
        options: [
          { en: 'locate in the same geographic region.', zh: '設在同一個地理區域。', why: '同行聚在一起，才有專門供應商、勞動市場共享和知識外溢這三個好處，每一家都不用變大。', correct: true },
          { en: 'collude to fix prices and increase profits.', zh: '串通訂價，提高利潤。', why: '串通是勾結，提高的是價格，不是降低成本。外部規模經濟的產業由很多小廠組成，是完全競爭。' },
          { en: 'have excellent internal logistics.', zh: '有很好的內部物流。', why: '<span lang="en">internal</span> 是一家公司內部的事。外部規模經濟的好處來自公司外面的整個產業。' },
          { en: 'agree to cooperate to expand global trade.', zh: '約好合作擴大全球貿易。', why: '三個來源都不需要約定。各家只是各自選了同一個地點，好處就自然出現。' },
          { en: 'have economies of scale in production.', zh: '在生產上有規模經濟。', why: '一家廠商自己生產越多越便宜，是內部規模經濟。而且用規模經濟解釋規模經濟，等於沒回答。' }
        ],
        explain: '外部規模經濟的關鍵是「地點」：產業集中在少數幾個地方，成本就下降。看到 <span lang="en">same geographic region</span> 就對了；看到 <span lang="en">internal</span>、<span lang="en">in production</span> 這種只看單一廠商的字，先刪掉。'
      },
      {
        id: 'f25-mc10', kind: 'exam', source: '2025 期末考第 10 題', twist: '倒過來問',
        en: 'Which of the following are not the main sources of the economic advantages derived from locating in such a district?',
        zh: '下列哪一個「不是」設在這種產業區所得到的經濟好處的主要來源？',
        back: { href: '#a1', label: 'A1 產業聚集與三個來源' },
        options: [
          { en: 'specialized suppliers.', zh: '專門供應商。', why: '是來源之一：同行夠多，做專用設備和服務的公司才養得活。' },
          { en: 'knowledge spillovers.', zh: '知識外溢。', why: '是來源之一：不同公司的人常碰面，點子在公司之間流動。' },
          { en: 'labor market pooling.', zh: '勞動市場共享。', why: '是來源之一：同行聚在一起形成人才庫，找人便宜，少缺工也少失業。' },
          { en: 'internal economies of scale.', zh: '內部規模經濟。', why: '內部規模經濟來自一家廠商自己變大，不是聚在同一個地區帶來的好處。題目問 <b>not</b>，選它。', correct: true }
        ],
        explain: '先看清楚題目問的是 <b>not</b>。三個真來源要背熟：<span lang="en">specialized suppliers</span>、<span lang="en">labor market pooling</span>、<span lang="en">knowledge spillovers</span>。<span lang="en">such a district</span> 指的是產業聚集的地區。'
      },
      {
        id: 'ch7-ex11', kind: 'ex', source: '老師練習題 Ch7 第 11 題', twist: '換場景',
        en: 'Restaurant meals are an example of a ________ good and clothing is an example of a ________ good. The pattern of interregional trade is determined primarily by ________.',
        zh: '餐廳的一餐是 ________ 財的例子，衣服是 ________ 財的例子。地區間貿易的型態主要由 ________ 決定。',
        back: { href: '#b2', label: 'B2 一國之內的貿易' },
        options: [
          { en: 'durable; nondurable; natural resources', zh: '耐久；非耐久；自然資源', why: '這一題在分「能不能運到外地賣」，不是耐不耐用。第三格也錯：一國之內資源不是主因。' },
          { en: 'traded; nontraded; internal economies', zh: '可貿易；不可貿易；內部規模經濟', why: '前兩格對調了。餐廳的一餐要在當地吃，是不可貿易；衣服可以運送，是可貿易。第三格應該是外部規模經濟。' },
          { en: 'nondurable; durable; natural resource', zh: '非耐久；耐久；自然資源', why: '分類方式錯了，第三格也錯。地區間貿易主要不是由自然資源決定。' },
          { en: 'nontraded; traded; external economies', zh: '不可貿易；可貿易；外部規模經濟', why: '餐點必須在當地提供，衣服可以做好運到外地。國內生產要素可以移動，地區間貿易主要由外部規模經濟決定。', correct: true },
          { en: 'consumer; style; population', zh: '消費；款式；人口', why: '湊數的詞，不是課本的分類，人口也不是地區間貿易的主要決定因素。' }
        ],
        explain: '判斷 traded 和 nontraded 只問一件事：能不能在甲地做好，拿到乙地賣。餐廳、獸醫要在當地提供；衣服、電影可以賣到全國。'
      },
      {
        id: 'ch7-ex12', kind: 'ex', source: '老師練習題 Ch7 第 12 題', twist: '問為什麼',
        en: 'Patterns of interregional trade are primarily determined by ________ rather than ________ because factors of production are generally ________.',
        zh: '地區間貿易的型態主要由 ________ 決定，而不是 ________，因為生產要素通常是 ________ 的。',
        back: { href: '#b2', label: 'B2 一國之內的貿易' },
        options: [
          { en: 'internal economies; external economies; mobile', zh: '內部規模經濟；外部規模經濟；可移動', why: '前兩格對調了。決定地區分工的是外部規模經濟，也就是同行聚在哪裡。' },
          { en: 'external economies; natural resources; mobile', zh: '外部規模經濟；自然資源；可移動', why: '一國之內勞工和資本可以搬家，資源差異不太重要，剩下的就是外部規模經濟。三格都對。', correct: true },
          { en: 'external economies; population; immobile', zh: '外部規模經濟；人口；不可移動', why: '第一格對，但第三格錯：一國之內的生產要素是可以移動的。' },
          { en: 'internal economies; population; immobile', zh: '內部規模經濟；人口；不可移動', why: '三格都錯：應該是外部規模經濟，比較的對象是自然資源，生產要素是可移動的。' },
          { en: 'population; external economies; immobile', zh: '人口；外部規模經濟；不可移動', why: '主次顛倒，外部規模經濟才是主要的決定因素，而且國內生產要素是可移動的。' }
        ],
        explain: '三格有因果關係：因為生產要素在國內可以移動（<span lang="en">mobile</span>），先天的資源差異被抹平，所以地區間貿易主要由外部規模經濟決定。'
      },
      {
        id: 'ch7-ex13', kind: 'ex', source: '老師練習題 Ch7 第 13 題', twist: '換問題',
        en: 'The primary determinant of patterns of interregional trade is',
        zh: '地區間貿易型態最主要的決定因素是',
        back: { href: '#b3', label: 'B3 歷史的偶然' },
        options: [
          { en: 'accidents of history.', zh: '歷史的偶然。', why: '有外部規模經濟時，先起步的地區會一直領先，就算別的地區其實能做得更便宜。道爾頓的地毯、矽谷的車庫都是例子。', correct: true },
          { en: 'resource allocations.', zh: '資源的分配。', why: '一國之內人和資本會搬家，資源差異不是主因。' },
          { en: 'factor abundance.', zh: '要素的豐富程度。', why: '要素稟賦是解釋國與國之間貿易的理由。一國之內生產要素可以移動，它不是主因。' },
          { en: 'weather.', zh: '天氣。', why: '天氣是自然條件，課本沒有把它當成地區間貿易的主要決定因素。' },
          { en: 'centralized optimization.', zh: '中央統一規劃的最適化。', why: '沒有人統一安排產業放在哪裡，產業聚集往往是偶然開始、自己越滾越大的。' }
        ],
        explain: '<span lang="en">accidents of history</span> 就是投影片的 <span lang="en">historical accidents</span>。和資源、要素、天氣有關的選項都在講「先天條件」，但一國之內先天條件不是重點。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
