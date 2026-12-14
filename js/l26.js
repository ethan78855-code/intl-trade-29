/* 第 26 關：技術外溢與外部性（Ch12 圈題第 4 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;

  function wan(n) { return num(n, 0) + '<small>萬元</small>'; }
  function wanSigned(n) { return (n > 0 ? '+' : '') + num(n, 0) + '<small>萬元</small>'; }
  function jian(n) { return num(n, 0) + '<small>件</small>'; }

  /* 共用的例子：甲公司的研發案
     第 k 件替甲多賺 105 − 10k 萬元（畫成直線 100 − 10Q），每件成本 40 萬元，
     所以沒有補貼時甲做 6 件。每件另外讓別家免費多賺 e 萬元。 */
  var MC = 40, QP = 6;

  /* ───── 圖 1：私人利益和社會利益 ───── */
  (function fig1() {
    var host = $('#f1-bars'), slider = $('#f1-s');
    if (!host || !slider) return;
    var OWN = 80, COST = 100;
    var bars = GM.bars(host, { unit: '萬元', digits: 0 });
    var out = $('#f1-so'), soc = $('#f1-soc'), net = $('#f1-net'), note = $('#f1-note');

    GM.range(slider, function (s) {
      var total = OWN + s, n = total - COST;
      bars.set([
        { label: '甲自己多賺', note: '私人利益', value: OWN },
        { label: '別家免費多賺', note: '外溢出去的好處', value: s, cls: 'is-buoy' },
        { label: '所有人一共多賺', note: '社會利益', value: total, cls: 'is-go', total: true },
        { label: '研發成本', note: '甲一個人付', value: COST, cls: 'is-mist' }
      ], 160);
      out.innerHTML = wan(s);
      soc.innerHTML = wan(total);
      net.innerHTML = wanSigned(n);
      note.classList.toggle('is-stop', n > 0);
      if (n > 0) {
        note.innerHTML = '<b>對社會划算，卻沒有人做。</b>所有人一共多賺 ' + num(total, 0) + ' 萬元，比成本多 ' + num(n, 0) +
          ' 萬元。可是甲自己只拿得到 80 萬元，比成本少，所以不做。';
      } else if (n === 0) {
        note.innerHTML = '所有人一共多賺 100 萬元，剛好等於成本，做不做對社會沒有差別。甲自己只拿得到 80 萬元，不會做。';
      } else {
        note.innerHTML = '所有人一共多賺 ' + num(total, 0) + ' 萬元，還是比成本少。這個研發對社會也不划算，甲不做是對的。';
      }
    });
  })();

  /* ───── 圖 2：公司做的量比社會想要的少 ───── */
  (function fig2() {
    var host = $('#f2-chart'), slider = $('#f2-e');
    if (!host || !slider) return;
    var e = +slider.value;
    var out = $('#f2-eo'), qsEl = $('#f2-qs'), gapEl = $('#f2-gap'), lossEl = $('#f2-loss');

    var p = GM.plot(host, {
      x: [0, 11], y: [0, 150],
      xLabel: '做了幾件研發案', yLabel: '每件的金額（萬元）',
      xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 40, 80, 120],
      aria: function () {
        return '橫軸是研發案的件數，縱軸是每件的金額。成本是一條 40 萬元的水平線。甲自己多賺的那條線往右下走，在第 6 件碰到成本線。' +
          '加上別家免費多賺的 ' + e + ' 萬元以後，社會那條線比較高，在第 ' + (QP + e / 10) + ' 件才碰到成本線。';
      },
      draw: function (c) {
        var qs = QP + e / 10;
        if (e > 0) c.area([[QP, MC], [QP, MC + e], [qs, MC]], 'p-f-stop');
        c.line(0, MC, 11, MC, 'p-alt');
        c.line(0, 100 + e, 11, e - 10, 'p-go');
        c.line(0, 100, 10, 0, 'p-main');
        c.vguide(QP, MC);
        if (e > 0) c.vguide(qs, MC);
        c.dot(QP, MC);
        if (e > 0) c.dot(qs, MC, 'p-dot--go');
        c.label(0.3, 97 + e, '社會', { dx: 4, dy: -8, cls: 'p-lab--go' });
        c.label(3, 70, '私人', { dx: -4, dy: 18, anchor: 'end', cls: 'p-lab--box' });
        c.label(0.3, MC, '每件成本', { dy: 19, cls: 'p-lab--mist' });
      }
    });

    GM.range(slider, function (v) {
      e = v;
      p.redraw();
      out.innerHTML = wan(e);
      qsEl.innerHTML = jian(QP + e / 10);
      gapEl.innerHTML = jian(e / 10);
      lossEl.innerHTML = wan(e * e / 20);
    });
  })();

  /* ───── 圖 3：正的、負的，還是不算 ───── */
  GM.sorter('#f3', {
    bins: [
      { id: 'pos', label: '正的外部性' },
      { id: 'neg', label: '負的外部性' },
      { id: 'none', label: '不是外部性' }
    ],
    items: [
      { text: '甲公司的工程師跳槽到同業，把新製程的做法也帶了過去。同業沒有付錢給甲。', bin: 'pos',
        why: '知識流到別家，別家得到好處卻沒有付錢。好處落在別人身上，是正的外部性。' },
      { text: '工廠排放廢氣，附近居民多花錢看病，工廠沒有賠償。', bin: 'neg',
        why: '看病的錢是工廠造成的成本，卻由居民承受。成本丟給別人，是負的外部性。' },
      { text: 'Technological benefits for society discovered through private production, but from which private firms cannot fully profit.', lang: 'en', bin: 'pos',
        why: '私人生產替社會找到技術上的好處，廠商卻沒辦法從中完全獲利。投影片在這一句後面直接標了 <span lang="en">Positive externality</span>。' },
      { text: '乙公司付權利金給甲公司，取得授權以後使用甲的專利。', bin: 'none',
        why: '乙有付錢，甲創造的好處透過權利金回到甲手上，沒有白白落到別人身上。' },
      { text: 'Environmental costs for society caused by private production, but for which private firms do not fully pay.', lang: 'en', bin: 'neg',
        why: '私人生產替社會帶來環境成本，廠商卻沒有全額負擔。投影片在這一句後面標了 <span lang="en">Negative externality</span>。' },
      { text: '甲公司買了新機器，自己的生產成本下降。', bin: 'none',
        why: '好處全部留在甲自己身上，沒有落到別人身上。' },
      { text: 'Production in China could cause air pollution in Korea.', lang: 'en', bin: 'neg',
        why: '成本落在另一個國家的人身上。外部性不只發生在國內，也會跨過國界。' }
    ]
  });

  /* ───── 圖 4：補貼多少才剛好 ───── */
  (function fig4() {
    var host = $('#f4-chart'), slider = $('#f4-s'), seg = $('#f4-e');
    if (!host || !slider || !seg) return;
    var ES = [10, 30, 50];
    var e = 30, s = +slider.value;
    var out = $('#f4-so'), qEl = $('#f4-q'), qsEl = $('#f4-qs'), wEl = $('#f4-w'), note = $('#f4-note');

    /* 每件補貼 sub 萬元，甲多做 sub / 10 件。多做的這幾件，對社會的好處減掉成本，加起來是： */
    function gain(ext, sub) { return (ext * sub - sub * sub / 2) / 10; }

    var p = GM.plot(host, {
      x: [0, 60], y: [-130, 150],
      xLabel: '政府每件補貼（萬元）', yLabel: '社會比不補貼多賺（萬元）',
      xTicks: [0, 10, 20, 30, 40, 50, 60], xTicksCompact: [0, 20, 40, 60],
      yTicks: [-120, -60, 0, 60, 120],
      aria: function () {
        return '橫軸是政府每件研發案補貼的金額，縱軸是社會比完全不補貼多賺多少。外溢是 ' + e + ' 萬元時，曲線先上升，在補貼 ' + e +
          ' 萬元的地方到最高點 ' + num(gain(e, e), 0) + ' 萬元，之後往下掉。現在補貼 ' + s + ' 萬元，社會比不補貼多賺 ' + num(gain(e, s), 0) + ' 萬元。';
      },
      draw: function (c) {
        c.area([[0, 0], [60, 0], [60, -130], [0, -130]], 'p-f-stop2');
        c.line(0, 0, 60, 0, 'p-alt p-thin');
        ES.forEach(function (x) {
          if (x !== e) c.fn(function (v) { return gain(x, v); }, 0, 60, 'p-soft p-dash');
        });
        c.fn(function (v) { return gain(e, v); }, 0, 60, 'p-main');
        c.vguide(s, gain(e, s));
        ES.forEach(function (x) {
          if (x !== e) c.dot(x, gain(x, x), 'p-dot--fill');
        });
        c.dot(e, gain(e, e), 'p-dot--fill');
        /* 剛好停在最高點時，保留黃色的點，不再蓋一個空心點上去 */
        if (s !== e) c.dot(s, gain(e, s), gain(e, s) < 0 ? 'p-dot--stop' : '');
      }
    });

    function update() {
      var w = gain(e, s), q = QP + s / 10, qs = QP + e / 10;
      p.redraw();
      out.innerHTML = wan(s);
      qEl.innerHTML = jian(q);
      qsEl.innerHTML = jian(qs);
      wEl.innerHTML = wanSigned(w);
      note.classList.toggle('is-go', s === e);
      note.classList.toggle('is-stop', w < 0);
      if (s === 0) {
        note.innerHTML = '不補貼：甲做 6 件，比社會希望的 ' + qs + ' 件少。';
      } else if (s < e) {
        note.innerHTML = '<b>補得不夠。</b>甲多做了幾件，一共 ' + q + ' 件，還是比社會希望的 ' + qs + ' 件少。';
      } else if (s === e) {
        note.innerHTML = '<b>剛剛好。</b>補貼等於外溢，甲做 ' + q + ' 件，正是社會希望的量。多賺的 ' + num(w, 0) + ' 萬元是這條曲線的最高點。';
      } else if (w > 0) {
        note.innerHTML = '<b>補過頭了。</b>甲做到 ' + q + ' 件，比社會希望的 ' + qs + ' 件多。多出來的幾件，成本比它們替社會帶來的好處還高，所以多賺的金額變少了。';
      } else if (w === 0) {
        note.innerHTML = '<b>等於白補。</b>補貼是外溢的兩倍，甲做到 ' + q + ' 件。划算的幾件賺到的，剛好被不划算的幾件賠光。';
      } else {
        note.innerHTML = '<b>比不補貼還差。</b>甲做到 ' + q + ' 件，其中不划算的太多，社會反而比完全不補貼少了 ' + num(-w, 0) + ' 萬元。';
      }
    }

    GM.segment(seg, function (b) { e = +b.dataset.v; update(); });
    GM.range(slider, function (v) { s = v; update(); });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    var fig = $('#fig5');
    if (!fig) return;
    var clause = $('#f5-clause'), small = $('#f5-small'), what2 = $('#f5-what2');

    GM.morph(fig, {
      verdict: function (st) {
        var know = st.thing === 'knowledge', soc = st.big === 'social', ben = st.what === 'benefits';
        clause.textContent = know ? 'that other firms can use without paying for it' : 'that they do not pay for';
        small.textContent = soc ? 'private' : 'social';
        what2.textContent = st.what;

        if (know) {
          if (soc && ben) return { ok: true, text: '別的廠商不用付錢就用到知識，多出來的好處落在別人身上，所以社會利益比私人利益大。這就是圈題的正確答案。' };
          if (!soc && ben) return { ok: false, text: '大小關係反了。社會利益已經包含廠商自己的利益，再加上別人免費得到的，不會比私人利益小。這是圈題的選項 D。' };
          if (soc && !ben) return { ok: false, text: '這句在描述負的外部性，例如污染。題幹講的是知識被白用，流到別人身上的是好處，不是成本。這是圈題的選項 A。' };
          return { ok: false, text: '知識外溢多出來的是好處，和成本無關。研發的成本由廠商自己付，私人成本和社會成本一樣大，沒有誰超過誰。' };
        }
        if (soc && !ben) return { ok: true, text: '污染的成本有一部分由別人承受，所以社會成本比廠商自己付的成本大。這是負的外部性。圈題選項 A 的那句話，要配這樣的題幹才對。' };
        if (!soc && !ben) return { ok: false, text: '大小關係反了。社會成本包含廠商自己付的成本，再加上別人承受的污染損害，只會更大。' };
        if (soc && ben) return { ok: false, text: '這句是正的外部性。污染丟給別人的是成本，不是好處，要比的是 <span lang="en">costs</span>。' };
        return { ok: false, text: '照課本的記法，污染造成的損害算在成本那一邊。利益這一邊，私人和社會一樣大，所以這句不成立。要寫成 <span lang="en">social costs exceed private costs</span>。' };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '26',
    code: 'CH12 Q04',
    questions: [
      {
        id: 'ch12-ex04', kind: 'circled', source: '老師圈題 Ch12 第 4 題',
        en: 'If firms in an industry are generating knowledge that other firms can use without paying for it, this industry is characterized by',
        zh: '如果一個產業裡的廠商創造出別的廠商不用付錢就能使用的知識，這個產業的特徵是',
        back: { href: '#a2', label: 'A2 好處流到別人身上，叫外部性' },
        options: [
          { en: 'social costs that exceed private costs.', zh: '社會成本大於私人成本。', why: '這是負的外部性，例如污染。題幹講的是知識被白用，流到別人身上的是好處，不是成本。' },
          { en: 'social benefits that exceed private benefits.', zh: '社會利益大於私人利益。', why: '別人免費用到知識，多出來的好處落在別人身上。社會利益等於私人利益加上這一份，所以比較大。', correct: true },
          { en: 'social costs that exceed social benefits.', zh: '社會成本大於社會利益。', why: '這是在說整件事對社會不划算。題幹沒有這個意思，知識外溢反而讓社會多得到好處。' },
          { en: 'private benefits that exceed social benefits.', zh: '私人利益大於社會利益。', why: '大小關係反了。社會利益已經包含私人利益，再加上別人免費得到的，不會比較小。' },
          { en: 'social benefits that undermine private benefits.', zh: '社會利益破壞了私人利益。', why: '題目要比的是誰大誰小。undermine 是破壞，這句沒有回答，外部性也不是這個意思。' }
        ],
        explain: '看到 without paying for it，就知道是好處流到別人身上，所以比的是 benefits，而且 social 比 private 大。把 benefits 換成 costs 的選項 A 是污染那一種，方向相反。'
      },
      {
        id: 'ch12-ex05', kind: 'ex', source: '老師練習題 Ch12 第 5 題', twist: '問政府該怎麼做',
        en: "It is argued that high-tech industries typically generate new technologies but cannot fully appropriate the commercial benefits associated with their inventions or discoveries. If this is true then in order to maximize a country's real income, the government should",
        zh: '有人主張，高科技產業通常會創造新技術，卻沒辦法把發明或發現帶來的商業利益全部據為己有。如果這是真的，要讓一國的實質所得最大，政府應該',
        back: { href: '#b2', label: 'B2 政府該怎麼做' },
        options: [
          { en: 'tax the high-tech firms.', zh: '對高科技廠商課稅。', why: '方向相反。研發已經做得太少，課稅會讓它更少。課稅是用來對付負的外部性的。' },
          { en: 'subsidize the high-tech firms.', zh: '補貼高科技廠商。', why: '廠商拿到的好處比社會得到的少，所以做太少。補貼把這段差距補回來，研發的量才會接近社會想要的。', correct: true },
          { en: 'protect the high-tech firms.', zh: '保護高科技廠商。', why: '保護是用關稅或配額擋進口。問題出在創造知識這個活動做得太少，保護沒有直接對準它，還會讓消費者付更高的價格。' },
          { en: 'outsource high-tech production.', zh: '把高科技生產外包出去。', why: '外包是把生產交給別人做，和知識外溢造成的投資不足無關。' },
          { en: 'discourage high-tech investments.', zh: '抑制高科技投資。', why: '方向相反。投資已經不足，還去抑制它，離社會想要的量更遠。' }
        ],
        explain: 'cannot fully appropriate 就是可專有性的問題，也就是正的外部性。正的外部性會讓市場做得太少，對症的做法是補貼。'
      },
      {
        id: 'ch12-ex01', kind: 'ex', source: '老師練習題 Ch12 第 1 題', twist: '問美國的做法',
        en: 'The United States',
        zh: '美國',
        back: { href: '#b3', label: 'B3 補貼的是研發，不是高科技這塊招牌' },
        options: [
          { en: 'does not provide more support for R&D as compared to other forms of investment.', zh: '對研發的支持，並沒有比對其他形式的投資多。', why: '投影片說美國透過稅法補貼研發，可見美國對研發有特別的支持。這個選項說沒有，剛好相反。' },
          { en: 'provides support for R&D by imposing high tariffs on R&D intensive products.', zh: '用對研發密集產品課高關稅的方式支持研發。', why: '投影片說的是透過稅法補貼研發，不是用關稅保護產品。' },
          { en: 'provides support for R&D by providing direct subsidies for such activities.', zh: '用直接補貼研發活動的方式支持研發。', why: '投影片說美國走的是稅法這條路：讓研發支出抵掉應稅所得。這不是直接發補貼。' },
          { en: 'provides support for R&D through tax legislation.', zh: '透過稅法支持研發。', why: '投影片：the U.S. subsidizes research and development through the tax code。tax legislation 和 tax code 是同一件事。', correct: true },
          { en: 'provides support for R&D through grant incentives.', zh: '用補助款當誘因來支持研發。', why: 'grant 是直接撥給的補助款。投影片講的是稅法上的扣除。' }
        ],
        explain: '這題是記憶題。投影片的句子是 Instead of subsidizing specific industries, the U.S. subsidizes research and development through the tax code. 關鍵字是 tax。'
      },
      {
        id: 'l26-own1', kind: 'own', source: '自編變化題', twist: '好處換成成本',
        en: 'If private production in an industry creates environmental costs for society that the firms do not fully pay, this industry is characterized by',
        zh: '如果一個產業的私人生產替社會帶來環境成本，而廠商沒有全額負擔，這個產業的特徵是',
        back: { href: '#b1', label: 'B1 四個字排出來的其他選項' },
        options: [
          { en: 'social benefits that exceed private benefits.', zh: '社會利益大於私人利益。', why: '這是正的外部性，例如知識外溢。這一題丟給別人的是成本，不是好處。' },
          { en: 'private costs that exceed social costs.', zh: '私人成本大於社會成本。', why: '大小關係反了。社會成本包含廠商自己付的成本，再加上別人承受的損害，只會更大。' },
          { en: 'social costs that exceed private costs.', zh: '社會成本大於私人成本。', why: '環境成本有一部分由別人承受，所以社會成本比廠商自己付的多。這是負的外部性。', correct: true },
          { en: 'a positive externality.', zh: '正的外部性。', why: '落到別人身上的是成本，所以是負的外部性，不是正的。' },
          { en: 'an appropriability problem.', zh: '可專有性的問題。', why: '可專有性講的是廠商拿不到自己創造的全部好處，屬於正的外部性。這一題講的是成本。' }
        ],
        explain: '先看落到別人身上的是什麼。是成本，就比 costs，而且是 social 比 private 大。這正是圈題選項 A 的那句話。'
      },
      {
        id: 'l26-own2', kind: 'own', source: '自編變化題', twist: '換說法',
        en: 'An appropriability problem exists when',
        zh: '可專有性的問題出現在',
        back: { href: '#a2', label: 'A2 好處流到別人身上，叫外部性' },
        options: [
          { en: 'a few firms earn excess profits in an imperfectly competitive industry.', zh: '不完全競爭的產業裡，少數幾家廠商賺到超額利潤。', why: '這是積極貿易政策的另一個理由，下一關的主題，和知識被白用無關。' },
          { en: 'firms cannot borrow enough to invest because financial markets work poorly.', zh: '金融市場運作不良，廠商借不到足夠的錢來投資。', why: '這是金融市場不健全，是另一種市場失靈（第 22 關）。可專有性講的是好處留不住。' },
          { en: 'private production creates environmental costs that the firms do not fully pay.', zh: '私人生產造成環境成本，而廠商沒有全額負擔。', why: '這是負的外部性。可專有性的問題是正的外部性：留不住的是好處。' },
          { en: 'firms that invest in new technology create knowledge that other firms can use without paying for it.', zh: '投資新技術的廠商創造出別的廠商不用付錢就能使用的知識。', why: '投影片的定義就是這一句。廠商沒辦法把研發的好處全部據為己有。', correct: true },
          { en: 'research and development expenses can be deducted from corporate taxable income.', zh: '研究與發展的支出可以從公司的應稅所得中扣除。', why: '這是美國用來補貼研發的做法，是解法，不是問題本身。' }
        ],
        explain: 'appropriate 是據為己有。appropriability problem 就是創造知識的廠商，沒辦法把好處全部留給自己。圈題的題幹講的正是這件事，只是沒有寫出這個名字。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
