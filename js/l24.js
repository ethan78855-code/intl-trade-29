/* 第 24 關：進口替代的結果（Ch11 圈題第 8 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;

  /* ───── 圖 1：市場太小，工廠長不大（舉例的數字） ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host) return;
    var PW = 8, C = 6, F = 240;              /* 每台成本 = 6 + 240 / q（萬元；q 是千台） */
    var ac = function (q) { return C + F / q; };
    var M = 60, N = 2;

    function calc() {
      var q = M / N, a = ac(q), gap = Math.max(0, a - PW);
      return { q: q, ac: a, gap: gap, rate: gap / PW * 100 };
    }

    var p = GM.plot(host, {
      x: [0, 250], y: [0, 32],
      xLabel: '每家一年的產量（千台）', yLabel: '每台成本（萬元）',
      xTicks: [50, 100, 150, 200, 250], xTicksCompact: [100, 200], yTicks: [10, 20, 30],
      aria: '平均成本曲線往右下走，世界價格是 8 萬元；每家的產量越小，每台成本越高，和世界價格的差距越大',
      draw: function (c) {
        var r = calc();
        c.fn(ac, 7.6, 250, 'p-main', 120);
        c.line(0, PW, 250, PW, 'p-soft p-dash');
        c.label(250, PW, '世界價格 8', { dx: -4, dy: 22, anchor: 'end', cls: 'p-lab--mist' });
        c.vguide(r.q, r.ac);
        if (r.gap > 0) {
          c.line(r.q, PW, r.q, r.ac, 'p-stop');
          c.label(r.q, r.gap < 3 ? PW : PW + 0.6, '差 ' + GM.num(r.gap, 1) + ' 萬', { dx: r.q > 150 ? -12 : 12, dy: r.gap < 3 ? 22 : -4, anchor: r.q > 150 ? 'end' : 'start', cls: 'p-lab--stop' });
        }
        c.dot(r.q, r.ac);
        c.label(r.q, r.ac, '每台 ' + GM.num(r.ac, 1) + ' 萬', { dx: r.q > 150 ? -12 : 12, dy: -14, anchor: r.q > 150 ? 'end' : 'start', cls: 'p-lab--box' });
      }
    });

    var note = $('#f1-note');
    function paint() {
      var r = calc();
      $('#f1-mo').innerHTML = M + '<small>千台</small>';
      $('#f1-q').innerHTML = GM.num(r.q, 1) + '<small>千台</small>';
      $('#f1-ac').innerHTML = GM.num(r.ac, 1) + '<small>萬元</small>';
      $('#f1-t').innerHTML = GM.num(r.rate, 0) + '<small>%</small>';
      if (r.gap > 0) {
        note.className = 'fig__note is-stop';
        note.innerHTML = '每家只做 ' + GM.num(r.q, 1) + ' 千台，每台比外國貴 <b>' + GM.num(r.gap, 1) + ' 萬元</b>。關稅一拿掉，進口車就把它打垮，所以要一直保護下去。';
      } else {
        note.className = 'fig__note is-go';
        note.innerHTML = '每家做到 ' + GM.num(r.q, 1) + ' 千台，每台成本 ' + GM.num(r.ac, 1) + ' 萬元，<b>不用關稅也拚得過</b>外國。可惜很多開發中國家的國內市場沒有這麼大。';
      }
      if (p) p.redraw();
    }
    GM.range('#f1-m', function (v) { M = v; paint(); });
    GM.segment($('#f1-n'), function (b) { N = +b.dataset.v; paint(); });
  })();

  /* ───── 圖 2：是不是失望的原因 ───── */
  (function fig2() {
    if (!$('#f2')) return;
    GM.sorter('#f2', {
      bins: [{ id: 'yes', label: '是失望的原因' }, { id: 'no', label: '不是' }],
      items: [
        { text: 'Countries adopting these policies grew more slowly than others.', lang: 'en', bin: 'yes', why: '投影片原句。政策的目標是經濟發展，成長慢就是不及格。圈題的 stagnation 就是這件事。' },
        { text: '受保護的新產業，保護了很多年還是沒有競爭力', bin: 'yes', why: '投影片：New industries did not become competitive despite or because of trade restrictions.' },
        { text: '採用進口替代的南美國家，成長又快又穩', bin: 'no', why: '方向相反。成長又快又穩就不會有人失望。這是圈題選項 A 的陷阱。' },
        { text: '法規複雜又曠日費時，廠商忙著爭取執照和配額', bin: 'yes', why: '投影片列的第一個浪費：complex, time-consuming regulations。老師旁註 Rent-seeking。' },
        { text: '這個政策創造了一批世界級的工業競爭者', bin: 'no', why: '剛好相反。真正的問題是新產業一直長不大。這是圈題選項 D。' },
        { text: '國內市場太小，受保護的產業規模小、沒效率', bin: 'yes', why: '投影片：It promoted inefficiently small industries. 做不到規模經濟，成本降不下來。' },
        { text: '這個政策和精密的經濟成長模型不一致', bin: 'no', why: '大家失望是因為實際成績不好，不是因為它和哪個理論模型不合。這是圈題選項 C。' }
      ]
    });
  })();

  /* ───── 圖 3：課本 Fig. 11-1（從圖上讀出的約略值） ───── */
  (function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var Y0 = 1981;
    /* 依序 1981–2009；null = 圖上沒有資料 */
    var IN = [null, null, null, null, null, 100, 99, null, null, 82, 80, 53, 48, 48, 41, 37, 34, null, 32, 33, 31, 29, null, 29, 16, 15, 14, 10, 10];
    var BR = [49, 48, 48, 49, 51, 51, 51, 41, 35, 32, 25, 21, 14, 12, 13, 15, 15, 17, 16, 17, 15, 15, 15, 13, 13, 12, 12, 13, 15];
    var ALL = [31, 33, 38, 32, 30, 30, 27, 28, 27, 29, 28, 24, 23, 21, 18, 17, 18, 18, 16, 15, 14, 13, 12, 11, 11, 10, 10, 11, 10];
    var yr = 1986;

    var p = GM.plot(host, {
      x: [1980.3, 2009.7], y: [0, 110],
      xLabel: '年份', yLabel: '平均關稅（%）',
      xTicks: [1985, 1990, 1995, 2000, 2005].map(function (v) { return { v: v, t: String(v) }; }), xTicksCompact: [1985, 1995, 2005].map(function (v) { return { v: v, t: String(v) }; }), yTicks: [20, 40, 60, 80, 100],
      aria: '1981 到 2009 年印度、巴西和全部開發中國家的平均關稅，1980 年代中期以後一路下降',
      onDrag: function (x) {
        var v = Math.max(1981, Math.min(2009, Math.round(x)));
        if (v !== yr) r.set(v);
      },
      draw: function (c) {
        var i = yr - Y0;
        c.area([[yr - 0.5, 0], [yr + 0.5, 0], [yr + 0.5, 110], [yr - 0.5, 110]], 'l24-sel');
        for (var k = 0; k < BR.length; k++) {
          var y = Y0 + k, dim = k === i ? '' : ' l24-dim';
          if (IN[k] != null) c.area([[y - 0.42, 0], [y - 0.02, 0], [y - 0.02, IN[k]], [y - 0.42, IN[k]]], 'l24-in' + dim);
          c.area([[y + 0.02, 0], [y + 0.42, 0], [y + 0.42, BR[k]], [y + 0.02, BR[k]]], 'l24-br' + dim);
        }
        c.path(ALL.map(function (v, k) { return [Y0 + k, v]; }), 'p-alt');
        c.dot(yr, ALL[i]);
      }
    });

    var fmtV = function (v) { return v == null ? '沒有資料' : '約 ' + v + '<small>%</small>'; };
    var r = GM.range('#f3-y', function (v) {
      yr = v;
      var i = v - Y0;
      $('#f3-yo').textContent = v;
      $('#f3-in').innerHTML = fmtV(IN[i]);
      $('#f3-br').innerHTML = fmtV(BR[i]);
      $('#f3-all').innerHTML = fmtV(ALL[i]);
      if (p) p.redraw();
    });
  })();

  /* ───── 圖 4：證據板 ───── */
  (function fig4() {
    var box = $('#f4-cards');
    if (!box) return;
    var btns = $$('button', box), pin = $('#f4-pin'), note = $('#f4-note');

    function on(k) { var b = $('[data-e="' + k + '"]', box); return b.getAttribute('aria-pressed') === 'true'; }

    function paint() {
      var good = on('india'), bad = on('brazil'), crisis = on('crisis'), unclear = on('unclear'), ineq = on('ineq');
      var n = btns.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
      var pos = 50, head = '', parts = [];

      if (good && !bad) { pos = unclear ? 32 : 12; head = '只看了一邊，結論會偏掉。'; parts.push('只看印度，你會說自由化讓成長變快。'); }
      else if (bad && !good) { pos = crisis ? 68 : 88; head = '只看了一邊，結論會偏掉。'; parts.push('只看巴西，你會說自由化讓成長變慢，還不如進口替代。'); }
      else if (good && bad) { head = n === 5 ? '五張都放進來，就是投影片的結論：the evidence is mixed。' : '結論：好壞參半（mixed）。'; parts.push('印度變快、巴西變慢，同樣是自由化，結果有好有壞。'); }
      else if (n === 0) { head = '還沒放任何證據。'; parts.push('先按「印度」或「巴西」那一張。'); }
      else { head = '只有「但是」，還沒有主要的證據。'; parts.push('再按「印度」或「巴西」那一張，看結論往哪邊偏。'); }

      if (unclear) parts.push(good ? '而且印度的成長有多少來自自由化並不清楚，連「變快」都不能全算在自由化頭上。' : '印度的成長有多少來自自由化，並不清楚。');
      if (crisis) parts.push(bad ? '而且拉美變慢，總體政策不穩和金融危機也有份，連「變慢」都不能全怪自由化。' : '拉美成長變慢，總體政策不穩和金融危機也有份。');
      if (ineq) parts.push('就算有成長，所得分配也可能更不平均（income inequality），這和 H-O 模型的預測一致。');

      pin.style.left = pos + '%';
      note.className = 'fig__note' + (n === 5 ? ' is-go' : '');
      note.innerHTML = '<b>' + head + '</b>' + parts.join('');
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        paint();
      });
    });
    paint();
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    GM.morph('#fig5', {
      verdict: function (s) {
        var isi = s.pol === 'import substitution';
        if (isi) {
          if (s.res === 'grew more slowly than others') return { ok: true, text: '投影片原句：countries adopting these policies grew more slowly than others。成長慢到停滯，就是圈題正解的 stagnation，也是大家失望的原因。' };
          if (s.res === 'all grew rapidly') return { ok: false, text: '方向相反。成長如果又快又好，就不會有人失望。圈題選項 A 說南美國家 rapid and continuous growth，就是這個陷阱。' };
          return { ok: false, text: '投影片對進口替代的回答很直接：No，成長得比別人慢。mixed（好壞參半）是投影片用來形容貿易自由化的詞，不是用來形容進口替代。' };
        }
        if (s.res === 'had mixed results') return { ok: true, text: '投影片：Has trade liberalization promoted development? The evidence is mixed。印度變快、巴西變慢，而且兩邊都說不清楚有多少是自由化造成的。' };
        if (s.res === 'all grew rapidly') return { ok: false, text: '巴西和其他拉丁美洲國家自由化之後，成長反而比進口替代時期慢。說「全部都快速成長」太滿了。' };
        return { ok: false, text: '只對一部分國家成立。巴西和拉美變慢，但印度自由化後成長很快。把一部分說成全部就錯了，正確的說法是 mixed。' };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '24',
    code: 'CH11 Q08',
    questions: [
      {
        id: 'ch11-ex08', kind: 'circled', source: '老師圈題 Ch11 第 8 題',
        en: 'The disappointment with import-substitution policies is in part because',
        zh: '大家對進口替代政策感到失望，部分原因是',
        back: { href: '#a2', label: 'A2 實際的成績：成長比別人慢' },
        options: [
          { en: 'of the rapid and continuous growth record of South American countries.', zh: '南美國家有快速而且持續的成長紀錄。', why: '方向相反。成長又快又穩，就不會有人失望。實際上採用進口替代的國家成長得比別人慢。' },
          { en: 'many countries pursuing this strategy experienced stagnation in their growth.', zh: '許多採用這個策略的國家，經濟成長停滯。', why: '投影片：countries adopting these policies grew more slowly than others。政策的目標是經濟發展，成長停滯就是不及格。', correct: true },
          { en: 'this policy is inconsistent with sophisticated economic growth models.', zh: '這個政策和精密的經濟成長模型不一致。', why: '失望來自實際的成績不好，不是因為它和哪個理論模型不合。' },
          { en: 'this policy tended to create world-class industrial competitors.', zh: '這個政策往往創造出世界級的工業競爭者。', why: '剛好相反。投影片說新產業 did not become competitive，保護了很久還是長不大。' },
          { en: 'of the financial investment lost by the U.S.', zh: '美國損失的金融投資。', why: '和美國無關。課本評價的是採用國家自己的成長表現。' }
        ],
        explain: '先想政策的目標：不是製造業，而是 <b>economic development</b>。用這把尺量，採用的國家 <b>grew more slowly than others</b>，也就是 <span lang="en">stagnation</span>。A、D 把事實倒過來，C、E 扯到和成績無關的事。'
      },
      {
        id: 'l24-own1', kind: 'own', source: '自編變化題', twist: '問哪個不是',
        en: 'Which of the following was NOT one of the ways import-substituting industrialization promoted wasteful use of resources?',
        zh: '下列哪一項「不是」進口替代工業化造成資源浪費的方式？',
        back: { href: '#a3', label: 'A3 為什麼沒長大' },
        options: [
          { en: 'It involved complex, time-consuming regulations.', zh: '它涉及複雜又曠日費時的法規。', why: '是投影片列的第一點。老師旁註 Rent-seeking：廠商把力氣花在爭取特權。' },
          { en: 'It set high tariff rates for consumers, including firms that needed to buy imported inputs.', zh: '它對消費者設下很高的關稅，包括需要購買進口零件的廠商。', why: '是投影片列的第二點。零件變貴，下游廠商更難和外國競爭。' },
          { en: 'It promoted inefficiently small industries.', zh: '它扶植出沒有效率的小產業。', why: '是投影片列的第三點。國內市場小，產業做不到規模經濟。' },
          { en: 'It forced domestic firms to compete directly with well-established foreign firms.', zh: '它迫使本國廠商直接和根基穩固的外國廠商競爭。', why: '方向相反。進口替代就是用關稅和配額把外國廠商擋在門外，讓本國廠商不用直接競爭。', correct: true }
        ],
        explain: '投影片列的三個浪費：<span lang="en">complex, time-consuming regulations</span>、<span lang="en">high tariff rates</span>（連進口零件也是）、<span lang="en">inefficiently small industries</span>。D 和進口替代的做法剛好相反。'
      },
      {
        id: 'f25-mc18', kind: 'exam', source: '2025 期末考第 18 題', twist: '偷換一個字',
        en: 'Which of the following is not the evidence that the trade liberalization promoted development is mixed ?',
        zh: '「貿易自由化對促進發展的效果好壞參半」，下列哪一項不是這個說法的證據？',
        back: { href: '#b2', label: 'B2 證據是 mixed' },
        options: [
          { en: 'Some countries have grown rapidly since liberalizing trade in the 1980s, while some countries have been slower since trade liberalization than they were during import-substituting industrialization.', zh: '有些國家在 1980 年代自由化之後快速成長，有些國家自由化之後反而比進口替代時期成長得慢。', why: '是證據。印度變快、巴西和拉美變慢，結果有好有壞，正是 mixed。' },
          { en: 'In some countries, unstable macroeconomic policies and financial crises slowed growth after liberalization.', zh: '有些國家在自由化之後，因為總體經濟政策不穩定和金融危機，成長變慢。', why: '是證據。投影片說拉美變慢，總體政策不穩和金融危機也有份，不能全怪自由化。' },
          { en: 'In some cases, it is unclear whether growth was caused by trade liberalization or by other reforms such as improvements in education or investment.', zh: '有些情況下，說不清楚成長是來自貿易自由化，還是教育、投資等其他改革。', why: '是證據。投影片說印度的成長 it is unclear to what degree liberalized trade contributed。' },
          { en: 'Some economists also argue that trade liberalization has contributed to income equality.', zh: '有些經濟學家也認為，貿易自由化促成了所得平等。', why: '投影片寫的是 income <b>in</b>equality（所得不平等），和 H-O 模型的預測一致。這個選項把它換成 equality，意思相反，所以不是投影片列的證據。', correct: true }
        ],
        explain: '「哪一個不是」的題目，逐句和投影片原句比對。A、B、C 都是投影片的意思換句話說，D 被偷改了一個字：<b>inequality</b> 變成 <b>equality</b>。'
      },
      {
        id: 'ch11-ex12', kind: 'ex', source: '老師練習題 Ch11 第 12 題', twist: '換成反例',
        en: 'The growth successes of the high performance Asian economies',
        zh: '高績效亞洲經濟體（HPAE）的成長成功經驗',
        back: { href: '#b3', label: 'B3 另一條路：東亞的出口導向' },
        options: [
          { en: 'supports the belief that economic development requires import substitution policies.', zh: '支持「經濟發展需要進口替代政策」的看法。', why: '相反。HPAE 沒有走進口替代，而是推廣目標產業的出口，照樣快速成長。' },
          { en: 'rejects the belief that export-oriented industrialization is likely to promote economic development.', zh: '否定「出口導向工業化可能促進經濟發展」的看法。', why: '相反。投影片說 it is possible to develop through export-oriented growth。' },
          { en: 'rejects the belief that economic development requires import substitution policies.', zh: '否定「經濟發展需要進口替代政策」的看法。', why: 'HPAE 不靠進口替代也發展起來了。一個成功的反例，就推翻了「一定需要」的說法。', correct: true },
          { en: 'suggests that free trade policies are required for successful economic development.', zh: '顯示成功的經濟發展需要自由貿易政策。', why: '說得太滿。HPAE 推廣的是目標產業的出口，有政府介入，不是自由貿易，所以它們的成功證明不了自由貿易是必要的。拉美大幅自由化也沒有起飛，更說明自由化不保證成功。' },
          { en: "enforces United States' hesitation to trade with developing countries.", zh: '強化美國對和開發中國家貿易的遲疑。', why: '和 HPAE 的經驗無關。' }
        ],
        explain: '看到 <b>requires</b>（需要、一定要），就想有沒有反例。HPAE 沒走進口替代也成功，所以推翻「發展需要進口替代」（C）。但不能反過來說「發展需要自由貿易」（D）。'
      },
      {
        id: 'ch11-ex11', kind: 'ex', source: '老師練習題 Ch11 第 11 題', twist: '兩條路一起比',
        en: 'The experience of sub-Saharan Africa, as compared to that of "Other Asia" (not including the HPAEs) supports the argument that',
        zh: '撒哈拉以南非洲的經驗，和「其他亞洲國家」（不含 HPAE）相比，支持下列哪一種說法？',
        back: { href: '#b3', label: 'B3 兩條路都不是保證成功' },
        options: [
          { en: 'high rates of protection tend to harm economic growth.', zh: '高保護率往往傷害經濟成長。', why: '這是單向的結論。本章的證據兩邊都有：走進口替代的國家成長慢，自由化之後成長變慢的國家也有。所以不能只下「保護傷害成長」這一邊的結論，本章的結論是兩條路都不保證成功。' },
          { en: 'the poorer is the country the easier it is for it to "catch up" economically.', zh: '國家越窮，越容易在經濟上追上別人。', why: '這和貿易策略無關，本章也沒有這樣說。' },
          { en: 'low rates of protection tend to promote economic growth.', zh: '低保護率往往促進經濟成長。', why: '也是一面倒。巴西和拉美降低關稅之後，成長反而變慢。' },
          { en: "free trade always best stimulates a developing country's economy.", zh: '自由貿易永遠最能刺激開發中國家的經濟。', why: '有 always 就要小心。自由化的證據是 mixed，沒有「永遠最好」。' },
          { en: 'neither trade liberalization nor import substitution is a foolproof strategy for economic development.', zh: '不論是貿易自由化還是進口替代，都不是保證成功的經濟發展策略。', why: '和本章的結論一致：進口替代的國家成長慢，自由化的國家也有變慢的。兩條路都不保證成功。', correct: true }
        ],
        explain: '這題不用記非洲和亞洲的細節。抓住本章的大結論：<b>neither … nor … is a foolproof strategy</b>。A、C、D 都是一面倒的說法，和「證據好壞參半」衝突；B 和貿易策略無關。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
