/* 第 19 關：集體行動問題（Ch10 圈題第 10 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;

  /* 金額寫成「X 萬」或「X」元（舉例用的數字都是整數） */
  function yuan(n) {
    if (n >= 10000) return GM.num(n / 10000, 1) + '<small>萬元</small>';
    return GM.num(n, 0) + '<small>元</small>';
  }
  function people(n) {
    if (n >= 10000) return GM.num(n / 10000, 0) + ' 萬人';
    return GM.num(n, 0) + ' 人';
  }

  /* ───── 圖 1：同一筆損失，分給越多人扛 ───── */
  (function fig1() {
    var input = $('#f1-k');
    if (!input) return;
    var TOTAL = 1000000000;           /* 消費者一共損失 10 億元（舉例） */
    var COST = 1000;                  /* 一個人出聲的成本（舉例） */
    var NS = [1000, 10000, 100000, 1000000, 10000000, 20000000];
    var bars = GM.bars('#f1-bars', {});
    var nEl = $('#f1-n'), perEl = $('#f1-per'), out = $('#f1-ko'), note = $('#f1-note');

    GM.range(input, function (k) {
      var n = NS[k], per = TOTAL / n;
      out.textContent = people(n);
      nEl.textContent = n >= 10000 ? GM.num(n / 10000, 0) + ' 萬' : GM.num(n, 0) + ' ';
      perEl.innerHTML = '−' + (per >= 10000 ? GM.num(per / 10000, 1) + '<small>萬元／每人</small>' : GM.num(per, 0) + '<small>元／每人</small>');
      bars.set([
        { label: '每人的損失', value: per, cls: 'is-stop', text: yuan(per) },
        { label: '出聲的成本', note: '每人，舉例', value: COST, cls: 'is-mist', text: yuan(COST) }
      ], Math.max(per, COST));
      if (per > COST) {
        note.innerHTML = '每人損失 <b>' + yuan(per).replace(/<[^>]+>/g, '') + '</b>，比出聲的成本大。每個受害者都值得站出來反對，這個保護會遇到強烈的反對。';
      } else if (per === COST) {
        note.innerHTML = '每人損失剛好等於出聲的成本 <b>1,000 元</b>，出聲和不出聲打平。再多一點人分擔，就沒人值得出聲了。';
      } else {
        note.innerHTML = '每人只損失 <b>' + yuan(per).replace(/<[^>]+>/g, '') + '</b>，不到出聲的成本 1,000 元。每個人都選擇不出聲，這個保護不會遇到強烈的反對。';
      }
    });
  })();

  /* ───── 圖 2：從總帳算到誰會出聲 ───── */
  (function fig2() {
    var fig = $('#fig2');
    if (!fig) return;
    var bars = GM.bars('#f2-bars', {});
    var STEPS = [
      { max: 10, rows: [
        { label: '消費者一共損失', value: 10, cls: 'is-stop', text: '10<small>億元</small>' },
        { label: '廠商一共多賺', value: 6, cls: 'is-go', text: '6<small>億元</small>' }
      ] },
      { max: 3000000, rows: [
        { label: '每個消費者損失', value: 50, cls: 'is-stop', text: '50<small>元</small>' },
        { label: '每家廠商多賺', value: 3000000, cls: 'is-go', text: '300<small>萬元</small>' }
      ] },
      { max: 2900000, rows: [
        { label: '消費者出聲的淨好處', note: '50 − 1,000', value: 950, cls: 'is-stop', text: '−950<small>元</small>' },
        { label: '廠商遊說的淨好處', note: '300 萬 − 10 萬', value: 2900000, cls: 'is-go', text: '+290<small>萬元</small>' }
      ] },
      { max: 200, rows: [
        { label: '出聲的消費者', note: '要求自由貿易', value: 0, cls: 'is-stop', text: '0<small>人</small>' },
        { label: '去遊說的廠商', note: '要求保護', value: 200, cls: 'is-go', text: '200<small>家</small>' }
      ] }
    ];
    GM.steps(fig, { onStep: function (i) { bars.set(STEPS[i].rows, STEPS[i].max); } });
  })();

  /* ───── 圖 3：中位選民 ───── */
  (function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var PREF = [0, 2, 4, 6, 8, 10, 14, 18, 24, 32, 40];   /* 11 個選民偏好的關稅率（舉例），中位數 10% */
    var MED = 10;
    var a = 30, b = 20;
    var vaEl = $('#f3-va'), vbEl = $('#f3-vb'), winEl = $('#f3-win');

    function votes() {
      var va = 0, vb = 0;
      PREF.forEach(function (p) {
        var da = Math.abs(p - a), db = Math.abs(p - b);
        if (da < db) va += 1; else if (db < da) vb += 1; else { va += 0.5; vb += 0.5; }
      });
      return [va, vb];
    }

    var plot = GM.plot(host, {
      x: [0.3, 11.7], y: [0, 44],
      xLabel: '選民', yLabel: '偏好的關稅率',
      yTicks: [{ v: 0, t: '0' }, { v: 10, t: '10%' }, { v: 20, t: '20%' }, { v: 30, t: '30%' }, { v: 40, t: '40%' }],
      aria: '11 個選民照偏好的關稅率由低到高排隊，中位選民偏好 10%；兩條水平虛線是兩黨的關稅政見',
      draw: function (c) {
        c.path(PREF.map(function (p, i) { return [i + 1, p]; }), 'p-soft');
        c.vguide(6, MED);
        if (a === b) {
          c.line(0.3, a, 11.7, a, 'p-d p-dash');
          c.label(11.7, a, 't_{A} = t_{B}', { dx: -4, dy: -8, anchor: 'end' });
        } else {
          c.line(0.3, a, 11.7, a, 'p-d p-dash');
          c.line(0.3, b, 11.7, b, 'p-s p-dash');
          var close = Math.abs(a - b) < 5;
          c.label(11.7, a, 't_{A}', { dx: -4, dy: close && a < b ? 20 : -8, anchor: 'end', cls: 'p-lab--box' });
          c.label(11.7, b, 't_{B}', { dx: -4, dy: close && b < a ? 20 : -8, anchor: 'end' });
        }
        PREF.forEach(function (p, i) {
          var da = Math.abs(p - a), db = Math.abs(p - b);
          c.dot(i + 1, p, da < db ? '' : (db < da ? 'p-dot--hull' : 'p-dot--fill'));
        });
        c.xTick(6, '中位選民');
        c.label(6, MED, 't_{M}', { dx: -12, dy: -10, anchor: 'end', cls: 'p-lab--mist' });
      }
    });

    function render() {
      var v = votes();
      vaEl.innerHTML = GM.num(v[0], 1) + '<small>票</small>';
      vbEl.innerHTML = GM.num(v[1], 1) + '<small>票</small>';
      winEl.textContent = v[0] > v[1] ? 'A 黨贏' : (v[1] > v[0] ? 'B 黨贏' : '平手');
      if (plot) plot.redraw();
    }

    var rA = GM.range('#f3-a', function (v) { a = v; $('#f3-ao').textContent = v + '%'; render(); });
    var rB = GM.range('#f3-b', function (v) { b = v; $('#f3-bo').textContent = v + '%'; render(); });
    $('#f3-meet').addEventListener('click', function () { rA.set(MED); rB.set(MED); });
    $('#f3-reset').addEventListener('click', function () { rA.set(30); rB.set(20); });
  })();

  /* ───── 圖 4：哪個模型說的 ───── */
  GM.sorter('#f4', {
    bins: [{ id: 'mv', label: '中位選民' }, { id: 'ca', label: '集體行動' }, { id: 'mix', label: '合在一起的模型' }],
    items: [
      { text: 'Both parties will offer the same tariff policy to court the median voter.', lang: 'en', bin: 'mv', why: '兩個政黨搶選票，往光譜中間靠，是中位選民定理。' },
      { text: '每個消費者省下的錢，比不上花時間去爭取自由貿易的成本，所以沒人去爭取。', bin: 'ca', why: '團體整體有誘因，個人沒有誘因，正是集體行動問題。' },
      { text: 'A policy that inflicts large losses on a few people but benefits a large number of people should be chosen.', lang: 'en', bin: 'mv', why: '一人一票，照顧多數人的政策會被選上，這是中位選民定理的預測。' },
      { text: '可能因自由貿易而失業的勞工，很願意花時間爭取保護。', bin: 'ca', why: '損失大的人沒有集體行動問題，每個人都有很強的誘因出聲。這是集體行動那兩張投影片的後半段。' },
      { text: 'Policies that impose large losses for society as a whole but small losses on each individual may therefore not face strong opposition.', lang: 'en', bin: 'ca', why: '整體損失大、每人損失小，就沒人反對，這是集體行動問題的結論。' },
      { text: '政治人物要靠受歡迎的政策拿選票，也需要特殊利益團體的競選捐款。', bin: 'mix', why: '選票來自中位選民的邏輯，捐款來自沒有集體行動問題的團體，兩個合在一起。' },
      { text: '保護讓全體選民的福利下降，卻換來特殊利益團體的捐款，政治人物要在兩者之間取捨。', bin: 'mix', why: '一邊是全體選民的福利，一邊是特殊利益團體的捐款，在兩者之間取捨，是合在一起的模型。' }
    ]
  });

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', { verdict: function (s) {
    var many = 'large numbers of people';
    var harmMany = s.harm === many, gainMany = s.gain === many;
    var w = s.why;
    if (harmMany === gainMany) {
      return { ok: false, title: '這句話沒有對比', text: harmMany
        ? '受害的和得利的都是很多人，句子就沒有「多數對少數」的不對稱了。這一題的重點正是一邊人多、一邊人少，先把兩個空格換成一多一少。'
        : '受害的和得利的都只有少數人，句子就沒有「多數對少數」的不對稱了。這一題的重點正是一邊人多、一邊人少，先把兩個空格換成一多一少。' };
    }
    if (harmMany) {
      if (w === 'the problem of collective action') return { ok: true, text: '多數人各損失一點、少數人各得到很多，少數人組織起來、多數人不出聲。這就是圈題和 2025 期末考第 11 題的正確答案。' };
      if (w === 'the problem of median voter') return { ok: false, text: '中位選民定理預測的方向剛好相反：一人一票，應該選讓多數人得利的政策。它解釋不了「多數人受害」。這是 2025 期末考第 11 題新換上去的錯誤選項。' };
      if (w === "the prisoner's dilemma") return { ok: false, text: '囚犯困境講的是國家和國家之間：每一國都保護，結果大家都變差（第 20 關）。它不是在講一國之內誰受害、誰得利。' };
      return { ok: false, text: '大眾的確沒出聲，但這只是把現象再說一次。題目問的是原因：每個人的好處比不上出聲的成本，這就是集體行動問題。' };
    }
    if (w === 'the problem of median voter') return { ok: true, text: '少數人受害、多數人得利，正是中位選民定理預測「應該」被選上的政策（投影片 10-28）。不過投影片緊接著說，現實的貿易政策並沒有照這個預測走。' };
    if (w === 'the problem of collective action') return { ok: false, text: '集體行動問題解釋的是反方向：受害的人多而分散，才組織不起來。這裡受害的是少數人，他們每人損失很大，反而最會出聲。' };
    if (w === "the prisoner's dilemma") return { ok: false, text: '囚犯困境講的是國家和國家之間的賽局，和一國之內誰受害、誰得利無關。' };
    return { ok: false, text: '這句裡得利的是多數人，用「大眾不參與政治」解釋不通；多數人得利的政策，正是一人一票會選出來的結果，那是中位選民定理。' };
  } });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '19',
    code: 'CH10 Q10',
    questions: [
      {
        id: 'ch10-ex10', kind: 'circled', source: '老師圈題 Ch10 第 10 題',
        en: 'The fact that trade policy often imposes harm on large numbers of people, and benefits only a few may be explained by',
        zh: '貿易政策常常讓很多人受害、只讓少數人得利，這個現象可以用什麼來解釋？',
        back: { href: '#a2', label: 'A2 集體行動問題' },
        options: [
          { en: 'the lack of political involvement of the public.', zh: '大眾缺乏政治參與。', why: '大眾的確沒出聲，但這只是描述現象，沒有說出原因。原因是每個人的好處比不上出聲的成本，也就是集體行動問題。' },
          { en: 'the power of advertisement.', zh: '廣告的力量。', why: '課本沒有用廣告來解釋貿易政策。' },
          { en: 'the problem of collective action.', zh: '集體行動問題。', why: '受害的人很多，但每人只損失一點，不值得花成本出聲；得利的人很少，每人利益很大，很會組織起來爭取。', correct: true },
          { en: 'the basic impossibility of the democratic system to reach a fair solution.', zh: '民主制度根本不可能達成公平的解決。', why: '說得太絕對。課本只說某些政策不會遇到強烈反對，沒有說民主制度不可能公平。' },
          { en: 'a cycle of political corruption.', zh: '政治腐敗的循環。', why: '課本的解釋是每個人的誘因不同，不是貪腐。' }
        ],
        explain: '看到「<span lang="en">harm on large numbers of people, benefits only a few</span>」，就是 <b>collective action</b>。人多的一方每人損失小、組織不起來；人少的一方每人利益大、很會組織。'
      },
      {
        id: 'f25-mc11', kind: 'exam', source: '2025 期末考第 11 題', twist: '換錯誤選項',
        en: 'The fact that trade policy often imposes harm on large numbers of people, and benefits only a few may be explained by',
        zh: '貿易政策常常讓很多人受害、只讓少數人得利，這個現象可以用什麼來解釋？',
        back: { href: '#b1', label: 'B1 中位選民定理' },
        options: [
          { en: 'the lack of political involvement of the public.', zh: '大眾缺乏政治參與。', why: '只是描述大眾沒出聲，沒有解釋為什麼不出聲。' },
          { en: 'the problem of median voter.', zh: '中位選民的問題。', why: '中位選民定理預測的方向相反：一人一票，會選讓多數人得利的政策。它解釋不了「多數人受害」。' },
          { en: 'the problem of collective action.', zh: '集體行動問題。', why: '多數人各損失一點，不值得出聲；少數人各得到很多，會組織起來。', correct: true },
          { en: 'the basic impossibility of the democratic system to reach a fair solution.', zh: '民主制度根本不可能達成公平的解決。', why: '太絕對，課本沒有這種說法。' }
        ],
        explain: '和圈題一模一樣的題幹，只是把一個錯誤選項換成 <span lang="en">median voter</span>，並少了 corruption 那個選項。它是投影片裡真的模型，但預測的是「照顧多數人」，剛好和題目的現象相反。'
      },
      {
        id: 'ch10-ex12', kind: 'ex', source: '老師練習題 Ch10 第 12 題', twist: '換模型',
        en: 'The simple model of competition among political parties long used by political scientists tends to lead to the practical solution of selecting the',
        zh: '政治學家長期使用的「政黨競爭」簡單模型，實際上會導向選出哪一種關稅？',
        back: { href: '#b1', label: 'B1 中位選民定理' },
        options: [
          { en: 'optimal tariff.', zh: '最適關稅。', why: '最適關稅是讓大國福利最大的稅率（第 17 關）。政黨要的是選票，不是福利最大。' },
          { en: 'prohibitive tariff.', zh: '禁止性關稅。', why: '高到沒有進口的關稅是光譜的極端，政黨往中間靠，不會往極端走。' },
          { en: 'zero (free-trade) tariff.', zh: '零關稅（自由貿易）。', why: '只有中位選民剛好偏好零關稅時才會是 0。模型預測的是中位選民偏好的稅率，不是固定的 0。' },
          { en: 'the tariff rate favored by the median voter.', zh: '中位選民偏好的關稅率。', why: '兩個政黨都想拿過半的票，都往中間靠，最後都提出中位選民最喜歡的關稅。', correct: true },
          { en: 'the tariff rate supported by exporters.', zh: '出口商支持的關稅率。', why: '出口商是一個利益團體。中位選民模型看的是一人一票，不是哪個團體。' }
        ],
        explain: '<span lang="en">competition among political parties</span> 就是中位選民定理：兩黨、過半選票、往中間靠，結果是 <span lang="en">the tariff rate favored by the median voter</span>。'
      },
      {
        id: 'ch10-ex11', kind: 'ex', source: '老師練習題 Ch10 第 11 題', twist: '換問題',
        en: 'Protectionism tends to be concentrated in two sectors',
        zh: '保護主義通常集中在哪兩個部門？',
        back: { href: '#b2', label: 'B2 受保護的兩個產業' },
        options: [
          { en: 'agriculture and clothing.', zh: '農業和成衣。', why: '投影片 Which Industries Are Protected 列的就是這兩個：農業（糖配額、日本稻米關稅、歐盟共同農業政策）和成衣（MFA）。', correct: true },
          { en: 'high-tech and national security sensitive industries.', zh: '高科技和國安敏感產業。', why: '投影片列的受保護產業沒有高科技。' },
          { en: 'capital and skill intensive industries.', zh: '資本和技術密集的產業。', why: '投影片列的是農業和成衣，不是用資本或技術密集來分類。' },
          { en: 'industries concentrated in the South and in the Midwest of the country.', zh: '集中在美國南部和中西部的產業。', why: '課本是用產業分類，不是用地區。' },
          { en: 'financial services and manufacturing based in the Midwest.', zh: '金融服務業和中西部的製造業。', why: '金融服務不在投影片列的受保護產業裡。' }
        ],
        explain: '記兩個字：農、衣。<span lang="en">Agriculture and clothing</span> 都是人少、組織好、利害大的團體，沒有集體行動問題。'
      },
      {
        id: 'l19-own1', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'Consumers as a group would gain from free trade, yet they rarely lobby for it. According to the collective action argument, this is because',
        zh: '消費者整體會因自由貿易得利，卻很少去遊說爭取。依照集體行動的論點，這是因為',
        back: { href: '#a2', label: 'A2 集體行動問題' },
        options: [
          { en: 'consumers as a group would lose from free trade.', zh: '消費者整體會因自由貿易受損。', why: '題目一開始就說消費者整體會得利，這個選項和前提矛盾。' },
          { en: "each individual consumer's benefit is small compared to the cost and time required to advocate free trade.", zh: '每個消費者個人的好處，比起爭取自由貿易要花的成本和時間很小。', why: '這幾乎就是投影片的原句：團體有誘因，個人沒有誘因。', correct: true },
          { en: 'the median voter prefers a prohibitive tariff.', zh: '中位選民偏好禁止性關稅。', why: '這是另一個模型，而且中位選民定理預測的是照顧多數人（消費者），不是解釋消費者為什麼不出聲。' },
          { en: 'import-competing producers outnumber consumers.', zh: '和進口競爭的生產者人數比消費者多。', why: '剛好相反。生產者人少、消費者人多，人多的一方才有集體行動問題。' },
          { en: 'free trade lowers national welfare.', zh: '自由貿易會降低國家福利。', why: 'Ch10 的效率論點是：對小國來說，自由貿易時國家福利最高。而且這和消費者為什麼不出聲無關。' }
        ],
        explain: '把圈題倒過來問：不給現象問原因，而是問細節。集體行動問題的核心就是一句話：<span lang="en">his benefit is not large compared to the cost and time required to advocate free trade</span>。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
