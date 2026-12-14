/* 第 2 關：外部規模經濟與完全競爭（Ch7 圈題第 5 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var fmt1 = function (n) { var r = Math.round(n * 10) / 10; return (r % 1 === 0 ? String(r) : r.toFixed(1)); };

  /* ───── 圖 1：價格接受者 ─────
     市價 50 元，每個便當的平均成本 50 元，你每天備好 100 個。 */
  (function fig1() {
    var street = $('#f1-street'), slider = $('#f1-p');
    if (!street || !slider) return;

    var MARKET = 50, COST = 50, N = 100;
    var shop = '<svg viewBox="0 0 60 46" aria-hidden="true">' +
      '<path class="l02-roof" d="M4 16 10 4H50L56 16Z"/>' +
      '<rect class="l02-wall" x="8" y="16" width="44" height="28"/>' +
      '<rect class="l02-door" x="24" y="26" width="12" height="18"/></svg>';
    var dots = function (cls, n) {
      var out = '';
      for (var k = 0; k < n; k++) out += '<i' + (cls ? ' class="' + cls + '"' : '') + '></i>';
      return out;
    };

    var html = '<p class="l02-street__cap">這條街 20 家店裡的 5 家</p>';
    for (var i = 0; i < 5; i++) {
      var me = i === 2;
      html += '<div class="l02-stall' + (me ? ' is-me' : '') + '">' +
        '<span class="l02-tag">' + (me ? '<b id="f1-tag">50</b>' : '50') + '<small>元</small></span>' +
        shop +
        '<span class="l02-queue"' + (me ? ' id="f1-queue"' : '') + '>' + dots(me ? 'is-mine' : '', 4) + '</span>' +
        '<em>' + (me ? '你的店' : '別家') + '</em></div>';
    }
    street.innerHTML = html;
    street.setAttribute('aria-hidden', 'true');

    var tag = $('#f1-tag'), queue = $('#f1-queue');
    var po = $('#f1-po'), soldEl = $('#f1-sold'), revEl = $('#f1-rev'), proEl = $('#f1-pro'), note = $('#f1-note');

    GM.range(slider, function (p) {
      var sold = p > MARKET ? 0 : N;
      var rev = sold * p, profit = rev - COST * N;
      tag.textContent = p;
      po.innerHTML = p + '<small>元</small>';
      queue.innerHTML = p > MARKET ? dots('is-none', 4)
        : (p < MARKET ? dots('is-mine', 4) + dots('is-none', 4) : dots('is-mine', 4));
      soldEl.innerHTML = sold + '<small>個</small>';
      revEl.innerHTML = fmt(rev) + '<small>元</small>';
      proEl.innerHTML = GM.num(profit, 0) + '<small>元</small>';
      note.classList.toggle('is-stop', p !== MARKET);
      if (p > MARKET) {
        note.innerHTML = '<b>賣貴了。</b>隔壁一樣的便當只要 50 元，客人全部走去別家。你備好的 100 個賣不掉，今天賠 5,000 元。';
      } else if (p < MARKET) {
        note.innerHTML = '<b>賣便宜了。</b>客人擠過來，可是你一天只做得出 100 個，排在後面的人還是回去別家買。每個便當的成本是 50 元，每賣一個賠 ' +
          (COST - p) + ' 元，今天賠 ' + fmt((COST - p) * N) + ' 元。';
      } else {
        note.innerHTML = '<b>跟著市價。</b>100 個都賣掉，收入剛好等於成本。這是你唯一不賠錢的價格。';
      }
    });
  })();

  /* ───── 圖 2：讓其中一家變大 ─────
     internal：藍色的成本 24 + 36 / s，別家 60，市場總量固定 400，所以剩 5 − s 家。
     external：每一家的成本 24 + 14400 / 產業總產量，總產量 = 100 × (3 + s)。 */
  (function fig2() {
    var hi = $('#f2-int'), he = $('#f2-ext');
    if (!hi || !he) return;

    var G = 168, XS = [178, 224, 270];

    function factory(cls, x, s) {
      return '<g class="fac ' + cls + '" transform="translate(' + x + ' ' + G + ') scale(' + s + ')">' +
        '<rect x="27" y="-44" width="6" height="18"/>' +
        '<path d="M0 0V-22L12-30V-22L24-30V-22L36-30V0Z"/>' +
        '<rect class="fac__door" x="14" y="-11" width="8" height="11"/></g>';
    }
    function cross(x) {
      return '<path class="l02-shut" d="M' + (x + 5) + ' ' + (G - 34) + 'L' + (x + 31) + ' ' + (G - 4) +
        'M' + (x + 31) + ' ' + (G - 34) + 'L' + (x + 5) + ' ' + (G - 4) + '"/>';
    }
    function scene(aria, withCross) {
      return '<svg viewBox="0 38 320 158" role="img" aria-label="' + aria + '">' +
        '<g class="l02-me">' + factory('fac--me', 22, 1) + '</g>' +
        XS.map(function (x) {
          return '<g class="l02-peer">' + factory('', x, 1) + (withCross ? cross(x) : '') + '</g>';
        }).join('') +
        '<line class="who__ground" x1="8" x2="312" y1="' + G + '" y2="' + G + '"/>' +
        '<text class="who__cap" x="22" y="188">藍色這一家</text>' +
        '<text class="who__cap" x="242" y="188" text-anchor="middle">其他家</text>' +
      '</svg>';
    }
    function grow(node, s) {
      var scale = 1 + (s - 1) * 0.55;
      node.setAttribute('transform', 'translate(22 ' + G + ') scale(' + scale.toFixed(2) + ')');
    }
    function say(note, tone, html) {
      note.classList.toggle('l02-flat', tone === 'flat');
      note.classList.toggle('is-stop', tone === 'stop');
      note.classList.toggle('is-go', tone === 'go');
      note.innerHTML = html;
    }

    /* internal */
    hi.innerHTML = scene('四家工廠。藍色那一家變大以後，其他家陸續收掉', true);
    var bigI = $('.l02-me .fac', hi), peersI = $$('.l02-peer', hi);
    var oSi = $('#f2-si-o'), meI = $('#f2-int-me'), otI = $('#f2-int-ot'), otRow = $('#f2-int-otrow'), nI = $('#f2-int-n'), noteI = $('#f2-int-note');
    var INT_NOTE = {
      1: ['flat', '四家一樣大，成本都是 60 元，誰也沒有優勢。把藍色這一家拉大看看。'],
      2: ['stop', '藍色的成本降到 42 元，別家還是 60 元。藍色賣得比別家便宜還有賺，<b>有 1 家跟不上，收掉了</b>。'],
      3: ['stop', '藍色的成本降到 36 元，別家還是 60 元。<b>又收掉 1 家</b>，市場上只剩 2 家。'],
      4: ['stop', '藍色的成本降到 33 元。<b>別家全部收掉</b>，整個市場只剩一家大廠，價格由它決定，這就不是完全競爭了。']
    };
    GM.range('#f2-si', function (s) {
      grow(bigI, s);
      oSi.textContent = '×' + s;
      meI.innerHTML = fmt1(24 + 36 / s) + '<small>元</small>';
      peersI.forEach(function (g, i) { g.classList.toggle('is-gone', i >= 4 - s); });
      otRow.classList.toggle('same', s === 4);
      otI.innerHTML = s === 4 ? '都收掉了' : '60<small>元</small>';
      nI.textContent = (5 - s) + ' 家';
      say(noteI, INT_NOTE[s][0], INT_NOTE[s][1]);
    });

    /* external */
    he.innerHTML = scene('四家工廠。藍色那一家變大以後，其他家都還在', false);
    var bigE = $('.l02-me .fac', he);
    var oSe = $('#f2-se-o'), meE = $('#f2-ext-me'), otE = $('#f2-ext-ot'), noteE = $('#f2-ext-note');
    GM.range('#f2-se', function (s) {
      var total = 100 * (3 + s);
      var cost = fmt1(24 + 14400 / total);
      grow(bigE, s);
      oSe.textContent = '×' + s;
      meE.innerHTML = cost + '<small>元</small>';
      otE.innerHTML = cost + '<small>元</small>';
      if (s === 1) {
        say(noteE, 'flat', '四家一樣大，成本都是 60 元。把藍色這一家拉大看看。');
      } else {
        say(noteE, 'go', '整個產業的產量從 400 變成 ' + total + '，<b>每一家的成本都降到 ' + cost + ' 元</b>。藍色沒有比別家便宜，別家一家也沒少。');
      }
    });
  })();

  /* ───── 圖 3：internal 還是 external ───── */
  GM.sorter('#f3-sort', {
    bins: [
      { id: 'int', label: 'Internal' },
      { id: 'ext', label: 'External' },
      { id: 'both', label: '兩種都是' }
    ],
    items: [
      { text: 'The cost per unit depends on the size of the industry.', lang: 'en', bin: 'ext',
        why: '成本看整個產業的規模，是 external 的定義。' },
      { text: 'Large firms have a cost advantage over small firms.', lang: 'en', bin: 'int',
        why: '大廠比小廠便宜，代表成本看的是廠商自己的規模。' },
      { text: 'The industry typically consists of many small firms.', lang: 'en', bin: 'ext',
        why: '好處屬於整個產業，廠商不必變大，所以產業由很多小廠組成。' },
      { text: 'It tends to result in one huge monopoly.', lang: 'en', bin: 'int',
        why: '只有 internal 才是越大越便宜。走到極端，市場只剩一家。這是圈題的選項 C。' },
      { text: 'It is an important cause of international trade.', lang: 'en', bin: 'both',
        why: '投影片說 both external and internal economies of scale 都是國際貿易的重要原因。' },
      { text: '一家麵包店自己做得越多，烤箱的錢攤得越薄。', bin: 'int',
        why: '變大的是這一家店，受惠的也只有這一家店。' },
      { text: 'It focuses on the industry as a whole, not on individual firms.', lang: 'en', bin: 'ext',
        why: 'External 看整個產業。圈題的選項 E 故意把這句話說反。' },
      { text: '規模越大，每單位成本越低。', bin: 'both',
        why: '這是規模經濟共同的意思。兩種的差別只在於看的是誰的規模。' }
    ]
  });

  /* ───── 圖 4：往右下走的供給曲線 ─────
     平均成本（也就是供給）P = 40 + 20000 / Q；需求 P = 104 − (0.027 / s) Q，s 是客人的倍數。
     均衡取比較大的那個交點：s = 1 時 Q = 2000、P = 50；s = 2.25 時 Q = 5000、P = 44。 */
  (function fig4() {
    var host = $('#f4-chart'), slider = $('#f4-s');
    if (!host || !slider) return;

    var A = 104, B = 0.027, C = 40, F = 20000, YMIN = 30, QMAX = 8000;
    var s = 1, pl = null, rng = null;
    function ac(q) { return C + F / q; }
    function qStar(m) {
      var b = B / m;
      return (A - C + Math.sqrt((A - C) * (A - C) - 4 * b * F)) / (2 * b);
    }
    var Q0 = qStar(1), P0 = ac(Q0);
    var so = $('#f4-so'), qEl = $('#f4-q'), nEl = $('#f4-n'), pEl = $('#f4-p'), note = $('#f4-note');

    pl = GM.plot(host, {
      x: [0, QMAX], y: [YMIN, 75],
      xLabel: '整條街一天賣出的便當（個）', yLabel: '價格、成本（元）',
      xTicks: [2000, 4000, 6000],
      yTicks: [40, 50, 60, 70],
      aria: function () {
        var q = qStar(s);
        return '往右下走的供給曲線和需求線。客人是原來的 ' + GM.num(s, 2) + ' 倍時，一天賣出約 ' +
          GM.num(q, 0) + ' 個，價格約 ' + GM.num(ac(q), 1) + ' 元';
      },
      onDrag: function (x) {
        var best = 1, gap = Infinity;
        for (var m = 1; m <= 3.001; m += 0.25) {
          var g = Math.abs(qStar(m) - x);
          if (g < gap) { gap = g; best = m; }
        }
        if (rng && best !== s) rng.set(best);
      },
      draw: function (c) {
        var q = qStar(s), p = ac(q);
        if (s > 1) {
          c.line(0, A, (A - YMIN) / B, YMIN, 'p-soft p-dash');
          c.dot(Q0, P0, 'l02-ghost');
        }
        c.fn(ac, 1000, QMAX, 'p-main', 80);
        c.line(0, A, (A - YMIN) / (B / s), YMIN, 'p-alt');
        c.hguide(p, q);
        c.vguide(q, p);
        c.dot(q, p);
        c.label(7450, ac(7450), 'S', { dy: -12, cls: 'p-lab--big p-lab--box' });
        c.label((A - 68) / B * s, 68, 'D', { dx: 10, dy: 6, cls: 'p-lab--big' });
      }
    });

    rng = GM.range(slider, function (v) {
      s = v;
      pl.redraw();
      var q = qStar(s), p = ac(q), n = Math.round(q / 100);
      var exact = Math.abs(q - n * 100) < 0.5;
      var about = exact ? '' : '<small class="l02-about">約</small>';
      so.innerHTML = GM.num(s, 2) + '<small>倍</small>';
      qEl.innerHTML = about + GM.num(q, 0) + '<small>個</small>';
      nEl.innerHTML = about + n + '<small>家</small>';
      pEl.innerHTML = about + GM.num(p, 1) + '<small>元</small>';
      note.classList.toggle('is-go', s > 1);
      if (s > 1) {
        note.innerHTML = '客人變成 ' + GM.num(s, 2) + ' 倍：店從 20 家變成' + (exact ? ' ' : '大約 ') + n + ' 家，價格從 50 元降到' +
          (exact ? ' ' : '大約 ') + GM.num(p, 1) + ' 元。<b>店變多，價格變低。</b>';
      } else {
        note.innerHTML = '這是原本的市場：20 家店，每個便當 50 元。把客人變多看看。';
      }
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (st) {
      var ext = st.who === 'external', may = st.modal === 'may', ind = st.size === 'the industry';
      if (ext && may && ind) {
        return { ok: true, text: '前半句就是圈題的答案，後半句是理由。成本看整個產業的規模，每一家可以很小，所以產業可以是完全競爭。' };
      }
      if (!ext && !may && !ind) {
        return { ok: true, text: '前半句是老師練習題第 6 題的答案。成本看廠商自己的規模，大廠比較便宜，小廠被擠掉，產業變成不完全競爭。' };
      }
      if (ext && may) {
        return { ok: false, text: '結論對，理由錯。成本看 a firm 的規模是 internal 的定義，external 看的是 the industry。' };
      }
      if (ext && ind) {
        return { ok: false, text: '理由對，結論錯。成本看整個產業，沒有人能靠變大取得成本優勢，小廠不會被擠掉，所以是 may。這句話的前半就是圈題的選項 B。' };
      }
      if (ext) {
        return { ok: false, text: '兩個地方都錯。External 的成本看 the industry，而且可以和完全競爭並存。把 external 換成 internal，整句話就對了。' };
      }
      if (!may && ind) {
        return { ok: false, text: '結論對，理由錯。Internal 的成本看 a firm 的規模，不是 the industry。' };
      }
      if (may && !ind) {
        return { ok: false, text: '理由對，結論錯。成本看廠商自己的規模，大廠就有成本優勢，產業會變成不完全競爭，所以是 cannot。這句話的前半是第 6 題的選項 B。' };
      }
      return { ok: false, text: '兩個地方都錯。Internal 的成本看 a firm，而且不能和完全競爭並存。把 internal 換成 external，整句話就對了。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '02',
    code: 'CH07 Q05',
    questions: [
      {
        id: 'ch7-ex05', kind: 'circled', source: '老師圈題 Ch7 第 5 題',
        en: 'The existence of external economies of scale',
        zh: '外部規模經濟的存在……',
        back: { href: '#a3', label: 'A3 External 的好處屬於整個產業' },
        options: [
          { en: 'may be associated with a perfectly competitive industry.', zh: '可以和完全競爭的產業並存。', why: 'External 的成本好處來自整個產業，每一家廠商可以很小，沒有人能靠變大擠掉別人，所以產業可以是完全競爭。', correct: true },
          { en: 'cannot be associated with a perfectly competitive industry.', zh: '不可能和完全競爭的產業並存。', why: '這是 internal 的結論。大廠比較便宜的產業，才撐不住完全競爭。' },
          { en: 'tends to result in one huge monopoly.', zh: '容易造成一家超大的獨占廠商。', why: '獨占是 internal 走到極端的結果。External 的產業裡沒有人有成本優勢，通常是很多小廠。' },
          { en: 'tends to result in large profits for each firm.', zh: '容易讓每一家廠商賺到很高的利潤。', why: '完全競爭下，價格會被壓到等於平均成本。產業變大省下的成本變成比較低的價格，不是廠商的利潤。' },
          { en: 'focuses more on individual firms than the industry as a whole.', zh: '比較著重個別廠商，而不是整個產業。', why: '說反了。External 看的是整個產業的規模，看個別廠商的是 internal。' }
        ],
        explain: '先認主角是 external：成本看整個產業的規模，廠商不必變大，產業可以由很多小廠組成，所以 may be perfectly competitive。B 和 C 是 internal 的結果，E 把兩種的定義對調。'
      },
      {
        id: 'ch7-ex06', kind: 'ex', source: '老師練習題 Ch7 第 6 題', twist: '換主角',
        en: 'The existence of internal economies of scale',
        zh: '內部規模經濟的存在……',
        back: { href: '#a2', label: 'A2 讓其中一家變大' },
        options: [
          { en: 'focuses more on the industry than individual firms.', zh: '比較著重整個產業，而不是個別廠商。', why: '說反了。Internal 看的是個別廠商自己的規模，看整個產業的是 external。' },
          { en: 'may be associated with a perfectly competitive industry.', zh: '可以和完全競爭的產業並存。', why: '這是 external 的結論，也就是圈題的答案。Internal 的大廠有成本優勢，產業撐不住完全競爭。' },
          { en: 'is associated only with sophisticated products such as aircraft.', zh: '只和飛機這類精密的產品有關。', why: 'only 說得太絕對。只要廠商自己做得越多、每單位成本越低，就是 internal，不限於飛機。' },
          { en: 'cannot form the basis for international trade.', zh: '不能成為國際貿易的基礎。', why: '投影片說 both external and internal economies of scale 都是國際貿易的重要原因。' },
          { en: 'cannot be associated with a perfectly competitive industry.', zh: '不可能和完全競爭的產業並存。', why: '大廠比小廠便宜，小廠被擠掉，產業變成不完全競爭。', correct: true }
        ],
        explain: '主角換成 internal，答案就從 may 變成 cannot。投影片的說法是 large firms have a cost advantage over small firms，產業因此變成 imperfectly competitive。'
      },
      {
        id: 'ch7-ex07', kind: 'ex', source: '老師練習題 Ch7 第 7 題', twist: '換問題',
        en: 'When there are external economies of scale, an increase in the size of the market will',
        zh: '有外部規模經濟時，市場規模變大會',
        back: { href: '#b3', label: 'B3 市場變大' },
        options: [
          { en: 'increase the number of firms and raise the price per unit.', zh: '讓廠商家數增加，每單位價格上漲。', why: '家數增加對了，價格的方向反了。產業變大，成本和價格是下降。' },
          { en: 'increase the number of firms and lower the price per unit.', zh: '讓廠商家數增加，每單位價格下降。', why: '市場變大，更多廠商加入。產業越大，每一家的成本越低，價格跟著下降。', correct: true },
          { en: 'decrease the number of firms and raise the price per unit.', zh: '讓廠商家數減少，每單位價格上漲。', why: '兩個方向都反了。' },
          { en: 'decrease the number of firms and lower the price per unit.', zh: '讓廠商家數減少，每單位價格下降。', why: '價格下降對了。但 external 的廠商不必變大，市場變大時是更多廠商加入，家數不會減少。' },
          { en: 'not affect the number of firms, but will lower the price per unit.', zh: '不影響廠商家數，但每單位價格會下降。', why: '價格下降對了。但產業的產量變大，靠的是更多廠商加入，家數會增加。' }
        ],
        explain: '分成兩件事判斷。廠商家數：external 的產業由很多小廠組成，市場變大，加入的廠商變多。價格：供給曲線往右下走，產業的產量越大，價格越低。'
      },
      {
        id: 'l02-own1', kind: 'own', source: '自編變化題', twist: '換說法',
        en: 'An industry where economies of scale are purely external will typically',
        zh: '規模經濟純粹來自外部的產業，通常會',
        back: { href: '#a3', label: 'A3 External 的好處屬於整個產業' },
        options: [
          { en: 'consist of a few large firms and be imperfectly competitive.', zh: '由少數幾家大廠組成，而且是不完全競爭。', why: '這是 internal 的產業：大廠有成本優勢，最後剩下少數幾家。' },
          { en: 'be dominated by one huge monopoly.', zh: '被一家超大的獨占廠商支配。', why: '獨占是 internal 走到極端的結果，不是 external。' },
          { en: 'consist of many small firms and be perfectly competitive.', zh: '由許多小廠商組成，而且是完全競爭。', why: '這是投影片的原句。成本看整個產業的規模，廠商不必變大，產業由很多小廠組成。', correct: true },
          { en: 'consist of many small firms, each earning large profits.', zh: '由許多小廠商組成，每一家都賺到很高的利潤。', why: '前半對，後半錯。完全競爭下價格等於平均成本，沒有超額利潤。' }
        ],
        explain: '這一題把圈題的答案換成投影片的說法：many small firms 加上 perfectly competitive。看到 purely external，就想到廠商可以很小。'
      },
      {
        id: 'l02-own2', kind: 'own', source: '自編變化題', twist: '換問題',
        en: "With external economies of scale, the industry has a forward-falling supply curve. This means that the larger the industry's output,",
        zh: '有外部規模經濟時，產業的供給曲線往右下走。意思是：產業的產量越大，',
        back: { href: '#b2', label: 'B2 產業越大，願意賣的價格越低' },
        options: [
          { en: 'the higher the price at which firms are willing to sell.', zh: '廠商願意賣的價格越高。', why: '這是一般往右上走的供給曲線。有外部規模經濟時，方向相反。' },
          { en: 'the larger the profits earned by each firm.', zh: '每一家廠商賺到的利潤越多。', why: '完全競爭下價格等於平均成本，產業變大不會讓廠商多賺。' },
          { en: 'the fewer the firms in the industry.', zh: '產業裡的廠商家數越少。', why: '這是 internal 的直覺。External 的產業變大，是廠商變多。' },
          { en: 'the lower the price at which firms are willing to sell.', zh: '廠商願意賣的價格越低。', why: '產業越大，每一家的平均成本越低。完全競爭下價格等於平均成本，所以願意賣的價格也越低。', correct: true }
        ],
        explain: "投影片的原句是 the larger the industry's output, the lower the price at which firms are willing to sell。老師的註記是「負斜率 非正斜率」。"
      }
    ]
  };

  GM.gate(QUIZ);
})();
