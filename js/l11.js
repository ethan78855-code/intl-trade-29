/* 第 11 關：小國的關稅（Ch9 圈題第 7 題，2025 期末考原題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;
  var yuan = function (v, d) { return num(v, d == null ? 2 : d) + '<small>元</small>'; };
  var bags = function (v) { return num(v, 2) + '<small>萬袋</small>'; };

  /* 整關共用的例子（為了說明而舉的數字）
     H 國：需求 P = 10 − Q，供給 P = Q，不貿易時 5 元
     H 國的進口需求 MD：Q = 10 − 2P；F 國的出口供給 XS：Q = 2(P − 1)，不貿易時 1 元
     自由貿易：P = 3，進口 4 */

  /* ───── 圖 1：兩國的價格柱 ───── */
  (function fig1() {
    var lad = $('#f1-lad'), seg = $('#f1-seg');
    if (!lad || !seg) return;
    var th = $('#f1-th'), tf = $('#f1-tf'), note = $('#f1-note');
    var S = {
      aut: { h: 5, f: 1, m: 0,
        note: '兩國不貿易。H 國一袋 <b>5 元</b>，F 國一袋 <b>1 元</b>。在 F 國買、到 H 國賣，每袋可以賺 4 元，這筆錢還沒有人去賺。' },
      free: { h: 3, f: 3, m: 4,
        note: '開放貿易，小麥從 F 國運到 H 國。H 國的價格跌到 <b>3 元</b>，F 國的價格漲到 <b>3 元</b>。價差是 0，再搬也賺不到錢，價格就停在這裡。' },
      tar: { h: 3.5, f: 2.5, m: 3,
        note: 'H 國每袋課 1 元關稅。H 國漲到 <b>3.5 元</b>，F 國跌到 <b>2.5 元</b>，價差剛好是 <b>1 元</b>。運進 H 國的小麥從 4 萬袋減少到 3 萬袋。' }
    };
    function set(k) {
      var s = S[k];
      lad.dataset.state = k;
      th.style.setProperty('--v', s.h);
      th.style.setProperty('--lo', Math.min(s.h, s.f));
      tf.style.setProperty('--v', s.f);
      $('#f1-ph').innerHTML = yuan(s.h);
      $('#f1-pf').innerHTML = yuan(s.f);
      $('#f1-m').innerHTML = bags(s.m);
      $('#f1-gap').innerHTML = yuan(s.h - s.f);
      note.innerHTML = s.note;
    }
    GM.segment(seg, function (b) { set(b.dataset.v); });
    set('aut');
  })();

  /* ───── 圖 2：H 國越小，自己吞得越多 ─────
     世界上有 n 個和 H 一樣的進口國、n 個一樣的出口國，只有 H 課 t = 1：
     (n − 1)(10 − 2P*) + (10 − 2(P* + 1)) = 2n(P* − 1)  →  P* = 3 − 1/(2n) */
  (function fig2() {
    var host = $('#f2-bars');
    if (!host) return;
    var N = [1, 2, 5, 10, 25, 100];
    var SHARE = ['100%', '50%', '20%', '10%', '4%', '1%'];
    var bars = GM.bars(host, {});
    var out = $('#f2-no'), note = $('#f2-note');
    GM.range('#f2-n', function (i) {
      var n = N[i], fall = 1 / (2 * n), rise = 1 - fall;
      bars.set([
        { label: 'H 國漲了', note: '課關稅的國家', value: rise, text: '+' + num(rise, 3) + '<small>元</small>' },
        { label: 'F 國跌了', note: '賣小麥的國家', value: fall, cls: 'is-mist', text: '−' + num(fall, 3) + '<small>元</small>' }
      ], 1);
      out.textContent = SHARE[i];
      $('#f2-ph').innerHTML = yuan(3 + rise, 3);
      $('#f2-pf').innerHTML = yuan(3 - fall, 3);
      if (i === 0) {
        note.innerHTML = '全世界出口的小麥都賣給 H 國。它少買，F 國很有感覺：F 國的價格跌 <b>0.5 元</b>，H 國自己只漲 <b>0.5 元</b>。這就是圖 1 的情況。';
      } else if (i < 5) {
        note.innerHTML = 'H 國的進口只佔全世界的 <b>' + SHARE[i] + '</b>。它少買的量，對世界市場來說變小了：F 國的價格只跌 <b>' + num(fall, 3) + ' 元</b>，剩下的 <b>' + num(rise, 3) + ' 元</b>要由 H 國自己漲。';
      } else {
        note.innerHTML = 'H 國的進口只佔全世界的 <b>1%</b>。F 國的價格只跌 <b>0.005 元</b>，幾乎不動；H 國漲了 <b>0.995 元</b>，幾乎就是整個關稅。再小下去，就是課本說的小國。';
      }
    });
  })();

  /* ───── 圖 3：小國的供需圖（課本 Figure 9-5） ───── */
  (function fig3() {
    if (!$('#f3-chart')) return;
    var note = $('#f3-note');
    var mk = GM.market('#f3-chart', {
      demand: { a: 10, b: 1 }, supply: { c: 0, d: 1 }, pw: 3, t: 1, policy: 'tariff',
      numbers: true, show: [], x: [0, 10.5], y: [0, 8],
      xLabel: '數量（萬袋）', yLabel: '價格（元）',
      aria: 'H 國小麥的供給和需求。世界價格是一條不動的水平線，課關稅之後國內價格線比它高出一個關稅。',
      after: function (c, r) {
        c.label(0, r.p0, '世界價格', { dx: 8, dy: 17, cls: 'p-lab--small p-lab--mist' });
        if (r.t <= 0) return;
        c.label(0, r.p1, '國內價格', { dx: 8, dy: -8, cls: 'p-lab--box' });
        if (Math.abs(c.Y(r.p1) - c.Y(r.p0)) >= 26) {
          var xm = (r.qs1 + r.qd1) / 2;
          c.arrow(xm, r.p0, xm, r.p1);
          c.label(xm, (r.p0 + r.p1) / 2, 't', { dx: 9, dy: 5, cls: 'p-lab--en' });
        }
      }
    });
    GM.range('#f3-t', function (v) {
      var r = mk.set({ t: v });
      $('#f3-to').innerHTML = yuan(v);
      $('#f3-pt').innerHTML = yuan(r.p1);
      $('#f3-m').innerHTML = bags(r.m1);
      if (v <= 0) {
        note.innerHTML = '還沒課關稅。H 國的價格就是世界價格 <b>3 元</b>，自己生產 3 萬袋，消費 7 萬袋，進口 4 萬袋。';
      } else {
        note.innerHTML = '每袋課 <b>' + num(v, 2) + ' 元</b>。世界價格還是 3 元，H 國的價格變成 3 + ' + num(v, 2) + ' = <b>' + num(r.p1, 2) + ' 元</b>，漲的幅度剛好等於關稅。進口從 4 萬袋減少到 ' + num(r.m1, 2) + ' 萬袋。';
      }
    });
  })();

  /* ───── 圖 4：價格上漲以後，一步一步看 ───── */
  (function fig4() {
    if (!$('#f4-chart')) return;
    var step = 0;
    var mk = GM.market('#f4-chart', {
      demand: { a: 10, b: 1 }, supply: { c: 0, d: 1 }, pw: 3, t: 0, policy: 'tariff',
      show: [], x: [0, 9.2], y: [0, 8], padCompact: { l: 62 },   /* x 只畫到 9.2，手機上 S1、S2、D2、D1 四個刻度才排得下 */
      labels: { p1: 'P_{W}+t' }, letterNames: { c: '稅收' },
      aria: '小國課關稅的供需圖。國內價格從 PW 升到 PW 加 t，生產從 S1 增加到 S2，消費從 D1 減少到 D2，進口縮小，政府收到關稅。',
      after: function (c, r) {
        if (r.t <= 0) return;
        var ya = r.p1 + 0.55;
        c.arrow(1.2, r.p0, 1.2, r.p1);
        c.label(1.2, (r.p0 + r.p1) / 2, 't', { dx: 9, dy: 5, cls: 'p-lab--en' });
        if (step >= 2) {
          c.arrow(r.qs0, ya, r.qs1, ya);
          c.label((r.qs0 + r.qs1) / 2, ya, '生產增加', { dy: -9, anchor: 'middle', cls: 'p-lab--small' });
        }
        if (step >= 3) {
          c.arrow(r.qd0, ya, r.qd1, ya);
          c.label((r.qd0 + r.qd1) / 2, ya, '消費減少', { dy: -9, anchor: 'middle', cls: 'p-lab--small' });
        }
      }
    });
    GM.steps('#fig4', {
      onStep: function (i) {
        step = i;
        mk.set({ t: i === 0 ? 0 : 1, show: i === 4 ? ['c'] : [] });
      }
    });
  })();

  /* ───── 圖 5：世界市場的 MD 和 XS（課本 Figure 9-4 中間那一格） ───── */
  (function fig5() {
    var host = $('#f5-chart');
    if (!host) return;
    var st = { large: true, t: 1 };
    var note = $('#f5-note');

    function calc() {
      var t = st.t;
      if (st.large) return { q: 4 - t, pt: 3 + t / 2, pf: 3 - t / 2 };
      return { q: 4 - 2 * t, pt: 3 + t, pf: 3 };
    }

    var p = GM.plot(host, {
      x: [0, 7], y: [0, 6], xLabel: '進口量（萬袋）', yLabel: '價格（元）',
      aria: function () {
        var r = calc();
        return '世界市場的進口需求曲線 MD 和出口供給曲線 XS。' + (st.large ? 'H 是大國，XS 向右上傾斜。' : 'H 是小國，XS 是水平線。') +
          '關稅 ' + num(st.t, 2) + ' 元時，H 國的價格 ' + num(r.pt, 2) + ' 元，F 國的價格 ' + num(r.pf, 2) + ' 元，進口 ' + num(r.q, 2) + ' 萬袋。';
      },
      draw: function (c) {
        var r = calc(), t = st.t;
        var md = function (q) { return 5 - q / 2; };
        var xs = function (q) { return st.large ? 1 + q / 2 : 3; };
        var far = function (a, b) { return Math.abs(c.Y(a) - c.Y(b)) >= 17; };

        /* 自由貿易的價格和數量 */
        if (st.large) c.hguide(3, 4, 'p-g-world');
        c.vguide(4, 3);

        if (t > 0) {
          c.hguide(r.pt, r.q, 'p-g-home');
          if (st.large) c.hguide(r.pf, r.q, 'p-g-for');
          c.vguide(r.q, r.pt);
        }

        c.line(0, md(0), 7, md(7), 'p-main');
        c.line(0, xs(0), 7, xs(7), 'p-alt');
        c.label(6.3, md(6.3), 'MD', { dx: 8, dy: -6, cls: 'p-curve-d' });
        c.label(6.3, xs(6.3), 'XS', { dx: -8, dy: -10, anchor: 'end', cls: 'p-curve-s' });

        if (t > 0) {
          c.line(r.q, r.pf, r.q, r.pt, 'p-buoy');
          c.dot(r.q, r.pt);
          c.dot(r.q, r.pf, 'p-dot--hull');
          c.label(r.q, r.pt, '2', { dx: 8, dy: -11 });
          c.label(r.q, r.pf, '3', { dx: 10, dy: 20 });
        }
        c.dot(4, 3, 'p-dot--fill');
        c.label(4, 3, '1', { dx: 6, dy: -14 });

        /* 刻度：太擠的時候先留課稅之後的 */
        if (t > 0) {
          c.yTick(r.pt, num(r.pt, 2), { cls: 'p-tick--hot' });
          if (st.large) {
            c.yTick(r.pf, num(r.pf, 2));
            if (far(3, r.pt) && far(3, r.pf)) c.yTick(3, '3');
          } else {
            c.yTick(3, '3');
          }
          c.xTick(r.q, num(r.q, 2), { cls: 'p-tick--hot' });
          if (Math.abs(c.X(4) - c.X(r.q)) >= 26) c.xTick(4, '4');
        } else {
          c.yTick(3, '3');
          c.xTick(4, '4');
        }
      }
    });

    function paint() {
      var r = calc(), t = st.t;
      if (p) p.redraw();
      $('#f5-to').innerHTML = yuan(t);
      $('#f5-pt').innerHTML = yuan(r.pt);
      $('#f5-pf').innerHTML = yuan(r.pf);
      $('#f5-q').innerHTML = bags(r.q);
      if (t <= 0) {
        note.innerHTML = st.large
          ? '還沒課關稅。MD 和 XS 交在點 1：兩國的價格都是 <b>3 元</b>，H 國進口 4 萬袋。'
          : '還沒課關稅。小國看到的 XS 是一條水平線：不管它買多少，價格都是 <b>3 元</b>。';
      } else if (st.large) {
        note.innerHTML = 'H 是大國。<b>' + num(t, 2) + ' 元</b>的關稅由兩邊一起湊：H 國的價格漲 ' + num(t / 2, 2) + ' 元，到點 2；F 國的價格跌 ' + num(t / 2, 2) + ' 元，到點 3。H 國漲的幅度<b>不到</b>關稅。';
      } else {
        note.innerHTML = 'H 是小國。F 國的價格停在 3 元，點 3 留在水平的 XS 上。<b>' + num(t, 2) + ' 元</b>的關稅全部由 H 國的價格漲出來，到點 2 的 <b>' + num(r.pt, 2) + ' 元</b>。';
      }
    }

    GM.segment($('#f5-seg'), function (b) { st.large = b.dataset.v === 'large'; paint(); });
    GM.range('#f5-t', function (v) { st.t = v; paint(); });
  })();

  /* ───── 圖 6：題目變形器 ───── */
  GM.morph('#fig6', {
    verdict: function (s) {
      var small = s.size === 'small';
      if (s.h === 'lowers') {
        if (s.f === 'raises') {
          return { ok: false, text: '方向整個反了。關稅讓進口變少，課稅的 H 國價格上漲；F 國的價格不是不變就是下跌。兩題的選項 D（lowers the price of the good in H and could raise it in F）就是這種反過來的寫法。' };
        }
        if (s.f === 'lowers') {
          return { ok: false, text: 'H 國課稅以後，自己的價格是上漲，不是下跌。兩國一起跌（lowers the price of the good in both countries）在第 6 題和第 7 題都是錯的選項。' };
        }
        return { ok: false, text: 'F 國的部分要看 H 國的大小，但前半句已經錯了。關稅讓運進來的貨變少，H 國的價格是上漲。看到 H 國的價格 lowers，不管國家大小都可以先刪掉。' };
      }
      if (small) {
        if (s.f === 'does not affect') {
          return { ok: true, text: '這就是圈題的正解，練習題排在 E，2025 期末考第 9 題排在 B。小國影響不了世界價格，F 國的價格不變，H 國的價格漲足整個關稅。' };
        }
        if (s.f === 'lowers') {
          return { ok: false, text: 'H 國的價格上漲沒有錯，但 small country 影響不了世界價格，F 國的價格不會下跌。「H 漲、F 跌」是 large country 的答案，也是圈題的選項 B。' };
        }
        return { ok: false, text: 'H 國少買了，F 國的價格沒有理由上漲。兩國一起漲是圈題的選項 A。它掛了 Law of One Price 的名字，但關稅正好讓兩國的價格不一樣。' };
      }
      if (s.f === 'lowers') {
        return { ok: true, text: '這是老師練習題 Ch9 第 6 題的正解。大國少買，會把 F 國的價格壓低；H 國的價格上漲，但漲的幅度不到關稅。' };
      }
      if (s.f === 'does not affect') {
        return { ok: false, text: '大國買的量佔世界很大一部分，它一少買，F 國的價格就會下跌，不會不受影響。F 國價格不受影響是 small country 的答案。' };
      }
      return { ok: false, text: '就算是大國，課關稅也只會讓 F 國的價格下跌。H 國少買，F 國的貨變得比較難賣，價格不會上漲。' };
    }
  });

  /* ───── 題目 ───── */
  var LAW = '讓兩國的商品價格都上漲（「單一價格法則」）。';

  var QUIZ = {
    stop: '11',
    code: 'CH09 Q07',
    questions: [
      {
        id: 'ch9-ex07', kind: 'circled', source: '老師圈題 Ch9 第 7 題',
        en: 'If a good is imported into (small) country H from country F, then the imposition of a tariff in country H',
        zh: '如果某商品從 F 國進口到（小國）H 國，那麼 H 國課徵關稅會',
        back: { href: '#a4', label: 'A4 小國：外國的價格不動' },
        options: [
          { en: 'raises the price of the good in both countries (the "Law of One Price").', zh: LAW, why: '課了關稅，兩國的價格會相差一個 t，不會一起漲。Law of One Price 說的是沒有貿易障礙時兩地同價，關稅正好是障礙。' },
          { en: 'raises the price of the good in H and lowers it in F.', zh: '讓 H 國的商品價格上漲，F 國的下跌。', why: '這是 large country 的答案，也就是練習題第 6 題。小國影響不了世界價格，F 國的價格不會下跌。' },
          { en: 'lowers the price of the good in both countries.', zh: '讓兩國的商品價格都下跌。', why: 'H 國課稅以後，自己的價格是上漲，不是下跌。' },
          { en: 'lowers the price of the good in H and could raise it in F.', zh: '讓 H 國的商品價格下跌，並可能讓 F 國的上漲。', why: '兩邊的方向都反了。H 國上漲；F 國不是不變就是下跌。' },
          { en: 'raises the price in country H and does not affect its price in country F.', zh: '讓 H 國的價格上漲，而不影響 F 國的價格。', why: '小國的需求只佔世界的一小部分，F 國的價格停在 P<sub>W</sub>，H 國的價格漲足整個關稅：P<sub>T</sub> = P<sub>W</sub> + t。', correct: true }
        ],
        explain: '先圈出括號裡的 <span lang="en">small</span>。小國影響不了世界價格，所以 F 國的價格不變，關稅全部由 H 國自己的價格漲出來。2025 期末考第 9 題是同一題，選項順序不同，正解排在 B。'
      },
      {
        id: 'ch9-ex06', kind: 'ex', source: '老師練習題 Ch9 第 6 題', twist: '換主角',
        en: 'If a good is imported into (large) country H from country F, then the imposition of a tariff in country H',
        zh: '如果某商品從 F 國進口到（大國）H 國，那麼 H 國課徵關稅會',
        back: { href: '#b2', label: 'B2 大國的版本' },
        options: [
          { en: 'raises the price of the good in both countries (the "Law of One Price").', zh: LAW, why: 'F 國的價格是下跌，不是上漲。而且課了關稅以後，兩國的價格不再相同。' },
          { en: 'raises the price in country H and cannot affect its price in country F.', zh: '讓 H 國的價格上漲，而且無法影響 F 國的價格。', why: '這是 small country 的情況。大國的進口量大到會影響外國的價格。' },
          { en: 'raises the price of the good in H and lowers it in F.', zh: '讓 H 國的商品價格上漲，F 國的下跌。', why: '大國少買，F 國的貨賣不掉，價格被壓低。H 國上漲、F 國下跌，兩邊相差一個 t。', correct: true },
          { en: 'lowers the price of the good in H and could raise it in F.', zh: '讓 H 國的商品價格下跌，並可能讓 F 國的上漲。', why: '兩邊的方向都反了。' },
          { en: 'lowers the price of the good in both countries.', zh: '讓兩國的商品價格都下跌。', why: 'F 國下跌沒有錯，但 H 國的價格是上漲。' }
        ],
        explain: '和圈題只差括號裡的一個字。換成 <span lang="en">large</span> 以後，兩國的價差還是 t，但 F 國的價格會被壓低，所以 H 國漲的幅度不到 t。'
      },
      {
        id: 'ch9-ex04', kind: 'ex', source: '老師練習題 Ch9 第 4 題', twist: '問國內的後果',
        en: 'What is a true statement concerning the imposition in the U.S. of a tariff on cheese?',
        zh: '關於美國對起司課徵關稅，下列哪一個敘述是對的？',
        back: { href: '#b1', label: 'B1 價格上漲以後' },
        options: [
          { en: 'It lowers the price of cheese domestically.', zh: '它會降低美國國內的起司價格。', why: '方向反了。關稅讓課稅國國內的價格上漲。' },
          { en: 'It raises the price of cheese internationally.', zh: '它會提高國際上的起司價格。', why: '美國少買，國際價格只會不變（美國是小國）或下跌（美國是大國），不會上漲。' },
          { en: 'It raises revenue for the government.', zh: '它會增加政府的收入。', why: '每一單位進口的起司都要繳關稅，政府有關稅收入。', correct: true },
          { en: 'It will always result in retaliation from abroad.', zh: '它一定會引來國外的報復。', why: '外國可能報復，但不是一定。投影片的用字是 apt to retaliate，這個選項錯在 always。' },
          { en: 'It leads to higher domestic demand for cheese.', zh: '它會使國內對起司的需求增加。', why: '價格上漲，國內的需求量是減少。增加的是國內的生產。' }
        ],
        explain: '課稅國自己：價格上升，生產增加，消費減少，進口減少，政府有關稅收入。對外：國際價格不變或下跌。'
      },
      {
        id: 'f25-mc04', kind: 'exam', source: '2025 期末考第 4 題', twist: '問關稅的種類',
        en: 'A tax of 15 cents per unit of imported cellphone is an example of a(n)',
        zh: '對每一單位進口手機課 15 美分的稅，是下列哪一種的例子？',
        back: { href: '#b3', label: 'B3 關稅的兩種算法' },
        options: [
          { en: 'ad valorem tariff.', zh: '從價關稅。', why: '從價關稅是照價值收一個比例。題目給的是每單位固定的金額。' },
          { en: 'specific tariff.', zh: '從量關稅。', why: '每單位（per unit）收固定金額 15 美分，就是從量關稅。', correct: true },
          { en: 'nominal tariff.', zh: '名目關稅。', why: 'nominal tariff 指的是稅則上寫的關稅稅率，通常拿來和第 13 關的有效保護率對照，不是在分固定金額還是百分比。' },
          { en: 'effective protection tariff.', zh: '有效保護關稅。', why: '有效保護（effective protection）是第 13 關的內容，衡量關稅讓國內的附加價值增加幾成，不是一種課稅的方式。' },
          { en: 'a disadvantageous tariff.', zh: '不利的關稅。', why: '湊數的說法，不是課本裡的名詞。' }
        ],
        explain: '看到 <span lang="en">per unit</span> 加上固定的金額，就是 <span lang="en">specific tariff</span>。題目如果給的是價值的百分比，才是 <span lang="en">ad valorem tariff</span>。'
      },
      {
        id: 'ch9-ex02', kind: 'ex', source: '老師練習題 Ch9 第 2 題', twist: '問定義',
        en: 'Ad valorem tariffs are',
        zh: '從價關稅是',
        back: { href: '#b3', label: 'B3 關稅的兩種算法' },
        options: [
          { en: 'import taxes stated in ads in industry publications.', zh: '登在產業刊物廣告裡的進口稅。', why: 'ad valorem 是拉丁文，意思是「按照價值」，和廣告（ads）沒有關係。' },
          { en: 'import taxes calculated as a fixed charge for each unit of imported goods.', zh: '對每一單位進口品收固定金額的進口稅。', why: '這是 specific tariff 的定義，也是練習題第 1 題的答案。' },
          { en: 'import taxes calculated as a fraction of the value of the imported goods.', zh: '照進口品價值的一個比例計算的進口稅。', why: '關鍵字是 a fraction of the value，照價值收一個比例。', correct: true },
          { en: 'the same as import quotas.', zh: '和進口配額一樣的東西。', why: '配額限制的是進口的數量，不是稅。' },
          { en: 'import taxes calculated solely on the origin country', zh: '只依照原產國來計算的進口稅。', why: '從價關稅看的是貨物的價值，不是從哪一國來。' }
        ],
        explain: '兩個定義只差在計算的基礎：<span lang="en">specific</span> 看數量（每單位固定金額），<span lang="en">ad valorem</span> 看價值（一個比例）。'
      },
      {
        id: 'ch9-ex03', kind: 'ex', source: '老師練習題 Ch9 第 3 題', twist: '再進一步',
        en: 'A specific tariff provides home producers more protection when',
        zh: '從量關稅在什麼時候給本國生產者比較多的保護？',
        back: { href: '#b3', label: 'B3 關稅的兩種算法' },
        options: [
          { en: 'it is applied to a commodity with many grade variations.', zh: '課在等級差異很多的商品上的時候。', why: '等級多，代表價格有高有低。從量關稅對低價的等級重、對高價的等級輕，光是等級多，不會讓保護變多。' },
          { en: 'the home market buys cheaper products rather than expensive products.', zh: '本國市場買的是比較便宜的產品，而不是昂貴產品的時候。', why: '同樣的固定金額，壓在便宜貨上佔價格的比例比較高，進口品被墊高得比較多，保護也就比較重。', correct: true },
          { en: 'the home demand for a good is elastic with respect to price changes.', zh: '本國對這項商品的需求對價格變動有彈性的時候。', why: '需求有沒有彈性，影響的是漲價以後少買多少，不會改變固定金額佔價格的比例。' },
          { en: 'it is levied on manufactured goods rather than primary products.', zh: '課在製成品而不是初級產品上的時候。', why: '保護的輕重看的是固定金額佔價格幾成，和產品是製成品還是初級產品沒有直接關係。' },
          { en: 'the home supply outnumbers the foreign imports.', zh: '本國的供給量多於外國進口量的時候。', why: '國內產量和進口量誰多，不會改變每單位關稅佔價格的比例。' }
        ],
        explain: '每個收 3 元的從量關稅，6 元的貨等於被課 50%，48 元的貨只被課 6.25%。商品越便宜，同一筆固定金額的保護越重。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
