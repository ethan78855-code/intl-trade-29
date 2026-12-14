/* 第 9 關：貿易成本與出口決策（Ch8 圈題第 10 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var num = GM.num;
  var CSTAR = 10; /* 為了說明而設的例子：每家廠商面對的需求 P = 10 − Q，所以 c* = 10 */

  /* 面對需求 P = A − Q/k、邊際成本 m 的廠商：MR = MC 的結果 */
  function best(A, k, m) {
    if (m >= A) return { q: 0, p: A, profit: 0, markup: 0 };
    var q = k * (A - m) / 2, p = (A + m) / 2;
    return { q: q, p: p, profit: (p - m) * q, markup: p - m };
  }

  /* ───── 圖 1：成本低的廠商（Figure 8-6a） ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var c = 2, C2 = 6;
    var r1 = null;
    var p = GM.plot('#f1-chart', {
      x: [0, 10.5], y: [0, 11],
      xLabel: '數量 Q', yLabel: '成本與價格 P（元）',
      xTicks: [2, 4, 6, 8, 10], xTicksCompact: [2, 4, 6, 8, 10], yTicks: [2, 4, 6, 8, 10],
      aria: '一家廠商的需求線、邊際收益線和邊際成本線，綠色長方形是營業利潤',
      onDrag: function (x, y) {
        var v = Math.max(1, Math.min(9, Math.round(y * 2) / 2));
        if (v !== c && r1) r1.set(v);
      },
      draw: function (g) {
        var b = best(CSTAR, 1, c), o = best(CSTAR, 1, C2);
        /* 對照：成本 6 的廠商 */
        g.line(0, C2, 10.5, C2, 'p-soft p-dash');
        g.dot(o.q, o.p, 'l09-ghost');
        /* 這一家 */
        g.area([[0, c], [b.q, c], [b.q, b.p], [0, b.p]], 'p-f-go');
        g.line(0, CSTAR, CSTAR, 0, 'p-main');
        g.line(0, CSTAR, CSTAR / 2, 0, 'p-s');
        g.line(0, c, 10.5, c, 'p-d');
        g.vguide(b.q, b.p); g.hguide(b.p, b.q);
        g.dot(b.q, b.p);
        g.label(9.3, 0.7, 'D', { dx: 8, dy: -4, cls: 'p-lab--big' });
        g.label(4.6, 0.8, 'MR', { dx: 10, dy: 0 });
        g.label(10.4, c, 'MC = ' + num(c), { dy: c > 9.4 ? 20 : -8, anchor: 'end' });
        if (Math.abs(c - C2) > 0.6) g.label(10.4, C2, '對照 MC = 6', { dy: C2 > c ? -8 : 20, anchor: 'end', cls: 'p-lab--mist' });
        if (b.q >= 1.4 && b.p - c >= 1.2) g.label(b.q / 2, (b.p + c) / 2, '利潤 ' + num(b.profit, 2), { anchor: 'middle', dy: 6, cls: 'p-lab--go' });
        g.label(b.q, b.p, 'P = ' + num(b.p, 2) + '，Q = ' + num(b.q, 2), { dx: 14, dy: -14, cls: 'p-lab--box' });
      }
    });
    r1 = GM.range('#f1-c', function (v) {
      c = v;
      var b = best(CSTAR, 1, c);
      $('#f1-co').textContent = num(c);
      $('#f1-p').innerHTML = num(b.p, 2) + '<small>元</small>';
      $('#f1-q').innerHTML = num(b.q, 2) + '<small>個</small>';
      $('#f1-m').innerHTML = num(b.markup, 2) + '<small>元</small>';
      $('#f1-pi').innerHTML = num(b.profit, 2) + '<small>元</small>';
      if (p) p.redraw();
    });
  })();

  /* ───── 圖 2：營業利潤與邊際成本（Figure 8-6b、8-7b） ───── */
  (function fig2() {
    if (!$('#f2-chart')) return;
    var c = 2, after = true;
    var CROSS = (8 * Math.SQRT2 - 10) / (Math.SQRT2 - 1); /* 兩條利潤線的交點，約 3.17 */
    function before(x) { var b = best(10, 1, x); return b.profit; }   /* 整合前：P = 10 − Q */
    function later(x) { var b = best(8, 2, x); return b.profit; }     /* 整合後：P = 8 − Q/2 */
    var p = GM.plot('#f2-chart', {
      x: [0, 11], y: [0, 34],
      xLabel: '邊際成本 c', yLabel: '營業利潤',
      xTicks: [2, 4, 6, { v: 8, t: 'c*′=8' }, { v: 10, t: 'c*=10' }], yTicks: [10, 20, 30],
      aria: '營業利潤隨邊際成本下降的曲線，以及市場整合後變陡的新曲線',
      draw: function (g) {
        if (after) {
          g.area([[0, 0], [CROSS, 0], [CROSS, 34], [0, 34]], 'p-f-go is-dim');
          g.area([[8, 0], [10, 0], [10, 34], [8, 34]], 'p-f-stop2 is-dim');
          g.line(CROSS, 0, CROSS, 34, 'p-soft p-thin p-dash');
          g.line(8, 0, 8, 34, 'p-soft p-thin p-dash');
          g.fn(before, 0, 10, 'p-soft p-dash');
          g.fn(later, 0, 8, 'p-main');
          g.label(CROSS / 2, 32, '贏家', { anchor: 'middle', dy: 4, cls: 'p-lab--go' });
          g.label((CROSS + 8) / 2, 32, '輸家', { anchor: 'middle', dy: 4 });
          g.label(9, 32, '退出', { anchor: 'middle', dy: 4, cls: 'p-lab--stop' });
          var y0 = before(c), y1 = later(c);
          if (Math.abs(y1 - y0) > 1.2) g.arrow(c, y0, c, y1 + (y1 > y0 ? -0.8 : 0.8));
          g.dot(c, y0, 'l09-ghost');
          g.dot(c, y1);
          g.label(c, y1, '整合後 ' + num(y1, 2), { dx: 12, dy: y1 > y0 ? -10 : 18, cls: 'p-lab--box' });
        } else {
          g.fn(before, 0, 10, 'p-main');
          g.dot(c, before(c));
          g.label(c, before(c), '利潤 ' + num(before(c), 2), { dx: 12, dy: -10, cls: 'p-lab--box' });
        }
      }
    });

    function paint() {
      var y0 = before(c), y1 = later(c);
      $('#f2-co').textContent = num(c);
      $('#f2-a').innerHTML = num(y0, 2) + '<small>元</small>';
      $('#f2-b').innerHTML = after ? num(y1, 2) + '<small>元</small>' : '—';
      var who, cls;
      if (!after) { who = '—'; cls = ''; }
      else if (c >= 8) { who = '退出'; cls = 'is-stop'; }
      else if (y1 > y0) { who = '贏家'; cls = 'is-go'; }
      else { who = '輸家'; cls = ''; }
      $('#f2-w').textContent = who;
      var note = $('#f2-note');
      note.className = 'fig__note' + (cls ? ' ' + cls : '');
      if (!after) note.innerHTML = '整合前，邊際成本 ' + num(c) + ' 的廠商營業利潤是 <b>' + num(y0, 2) + '</b>。成本越低，利潤越高；成本到 c* = 10 時利潤是 0。';
      else if (c >= 8) note.innerHTML = '整合後，邊際成本 ' + num(c) + ' 不低於新的門檻 c*′ = 8，賺不到營業利潤，只好<b>退出</b>。';
      else if (y1 > y0) note.innerHTML = '整合後利潤從 ' + num(y0, 2) + ' 變成 <b>' + num(y1, 2) + '</b>。成本夠低的廠商搶到變大的市場，是<b>贏家</b>。';
      else note.innerHTML = '整合後利潤從 ' + num(y0, 2) + ' 掉到 <b>' + num(y1, 2) + '</b>。對手變多、價格被壓低，這家留下來但縮小了。';
      if (p) p.redraw();
    }
    GM.segment($('#f2-seg'), function (b) { after = b.dataset.v === 'after'; paint(); });
    GM.range('#f2-c', function (v) { c = v; paint(); });
  })();

  /* ───── 圖 3：出口市場（Figure 8-8b） ───── */
  (function fig3() {
    if (!$('#f3-chart')) return;
    var t = 5, C1 = 2, C2 = 6;
    var p = GM.plot('#f3-chart', {
      x: [0, 10.5], y: [0, 13],
      xLabel: '在外國賣的數量 Q', yLabel: '成本與價格 P（元）',
      aria: '外國市場的需求線，兩家廠商的邊際成本加上貿易成本後的高度',
      draw: function (g) {
        var e1 = best(CSTAR, 1, C1 + t);
        if (e1.q > 0) {
          g.area([[0, C1 + t], [e1.q, C1 + t], [e1.q, e1.p], [0, e1.p]], 'p-f-go');
        }
        g.line(0, C1, 10.5, C1, 'p-soft p-dash');
        g.line(0, C2, 10.5, C2, 'p-soft p-dash');
        g.line(0, CSTAR, CSTAR, 0, 'p-main');
        g.line(0, C1 + t, 10.5, C1 + t, C1 + t < CSTAR ? 'p-go' : 'p-stop');
        g.line(0, C2 + t, 10.5, C2 + t, C2 + t < CSTAR ? 'p-go' : 'p-stop');
        g.yTick(CSTAR, 'c*');
        g.yTick(C1, 'c_{1}');
        g.yTick(C2, 'c_{2}');
        g.label(10.4, C1 + t, t ? 'c_{1} + t' : 'c_{1}', { anchor: 'end', dy: -8, cls: C1 + t < CSTAR ? 'p-lab--go' : 'p-lab--stop' });
        g.label(10.4, C2 + t, t ? 'c_{2} + t' : 'c_{2}', { anchor: 'end', dy: -8, cls: C2 + t < CSTAR ? 'p-lab--go' : 'p-lab--stop' });
        g.label(9.3, 0.7, 'D', { dx: 8, dy: -4, cls: 'p-lab--big' });
        if (e1.q > 0) {
          g.dot(e1.q, e1.p);
        }
      }
    });
    GM.range('#f3-t', function (v) {
      t = v;
      var d1 = best(CSTAR, 1, C1), d2 = best(CSTAR, 1, C2);
      var x1 = best(CSTAR, 1, C1 + t), x2 = best(CSTAR, 1, C2 + t);
      $('#f3-to').textContent = num(t);
      $('#f3-d1').innerHTML = num(d1.profit, 2) + '<small>元</small>';
      $('#f3-d2').innerHTML = num(d2.profit, 2) + '<small>元</small>';
      $('#f3-x1').innerHTML = x1.q > 0 ? num(x1.profit, 2) + '<small>元</small>' : '不出口';
      $('#f3-x2').innerHTML = x2.q > 0 ? num(x2.profit, 2) + '<small>元</small>' : '不出口';
      var note = $('#f3-note');
      var n1 = C1 + t < CSTAR, n2 = C2 + t < CSTAR;
      note.className = 'fig__note' + (n1 && !n2 ? ' is-go' : '');
      if (n1 && n2) note.innerHTML = '貿易成本 ' + num(t) + ' 還不夠高：c₂ + t = ' + num(C2 + t) + '，仍低於 c* = 10，兩家都出口。';
      else if (n1) note.innerHTML = 'c₁ + t = ' + num(C1 + t) + ' 低於 c* = 10，廠商 1 出口；c₂ + t = ' + num(C2 + t) + ' 不低於 c*，廠商 2 在國內賺錢，<b>卻不出口</b>。';
      else note.innerHTML = '貿易成本高到兩家的 c + t 都不低於 c* = 10，沒有人出口，兩家都只在國內賣。';
      if (p) p.redraw();
    });
  })();

  /* ───── 圖 4：一排成本不同的廠商 ───── */
  (function fig4() {
    if (!$('#f4-chart')) return;
    var FIRMS = [['甲', 1.5], ['乙', 3], ['丙', 4.5], ['丁', 6], ['戊', 7.5], ['己', 9], ['庚', 11]];
    var t = 5;
    var p = GM.plot('#f4-chart', {
      x: [0, 12], y: [0, 3], h: 230, hCompact: 230,
      xLabel: '邊際成本 c', xTicks: [0, 2, 4, 6, 8, 10, 12], xTicksCompact: [0, 4, 8, 12], grid: false,
      aria: '七家邊際成本不同的廠商排在一條線上，分成出口、只在國內賣、退出三區',
      draw: function (g) {
        var cut = Math.max(0, CSTAR - t);
        if (cut > 0) g.area([[0, 0], [cut, 0], [cut, 3], [0, 3]], 'p-f-go is-dim');
        if (cut < CSTAR) g.area([[cut, 0], [CSTAR, 0], [CSTAR, 3], [cut, 3]], 'p-f-box is-dim');
        g.area([[CSTAR, 0], [12, 0], [12, 3], [CSTAR, 3]], 'p-f-stop2 is-dim');
        if (cut > 0) g.line(cut, 0, cut, 3, 'p-go p-thin');
        g.line(CSTAR, 0, CSTAR, 3, 'p-stop p-thin');
        if (cut >= 1.6) g.label(cut / 2, 2.55, '出口', { anchor: 'middle', cls: 'p-lab--go' });
        if (CSTAR - cut >= 1.8) g.label((cut + CSTAR) / 2, 2.55, '只在國內賣', { anchor: 'middle' });
        g.label(11, 2.55, '退出', { anchor: 'middle', cls: 'p-lab--stop' });
        FIRMS.forEach(function (f) {
          var cls = f[1] >= CSTAR ? 'p-dot--stop' : (f[1] < cut ? 'p-dot--go' : '');
          g.dot(f[1], 1.1, cls);
          g.label(f[1], 1.1, f[0], { anchor: 'middle', dy: -16 });
        });
      }
    });
    GM.range('#f4-t', function (v) {
      t = v;
      var cut = CSTAR - t, ex = 0, dom = 0, out = 0;
      FIRMS.forEach(function (f) { if (f[1] >= CSTAR) out += 1; else if (f[1] < cut) ex += 1; else dom += 1; });
      $('#f4-to').textContent = num(t);
      $('#f4-cut').innerHTML = num(Math.max(0, cut)) + '<small>以下</small>';
      $('#f4-ex').innerHTML = ex + '<small>家</small>';
      $('#f4-dom').innerHTML = dom + '<small>家</small>';
      $('#f4-out').innerHTML = out + '<small>家</small>';
      var note = $('#f4-note');
      if (dom === 0) note.innerHTML = '貿易成本是 ' + num(t) + '：國內賺得到錢的 6 家，<b>全部</b>都出口。';
      else if (ex === 0) note.innerHTML = '貿易成本是 ' + num(t) + '：國內賺得到錢的 6 家，<b>沒有一家</b>出口。';
      else note.innerHTML = '國內賺得到錢的 6 家裡，只有成本最低的 <b>' + ex + ' 家</b>出口，另外 ' + dom + ' 家在國內賺錢，卻選擇不出口。';
      if (p) p.redraw();
    });
  })();

  /* ───── 圖 5：國內價、出口價與傾銷 ───── */
  (function fig5() {
    if (!$('#f5-bars')) return;
    var C = 2;
    var b = GM.bars('#f5-bars', { unit: '元', digits: 2 });
    GM.range('#f5-t', function (t) {
      var d = best(CSTAR, 1, C), x = best(CSTAR, 1, C + t);
      var net = x.p - t;
      b.set([
        { label: '國內售價', note: '賣給本國消費者', value: d.p, cls: 'is-hull' },
        { label: '外國消費者付的價格', note: '出口價，含貿易成本', value: x.p, cls: 'is-mist' },
        { label: '廠商實收的出口價', note: '扣掉貿易成本 t', value: net, cls: net < d.p - 1e-9 ? 'is-stop' : 'is-hull' },
        { label: '國內的加成', note: 'P − c', value: d.markup, cls: 'is-buoy' },
        { label: '出口的加成', note: 'P − (c + t)', value: x.markup, cls: 'is-buoy' }
      ], 10);
      $('#f5-to').textContent = num(t);
      var note = $('#f5-note');
      if (t === 0) {
        note.className = 'fig__note';
        note.innerHTML = '沒有貿易成本時，兩個市場一模一樣，國內和國外都賣 ' + num(d.p, 2) + ' 元，加成都是 ' + num(d.markup, 2) + ' 元，沒有傾銷。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '出口的加成從 ' + num(d.markup, 2) + ' 降到 <b>' + num(x.markup, 2) + '</b> 元。扣掉貿易成本後，每個出口品實收 <b>' + num(net, 2) + '</b> 元，比國內的 ' + num(d.p, 2) + ' 元低，這就會被認定為傾銷。';
      }
    });
  })();

  /* ───── 圖 6：題目變形器 ───── */
  GM.morph('#fig6', {
    verdict: function (s) {
      var pos = s.tc === 'positive', some = s.who === 'some', refrain = s.act === 'refrain from exporting';
      if (pos) {
        if (some && refrain) return { ok: true, text: '這就是圈題的正解 E。成本介於 c* − t 和 c* 之間的廠商，在國內賺得到錢，出口卻賺不到，所以不出口。' };
        if (some && !refrain) return { ok: true, text: '也對，這是同一件事的另一半：成本最低、低於 c* − t 的那一些廠商會出口。國內賺錢的廠商分成「出口」和「不出口」兩群。' };
        if (!some && refrain) return { ok: false, text: '錯在 all。成本夠低的廠商，加上貿易成本後還是低於 c*，照樣出口。美國 2002 年還有 18% 的製造業廠商出口，不是 0。' };
        return { ok: false, text: '錯在 all，這就是圈題的選項 C。成本靠近 c* 的廠商，國內勉強賺錢，加上 t 之後出口一定賠，不會出口。' };
      }
      if (!some && !refrain) return { ok: true, text: '在投影片這個模型裡（兩國市場一樣，只有每單位的貿易成本）是對的。沒有貿易成本，外國市場和國內一模一樣，國內賺得到錢的廠商到外國也賺得到，所以都會出口。' };
      if (some && !refrain) return { ok: false, text: '不夠準確。沒有貿易成本時是「全部」都出口；說 some，會讓人以為有人不出口。貿易成本才是讓一部分廠商停在國內的原因。' };
      return { ok: false, text: '沒有貿易成本，外國市場和國內一模一樣，在國內賺得到錢的廠商沒有理由不去外國賣。廠商不出口的原因正是貿易成本。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '09',
    code: 'CH08 Q10',
    questions: [
      {
        id: 'ch8-ex10', kind: 'circled', source: '老師圈題 Ch8 第 10 題',
        en: 'In the model of monopolistic competition, trade costs between countries cause',
        zh: '在壟斷性競爭模型中，國與國之間的貿易成本會造成',
        back: { href: '#a4', label: 'A4 誰出口、誰只在國內賣' },
        options: [
          { en: 'prices of goods sold domestically to exceed the prices of exported goods.', zh: '國內銷售的商品價格高於出口商品的價格。', why: '外國消費者付的出口價格其實比國內<b>高</b>：圖 5 的例子裡，國內 6 元、外國 7 元。只有把貿易成本扣掉、看廠商實收的錢（5 元），才比國內低，那是 B1 講的傾銷，題目沒有這樣定義「出口價格」。投影片明列的預測是只有一部分廠商出口，完全對得上的是 E。' },
          { en: 'marginal costs of goods sold domestically to exceed the marginal costs of exported goods.', zh: '國內銷售商品的邊際成本高於出口商品的邊際成本。', why: '方向反了。出口要多付貿易成本，出口的邊際成本是 c + t，比國內的 c 高。' },
          { en: 'all firms that can earn a profit on domestic sales to export their goods at higher prices.', zh: '所有在國內銷售能獲利的廠商，都以較高的價格出口。', why: '錯在 <span lang="en">all</span>。成本介於 c* − t 和 c* 之間的廠商，國內賺得到錢，加上貿易成本後出口會賠，所以不出口。' },
          { en: 'countries to negotiate the elimination of trade costs by mutual subsidization of trade.', zh: '各國協商，用互相補貼貿易的方式消除貿易成本。', why: '模型講的是廠商怎麼決定要不要出口，沒有預測各國會互相補貼來消除貿易成本，投影片也沒有這種說法。' },
          { en: 'some firms that can earn a profit on domestic sales to refrain from exporting their goods.', zh: '有些在國內銷售能獲利的廠商不出口。', why: '出口的邊際成本變成 c + t。只有 c + t 還低於 c* 的低成本廠商出口；其他在國內賺錢的廠商選擇不出口。這就是投影片說的 <span lang="en">only a subset of firms export</span>。', correct: true }
        ],
        explain: '看到 <span lang="en">trade costs</span>，就想到「只有一部分廠商出口」。<span lang="en">all</span>（C）先刪；B 把成本的方向說反；D 是模型沒講的事；A 要小心，外國消費者付的價格其實比較高。剩下 E。'
      },
      {
        id: 'ch8-ex09', kind: 'ex', source: '老師練習題 Ch8 第 9 題', twist: '成本差異',
        en: 'In the model of monopolistic competition, compared to a firm with a higher marginal cost, a firm with a lower marginal cost will set a ________ price, produce ________ output, and earn ________ profits.',
        zh: '在壟斷性競爭模型中，和邊際成本較高的廠商相比，邊際成本較低的廠商會訂 ________ 的價格、生產 ________ 的產量、賺 ________ 的利潤。',
        back: { href: '#a1', label: 'A1 成本低的廠商' },
        options: [
          { en: 'higher; more; more', zh: '較高；較多；較多', why: '產量和利潤對了，價格錯了。成本低的廠商 MR = MC 的點在比較右邊，賣得多，價格就要比較低。' },
          { en: 'lower; less; less', zh: '較低；較少；較少', why: '價格對了，但價格低是因為它賣得多，產量和利潤都比較多。' },
          { en: 'higher; less; less', zh: '較高；較少；較少', why: '這是「成本高的廠商」的樣子，三格整個說反了。' },
          { en: 'lower; more; more', zh: '較低；較多；較多', why: '圖 1：成本 2 的廠商 P = 6、Q = 4、利潤 16；成本 6 的廠商 P = 8、Q = 2、利潤 4。價格低、賣得多、賺得多。', correct: true },
          { en: 'higher; less; more', zh: '較高；較少；較多', why: '價格和產量的方向都反了，只有利潤對。' }
        ],
        explain: '成本低的廠商三件事都「好」：價格低、產量多、利潤多（<span lang="en">lower; more; more</span>）。這是整關的出發點：廠商不一樣，表現就不一樣。'
      },
      {
        id: 'ch8-ex08', kind: 'ex', source: '老師練習題 Ch8 第 8 題', twist: '市場整合',
        en: 'In the model of monopolistic competition, if firms have ________ average cost curves, then opening trade will cause ________ firms to ________ the industry.',
        zh: '在壟斷性競爭模型中，如果廠商的平均成本曲線 ________，開放貿易會讓 ________ 的廠商 ________ 這個產業。',
        back: { href: '#a2', label: 'A2 市場整合的贏家和輸家' },
        options: [
          { en: 'different; more efficient; enter', zh: '不同；較有效率；進入', why: '有效率的廠商本來就在產業裡，開放貿易後是<b>擴張</b>，不是進入。開放貿易逼走的是效率差的。' },
          { en: 'symmetric; less efficient; exit', zh: '對稱；較沒效率；退出', why: '對稱代表每家成本都一樣，就沒有「比較沒效率」的廠商。前兩格互相矛盾。' },
          { en: 'different; less efficient; exit', zh: '不同；較沒效率；退出', why: '廠商成本不同，開放貿易讓競爭變激烈，成本高於新門檻 c*′ 的廠商賺不到錢，被迫退出。', correct: true },
          { en: 'symmetric; more efficient; enter', zh: '對稱；較有效率；進入', why: '對稱的廠商沒有效率高低之分，「較有效率」說不通。' },
          { en: 'symmetric; less efficient; enter', zh: '對稱；較沒效率；進入', why: '兩個地方錯：對稱就沒有效率高低，而且效率差的廠商只會退出，不會進入。' }
        ],
        explain: '要談「誰被淘汰」，前提一定是廠商不一樣（<span lang="en">different</span>）。第 7 關的對稱模型裡大家都一樣，沒有贏家和輸家。所以先刪掉 <span lang="en">symmetric</span> 的三個，再選效率差的退出。'
      },
      {
        id: 'ch8-ex11', kind: 'ex', source: '老師練習題 Ch8 第 11 題', twist: '換成傾銷',
        en: 'If an industry is imperfectly competitive, and markets are segmented then',
        zh: '如果一個產業是不完全競爭，而且市場是區隔的，那麼',
        back: { href: '#b1', label: 'B1 傾銷' },
        options: [
          { en: 'a firm may find that international trade is unprofitable.', zh: '廠商可能發現國際貿易無利可圖。', why: '這兩個條件講的是「能不能在不同市場訂不同的價格」，不是貿易賺不賺錢。' },
          { en: 'a firm may find that it should promote scale economies.', zh: '廠商可能發現應該推動規模經濟。', why: '規模經濟是成本的特性，不是從「市場區隔」推出來的結論。' },
          { en: 'a firm may find that it has lost its comparative advantage.', zh: '廠商可能發現失去了比較利益。', why: '比較利益是期中前的觀念，和不完全競爭、市場區隔這兩個條件無關。' },
          { en: 'a firm may find that it should become more specialized.', zh: '廠商可能發現應該更專業化。', why: '題目的兩個條件推不出專業化。' },
          { en: 'a firm may find that it is profitable to engage in dumping.', zh: '廠商可能發現傾銷是有利可圖的。', why: '傾銷是一種差別取價，要兩個條件：不完全競爭（廠商能自己定價）和市場區隔（便宜的貨不容易買回來轉賣）。題目兩個都給了。', correct: true }
        ],
        explain: '<span lang="en">imperfectly competitive</span> 加上 <span lang="en">segmented</span>，正好是投影片列的傾銷兩個條件。看到這兩個詞同時出現，就選 <span lang="en">dumping</span>。'
      },
      {
        id: 'l09-own1', kind: 'own', source: '自編變化題', twist: '定義填空',
        en: 'Dumping is the practice of charging a ________ price for exported goods than for goods sold domestically, and it can occur only if markets are ________.',
        zh: '傾銷是指出口品的價格訂得比國內銷售的 ________，而且只有在市場 ________ 時才可能發生。',
        back: { href: '#b1', label: 'B1 傾銷' },
        options: [
          { en: 'higher; integrated', zh: '較高；整合的', why: '兩格都反了。傾銷是出口賣得比較便宜；市場如果整合在一起，便宜的貨會被買回來轉賣，差價撐不住。' },
          { en: 'lower; segmented', zh: '較低；區隔的', why: '這就是投影片的定義和條件：出口價低於國內價，而且市場區隔，貨不容易在一個市場買、到另一個市場轉賣。', correct: true },
          { en: 'lower; integrated', zh: '較低；整合的', why: '第一格對。但市場整合時，有人會在便宜的市場買進、拿到貴的市場賣，兩邊價格會被拉平，傾銷做不下去。' },
          { en: 'higher; segmented', zh: '較高；區隔的', why: '第二格對，第一格反了。出口賣得比國內貴不叫傾銷。' }
        ],
        explain: '名詞解釋寫 <span lang="en">Dumping</span> 的時候，定義（<span lang="en">lower price for exports</span>）和兩個條件（<span lang="en">imperfect competition</span>、<span lang="en">segmented markets</span>）都寫上去。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
