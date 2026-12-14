/* 第 6 關：規模經濟下的定價（Ch8 圈題第 1 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var num = GM.num;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var signed = function (n, d) { var s = num(n, d); return (n > 0 && s !== '0' ? '+' : '') + s; };

  /* 麵包店（為了說明而舉的例子）：總成本 C = 2,400 + 20Q，需求 Q = 840 − 10P */
  var F = 2400, MC = 20, A = 840, B = 10;
  function ac(q) { return F / q + MC; }
  function price(q) { return (A - q) / B; }        /* P = 84 − 0.1Q */
  function mrev(q) { return price(q) - q / B; }    /* MR = P − Q/B */
  function snap(x, lo, hi) { return Math.max(lo, Math.min(hi, Math.round(x / 20) * 20)); }

  /* ───── 圖 1：價格等於邊際成本，賠掉固定成本 ───── */
  (function fig1() {
    var host = $('#f1-chart'), input = $('#f1-q');
    if (!host || !input) return;
    var q = +input.value;
    var qo = $('#f1-qo'), acEl = $('#f1-ac'), gapEl = $('#f1-gap'), lossEl = $('#f1-loss');
    var slider = null;

    var pl = GM.plot(host, {
      x: [0, 680], y: [0, 90],
      xLabel: '一天賣幾個', yLabel: '每個的成本和價格（元）',
      xTicks: [100, 200, 300, 400, 500, 600], xTicksCompact: [200, 400, 600],
      yTicks: [20, 40, 60, 80],
      padCompact: { b: 52 },
      aria: function () {
        return '平均成本曲線隨產量下降，一直在邊際成本 20 元的上方。現在一天賣 ' + q + ' 個，平均成本 ' + num(ac(q), 2) +
          ' 元，照 20 元賣，每個賠 ' + num(ac(q) - MC, 2) + ' 元，一天賠 2,400 元。';
      },
      onDrag: function (x) { if (slider) slider.set(snap(x, 40, 640)); },
      draw: function (c) {
        var a = ac(q);
        c.area([[0, MC], [0, a], [q, a], [q, MC]], 'p-f-stop');
        c.fn(ac, 27, 680, 'p-main', 96);
        c.line(0, MC, 680, MC, 'p-alt');
        c.vguide(q, a);
        if (c.Y(MC) - c.Y(a) >= 16) c.dot(q, MC, 'p-dot--hull');
        c.dot(q, a);
        c.label(676, ac(676), 'AC', { anchor: 'end', dy: -14, cls: 'p-lab--big p-lab--box' });
        c.label(676, MC, 'MC', { anchor: 'end', dy: 24, cls: 'p-lab--big' });
        c.label(676, 82, '每個賠 ' + num(a - MC, 2) + ' 元 × ' + q + ' 個', { anchor: 'end', cls: 'p-lab--mist' });
        c.label(676, 82, '一天賠 2,400 元', { anchor: 'end', dy: 27, cls: 'p-lab--big p-lab--stop' });
      }
    });

    function update(v) {
      q = v;
      var a = ac(q);
      qo.innerHTML = q + '<small>個</small>';
      acEl.innerHTML = num(a, 2) + '<small>元</small>';
      gapEl.innerHTML = num(a - MC, 2) + '<small>元</small>';
      lossEl.innerHTML = fmt((a - MC) * q) + '<small>元</small>';
      pl.redraw();
    }
    slider = GM.range(input, update);
  })();

  /* ───── 圖 2：獨占定價（課本 Fig. 8-1 換成麵包店的數字） ───── */
  (function fig2() {
    var host = $('#f2-chart'), input = $('#f2-q'), jump = $('#f2-jump');
    if (!host || !input || !jump) return;
    var q = +input.value;
    var qo = $('#f2-qo'), note = $('#f2-note');
    var bars = GM.bars('#f2-bars', { max: 84 });
    var slider = null;

    var pl = GM.plot(host, {
      x: [0, 700], y: [0, 90],
      xLabel: '一天賣幾個', yLabel: '價格和成本（元）',
      xTicks: [100, 200, 300, 400, 500, 600], xTicksCompact: [200, 400, 600],
      yTicks: [20, 40, 60, 80],
      padCompact: { b: 52 },
      aria: function () {
        var p = price(q), a = ac(q);
        return '獨占廠商的定價圖：需求曲線 D、邊際收益 MR、平均成本 AC、邊際成本 MC。現在一天賣 ' + q + ' 個，價格 ' + num(p, 2) +
          ' 元，平均成本 ' + num(a, 2) + ' 元，邊際收益 ' + num(mrev(q), 2) + ' 元，利潤 ' + fmt((p - a) * q) + ' 元。';
      },
      onDrag: function (x) { if (slider) slider.set(snap(x, 80, 640)); },
      draw: function (c) {
        var p = price(q), a = ac(q), pi = (p - a) * q;
        var tone = pi > 0.5 ? 1 : (pi < -0.5 ? -1 : 0);
        if (tone) c.area([[0, a], [0, p], [q, p], [q, a]], tone > 0 ? 'p-f-go' : 'p-f-stop');

        c.line(0, 84, 700, 14, 'l06-dm');
        c.line(0, 84, 420, 0, 'l06-dm p-dash');
        c.fn(ac, 27, 700, 'p-main', 96);
        c.line(0, MC, 700, MC, 'p-alt');

        /* 直的參考線：經過「MR」兩個字的那幾格，從字的上面開始畫 */
        var g0 = (q > 425 && q < (c.compact ? 515 : 475)) ? 12 : 0;
        c.line(q, g0, q, Math.max(p, a), 'l06-guide');

        c.dot(320, MC, 'p-dot--fill');
        if (Math.abs(c.Y(p) - c.Y(a)) >= 10) c.dot(q, a);
        c.dot(q, p, 'p-dot--hull');

        c.label(500, 34, 'D', { dx: 8, dy: -8, cls: 'p-lab--big' });
        c.label(420, 0, 'MR', { dx: 8, dy: -8, cls: 'p-lab--big' });
        c.label(700, ac(700), 'AC', { anchor: 'end', dy: -8, cls: 'p-lab--big p-lab--box' });
        c.label(2, MC, 'MC', { dy: 23, cls: 'p-lab--big' });

        c.label(696, 84, '（價格 ' + num(p, 2) + ' − 平均成本 ' + num(a, 2) + '）× ' + q + ' 個', { anchor: 'end', cls: 'p-lab--small p-lab--mist' });
        c.label(696, 84, tone > 0 ? '利潤 ' + fmt(pi) + ' 元' : (tone < 0 ? '虧損 ' + fmt(-pi) + ' 元' : '利潤 0 元'),
          { anchor: 'end', dy: 26, cls: 'p-lab--big ' + (tone > 0 ? 'p-lab--go' : (tone < 0 ? 'p-lab--stop' : '')) });
      }
    });

    function update(v) {
      q = v;
      var p = price(q), a = ac(q), m = mrev(q), pi = (p - a) * q;
      if (Math.abs(pi) < 0.5) pi = 0;
      qo.innerHTML = q + '<small>個</small>';
      $$('button', jump).forEach(function (b) {
        b.setAttribute('aria-pressed', +b.dataset.q === q ? 'true' : 'false');
      });

      /* MR 比 MC 高是綠色（多賣有利），比 MC 低是紅色，相等是黃色；MR 是負的時候橫條長度是 0，數字照實寫 */
      bars.set([
        { label: '邊際收益 MR', note: '多賣 1 個多收', value: Math.max(0, m), text: num(m, 1) + '<small>元</small>',
          cls: m > MC ? 'is-go' : (m < MC ? 'is-stop' : 'is-buoy') },
        { label: '邊際成本 MC', note: '多做 1 個多花', value: MC, cls: 'is-hull', text: MC + '<small>元</small>' }
      ]);

      var html, cls = '';
      if (q === 320) {
        html = '<b>利潤最大。</b>MR 和 MC 都是 20 元，多賣或少賣，利潤都會變少。這時價格 52 元，平均成本 27.5 元，一天賺 7,840 元。';
        cls = 'is-go';
      } else if (q === 600) {
        html = '<b>剛好打平。</b>價格和平均成本都是 24 元，收入剛好付清全部成本，利潤是 0。';
      } else if (q === 640) {
        html = '<b>賠掉整筆固定成本。</b>價格降到 20 元，等於邊際成本，低於平均成本 23.75 元，一天賠 2,400 元。';
        cls = 'is-stop';
      } else if (q < 320) {
        html = '<b>還可以多賣。</b>MR 是 ' + num(m, 1) + ' 元，比 MC 的 20 元高，多賣一個，利潤還會增加。現在一天賺 ' + fmt(pi) + ' 元。';
      } else if (q < 600) {
        html = '<b>賣太多了。</b>MR 是 ' + num(m, 1) + ' 元，比 MC 的 20 元低，多賣的每一個都讓利潤變少。現在一天賺 ' + fmt(pi) + ' 元。';
      } else {
        html = '<b>開始賠錢。</b>價格 ' + num(p, 2) + ' 元，已經低於平均成本 ' + num(a, 2) + ' 元，一天賠 ' + fmt(-pi) + ' 元。';
        cls = 'is-stop';
      }
      note.className = 'fig__note' + (cls ? ' ' + cls : '');
      note.innerHTML = html;
      pl.redraw();
    }

    slider = GM.range(input, update);
    GM.segment(jump, function (b) { slider.set(+b.dataset.q); });
  })();

  /* ───── 圖 3：每一句在講哪一種市場 ───── */
  GM.sorter('#f3-sort', {
    bins: [
      { id: 'pc', label: '完全競爭' },
      { id: 'mono', label: '獨占' },
      { id: 'oli', label: '寡占' },
      { id: 'mc', label: '壟斷性競爭' }
    ],
    items: [
      { text: '整個產業只有一家廠商，價格自己定。', bin: 'mono',
        why: '只有一家就是獨占（monopoly）。它用邊際收益等於邊際成本決定產量，再從需求曲線決定價格。' },
      { text: 'An industry with only a few firms.', lang: 'en', bin: 'oli',
        why: 'Only a few firms，少數幾家，是寡占（oligopoly）。' },
      { text: 'Each firm takes the prices charged by its rivals as given.', lang: 'en', bin: 'mc',
        why: '把對手的價格當成給定，是課本給壟斷性競爭的第二個假設。寡占剛好相反，要先猜對手的反應。完全競爭的廠商也接受市場價格，但它沒有自己的價格可定；這一句講的是自己定價、卻不猜對手反應的廠商。' },
      { text: '廠商多到誰都影響不了價格，價格被壓到等於邊際成本。', bin: 'pc',
        why: '價格不是自己定的，是完全競爭。有內部規模經濟的廠商在這種市場會虧損。' },
      { text: "Firms' pricing policies are interdependent.", lang: 'en', bin: 'oli',
        why: 'Interdependent 是互相牽動。家數少，一家改價會明顯影響別家，這是寡占的特徵。' },
      { text: '可以自由進入，長期的經濟利潤是零，但價格仍然高於邊際成本。', bin: 'mc',
        why: '有賺就有人進來，直到價格等於平均成本。平均成本比邊際成本高，所以價格還是高於邊際成本。完全競爭的長期利潤也是零，但價格等於邊際成本。' }
    ]
  });

  /* ───── 圖 4：廠商家數和每家的利潤（課本 Table 8-1 的本國汽車市場） ───── */
  (function fig4() {
    var input = $('#f4-n'), lot = $('#f4-lot');
    if (!input || !lot) return;
    var S = 900000, FX = 750000000, C = 5000, K = 30000;      /* K = 1/b，b = 1/30,000 */
    var bars = GM.bars('#f4-bars', { unit: '美元', digits: 0 });
    var no = $('#f4-no'), qEl = $('#f4-q'), mEl = $('#f4-m'), piEl = $('#f4-pi'), note = $('#f4-note');

    var svg = '<svg viewBox="0 0 640 74" focusable="false">';
    for (var i = 0; i < 10; i++) {
      svg += '<g class="l06-fac" transform="translate(' + (9.5 + i * 64) + ' 64) scale(1.25)">' +
        '<path d="M0 0V-22L12-30V-22L24-30V-22L36-30V0ZM27-44H33V-26H27Z"/>' +
        '<rect x="14" y="-11" width="8" height="11"/></g>';
    }
    svg += '<line class="l06-ground" x1="0" x2="640" y1="65" y2="65"/></svg>';
    lot.innerHTML = svg;
    var facs = $$('.l06-fac', lot);

    function update(n) {
      var p = C + K / n;            /* PP：P = c + 1/(b × n) */
      var q = S / n;                /* 每家的銷售量 */
      var a = FX / q + C;           /* CC：AC = n × F/S + c */
      var per = p - a, pi = per * q;
      if (Math.abs(per) < 0.005) { per = 0; pi = 0; }

      facs.forEach(function (f, k) { f.classList.toggle('is-off', k >= n); });
      lot.classList.toggle('is-go', per > 0);
      lot.classList.toggle('is-stop', per < 0);

      no.innerHTML = n + '<small>家</small>';
      bars.set([
        { label: '價格', note: '家數越多越低', value: p, cls: 'is-hull' },
        { label: '平均成本', note: '家數越多越高', value: a }
      ], 15000);
      qEl.innerHTML = num(q / 10000, 1) + '<small>萬輛</small>';
      mEl.innerHTML = signed(per, 0) + '<small>美元</small>';
      piEl.innerHTML = signed(pi / 1e8, 1) + '<small>億美元</small>';

      var html, cls = '';
      if (per > 0) {
        html = '<b>有賺。</b>價格 ' + fmt(p) + ' 美元，高於平均成本 ' + fmt(a) + ' 美元，每家一年大約賺 ' + num(pi / 1e8, 1) +
          ' 億美元。外面的廠商看到有利潤，就會進來。';
        cls = 'is-go';
      } else if (per < 0) {
        html = '<b>賠錢。</b>價格 ' + fmt(p) + ' 美元，低於平均成本 ' + fmt(a) + ' 美元，每家一年大約賠 ' + num(-pi / 1e8, 1) +
          ' 億美元。撐不下去的廠商會退出。';
        cls = 'is-stop';
      } else {
        html = '<b>剛好打平。</b>價格等於平均成本，都是 10,000 美元。外面的不想進來，裡面的也不想走，這就是長期均衡。';
      }
      note.className = 'fig__note' + (cls ? ' ' + cls : '');
      note.innerHTML = html;
    }
    GM.range(input, update);
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var p = s.p, pi = s.pi;
      if (p === 'marginal cost') {
        if (pi === 'negative') return { ok: true, text: '這就是圈題的正確答案 B。有規模經濟時，平均成本高於邊際成本；價格訂在邊際成本，就低於平均成本。用 C = F + c × Q 來算，賠掉的剛好是固定成本 F。' };
        if (pi === 'zero') return { ok: false, text: '價格等於邊際成本，收入只夠付每個的材料錢，固定成本完全收不回來，利潤是 −F，不是零。要打平，價格得等於平均成本。' };
        if (pi === 'positive') return { ok: false, text: '方向反了，這是圈題的選項 E。平均成本比邊際成本高，價格訂在邊際成本，每賣一個都賠。' };
        return { ok: false, text: '這是圈題的選項 C。價格等於邊際成本是完全競爭的結果；對有規模經濟的廠商來說，這樣賣是虧損。利潤最大的條件是邊際收益等於邊際成本。' };
      }
      if (p === 'average cost') {
        if (pi === 'zero') return { ok: true, text: '價格等於平均成本，每個收進來的錢剛好等於每個的成本，利潤是零。壟斷性競爭的長期均衡就停在這裡。' };
        if (pi === 'negative') return { ok: false, text: '價格等於平均成本時，收入剛好付清全部成本，不賺也不賠。價格要低於平均成本才會虧損。' };
        if (pi === 'positive') return { ok: false, text: '價格等於平均成本，利潤是零。價格要高於平均成本才有賺，課本說 P > AC 的時候才有獨占利潤。' };
        return { ok: false, text: '價格等於平均成本，利潤是零，不是最大。麵包店利潤最大的時候，價格是 52 元，平均成本是 27.5 元。' };
      }
      if (pi === 'maximized') return { ok: false, text: '這是圈題的選項 A，把兩件事混在一起了。利潤最大的條件是邊際收益等於邊際成本，不是價格等於邊際收益。自己定價的廠商，價格一定高於邊際收益。' };
      if (pi === 'positive') return { ok: false, text: '這是圈題的選項 D。要多賣就得全部降價，所以邊際收益一定低於價格。價格等於邊際收益這個條件不會成立，更推不出利潤一定是正的。' };
      if (pi === 'negative') return { ok: false, text: '會賠掉固定成本的是價格等於邊際成本。對自己定價的廠商來說，邊際收益一定低於價格，價格等於邊際收益這個條件不會成立。' };
      return { ok: false, text: '利潤是零的條件是價格等於平均成本。邊際收益是拿來和邊際成本比的，不是拿來和價格比的。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '06',
    code: 'CH08 Q01',
    questions: [
      {
        id: 'ch8-ex01', kind: 'circled', source: '老師圈題 Ch8 第 1 題',
        en: 'If a firm that uses a production process that yields economies of scale charges a price equal to ________, then profit will be ________.',
        zh: '如果一家生產過程有規模經濟的廠商，把價格訂在等於 ________，那麼利潤會是 ________。',
        back: { href: '#a2', label: 'A2 照邊際成本賣，剛好賠掉固定成本' },
        options: [
          { en: 'marginal revenue; maximized', zh: '邊際收益；最大', why: '利潤最大的條件是邊際收益等於邊際成本，不是價格等於邊際收益。自己定價的廠商，價格一定高於邊際收益。' },
          { en: 'marginal cost; negative', zh: '邊際成本；負的', why: '有規模經濟時，平均成本高於邊際成本。價格訂在邊際成本就低於平均成本，固定成本收不回來，利潤是負的。', correct: true },
          { en: 'marginal cost; maximized', zh: '邊際成本；最大', why: '價格等於邊際成本是完全競爭的結果。對有規模經濟的廠商來說，這樣賣是虧損，不是利潤最大。' },
          { en: 'marginal revenue; positive', zh: '邊際收益；正的', why: '要多賣就得全部降價，邊際收益一定低於價格，價格不會等於邊際收益，也推不出利潤是正的。' },
          { en: 'marginal cost; positive', zh: '邊際成本；正的', why: '方向反了。價格等於邊際成本時低於平均成本，每賣一個都賠。' }
        ],
        explain: '先看第一格。自己定價的廠商，價格不會等於 marginal revenue，刪掉 A 和 D。剩下三個都是 marginal cost；有規模經濟時 marginal cost 低於 average cost，照這個價錢賣一定虧損，所以是 negative。'
      },
      {
        id: 'ch8-ex02', kind: 'ex', source: '老師練習題 Ch8 第 2 題', twist: '換市場',
        en: "Under oligopoly, firms' pricing policies are ________ and, under monopolistic competition, they are ________.",
        zh: '在寡占下，廠商的定價政策是 ________；在壟斷性競爭下，則是 ________。',
        back: { href: '#b1', label: 'B1 不完全競爭有三種' },
        options: [
          { en: 'interdependent; independent', zh: '互相牽動；各自獨立', why: '寡占只有少數幾家，一家定價會影響別家，所以互相牽動。壟斷性競爭把對手的價格當成給定，各定各的。', correct: true },
          { en: 'independent; interdependent', zh: '各自獨立；互相牽動', why: '兩格剛好寫反。定價前要先猜對手反應的是寡占。' },
          { en: 'cooperative; uncooperative', zh: '合作的；不合作的', why: '課本用來區分這兩種市場的，是定價會不會互相牽動，不是合不合作。' },
          { en: 'uncooperative; cooperative', zh: '不合作的；合作的', why: '和上一個選項一樣，合不合作不是課本區分這兩種市場的依據。' },
          { en: 'profit maximizing; revenue maximizing', zh: '追求利潤最大；追求收入最大', why: '兩種市場的廠商都追求利潤最大，沒有哪一種改成追求收入最大。' }
        ],
        explain: '關鍵是定價時要不要管對手的反應。Oligopoly 家數少，要管，所以是 interdependent；monopolistic competition 假設對手的價格是給定的，不用管，所以是 independent。'
      },
      {
        id: 'ch8-ex05', kind: 'ex', source: '老師練習題 Ch8 第 5 題', twist: '換時間',
        en: 'A firm in long-run equilibrium under monopolistic competition will earn',
        zh: '壟斷性競爭下，處於長期均衡的廠商會賺到',
        back: { href: '#b2', label: 'B2 有賺頭就有人進來' },
        options: [
          { en: 'positive monopoly profits because each sells a differentiated product.', zh: '正的獨占利潤，因為每一家賣的是有差異的產品。', why: '產品有差異只是讓廠商能自己定價。只要有利潤，新廠商就會進來，長期留不住。' },
          { en: 'positive oligopoly profits because each firm sells a differentiated product.', zh: '正的寡占利潤，因為每家廠商賣的是有差異的產品。', why: '壟斷性競爭不是寡占，而且自由進入會把利潤壓到零。' },
          { en: 'zero economic profits because of free entry.', zh: '零經濟利潤，因為可以自由進入。', why: '價格高於平均成本就有人進來，低於平均成本就有人退出，長期停在價格等於平均成本，利潤是零。', correct: true },
          { en: 'negative economic profits because it has economies of scale.', zh: '負的經濟利潤，因為它有規模經濟。', why: '照邊際成本賣才會虧損。壟斷性競爭的廠商價格高於邊際成本；真的虧損的話，會有廠商退出，直到利潤回到零。' },
          { en: 'positive economic profit if it engages in international trade.', zh: '正的經濟利潤，如果它從事國際貿易。', why: '貿易讓市場變大，但長期均衡的條件不變，還是自由進入把利潤壓到零。' }
        ],
        explain: '看到 long-run equilibrium 和 monopolistic competition，就想到 free entry。廠商進進出出，最後價格等於平均成本，所以是 zero economic profits。'
      },
      {
        id: 'l06-own1', kind: 'own', source: '自編變化題', twist: '換問題',
        en: 'A monopolist maximizes its profit by producing the quantity at which',
        zh: '獨占廠商要讓利潤最大，應該生產到哪一個數量：',
        back: { href: '#a3', label: 'A3 那廠商怎麼定價' },
        options: [
          { en: 'price equals marginal cost.', zh: '價格等於邊際成本。', why: '這是完全競爭的結果。有規模經濟的廠商這樣賣，會賠掉固定成本。' },
          { en: 'price equals average cost.', zh: '價格等於平均成本。', why: '價格等於平均成本，利潤是零，不是最大。' },
          { en: 'price equals marginal revenue.', zh: '價格等於邊際收益。', why: '要多賣就得全部降價，邊際收益一定低於價格，兩者不會相等。' },
          { en: 'marginal revenue equals marginal cost.', zh: '邊際收益等於邊際成本。', why: '多賣一個多收的錢，剛好等於多做一個多花的錢，這時候利潤最大。價格再從需求曲線讀出來。', correct: true },
          { en: 'average cost equals marginal cost.', zh: '平均成本等於邊際成本。', why: '有規模經濟時，平均成本一直高於邊際成本，兩者不會相等。' }
        ],
        explain: '定價只比兩個數字：多賣一個多收的錢（marginal revenue）和多做一個多花的錢（marginal cost）。兩者相等時利潤最大。圈題的選項 A 就是把這個條件改成「價格等於 marginal revenue」來騙人。'
      },
      {
        id: 'l06-own2', kind: 'own', source: '自編變化題', twist: '換成問成本',
        en: 'Suppose a firm’s total costs are C = F + c × Q, where F is fixed costs and c is the constant marginal cost. As output Q increases, average cost ________ and is always ________ marginal cost.',
        zh: '假設廠商的總成本是 C = F + c × Q，F 是固定成本，c 是固定不變的邊際成本。產量 Q 增加時，平均成本會 ________，而且永遠 ________ 邊際成本。',
        back: { href: '#a1', label: 'A1 平均成本和邊際成本' },
        options: [
          { en: 'rises; above', zh: '上升；高於', why: '平均成本是 F/Q + c。Q 變大時 F/Q 變小，所以是下降，不是上升。' },
          { en: 'rises; below', zh: '上升；低於', why: '兩格都反了。平均成本隨產量下降，而且因為多了 F/Q 這一段，一定高於邊際成本。' },
          { en: 'remains constant; equal to', zh: '維持不變；等於', why: '固定成本 F 是零的時候才會這樣，那就沒有規模經濟了。' },
          { en: 'falls; below', zh: '下降；低於', why: '下降沒錯。但平均成本比邊際成本多了 F/Q，F/Q 是正的，所以是高於。' },
          { en: 'falls; above', zh: '下降；高於', why: 'AC = F/Q + c，MC = c。Q 越大，F/Q 越小，平均成本下降，但永遠比 c 高。', correct: true }
        ],
        explain: '把平均成本寫成 F/Q + c 就看得出來：它隨產量下降，而且永遠比邊際成本 c 多出 F/Q。這就是照邊際成本賣一定賠錢的原因。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
