/* 國貿通關 — 2025 期末考頁
   前面是各張圖的程式，中間是 20 題選擇題（QUIZ），最後啟用各張圖並呼叫 GM.gate(QUIZ)。
   圖 1 三大題的配分｜圖 2 20 題的章別｜圖 3 最適關稅｜圖 4 環境顧志耐曲線
   圖 5 畫圖第 1 題（小國的出口補貼）｜圖 6 畫圖第 2 題（大國的關稅）｜圖 7 練習題和考卷對照 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$, num = GM.num, esc = GM.esc;

  function signed(v, d) { return (v > 0 ? '+' : '') + num(v, d == null ? 2 : d); }

  /* ───────── 圖 1：三大題的配分 ───────── */
  function fig1() {
    var host = $('#f1-bars');
    if (!host) return;
    var bars = GM.bars(host, {});
    var note = $('#f1-note');
    var NAMES = [['選擇題', 'Multiple-Choice'], ['名詞解釋', 'Key Terms'], ['畫圖題', 'Graphing']];
    var VIEWS = {
      pts: {
        max: 60, rows: [[60, '分'], [20, '分'], [20, '分']],
        note: '考卷上寫的配分：選擇題 <b>60%</b>，名詞解釋 <b>20%</b>，畫圖題 <b>20%</b>。光是選擇題就超過一半。'
      },
      n: {
        max: 20, rows: [[20, '題'], [5, '個'], [2, '題']],
        note: '題數差很多：選擇題 <b>20 題</b>，名詞解釋 <b>5 個</b>，畫圖題只有 <b>2 題</b>。'
      },
      each: {
        max: 10, rows: [[3, '分'], [4, '分'], [10, '分']],
        note: '畫圖題考卷上直接寫每題 <b>10%</b>。選擇題和名詞解釋只寫了整個大題的分數；如果每題一樣重，選擇題一題 3 分，名詞解釋一個 4 分。一題畫圖題抵三題多的選擇題。'
      }
    };
    function paint(v) {
      var d = VIEWS[v];
      bars.set(d.rows.map(function (r, i) {
        return { label: NAMES[i][0], note: NAMES[i][1], value: r[0], text: r[0] + '<small>' + r[1] + '</small>' };
      }), d.max);
      note.innerHTML = d.note;
    }
    GM.segment($('#f1-view'), function (b) { paint(b.dataset.v); });
    paint('pts');
  }

  /* ───────── 圖 2：20 題各出自哪一章（資料直接讀 QUIZ） ───────── */
  function fig2() {
    var host = $('#f2-chs');
    if (!host) return;
    var note = $('#f2-note');
    var chapters = window.GM_CHAPTERS || [];
    host.innerHTML = chapters.map(function (c) {
      var chips = '';
      QUIZ.questions.forEach(function (q, i) {
        if (q.ch !== c.ch) return;
        chips += '<span class="x25-q" data-src="' + (q.ex ? 'ex' : 'new') + '">' + (i + 1) + '</span>';
      });
      return '<div class="x25-ch" data-ch="' + c.ch + '">' +
        '<p class="x25-ch__name"><b>Ch' + c.ch + '</b><span>' + esc(c.zh) + '</span></p>' +
        '<p class="x25-ch__n"><b></b><small>題</small></p>' +
        '<div class="x25-ch__qs">' + chips + '</div>' +
      '</div>';
    }).join('');
    var NOTES = {
      all: '20 題分散在六章：Ch8 和 Ch10 各 <b>5 題</b>，Ch7 和 Ch9 各 <b>3 題</b>，Ch11 和 Ch12 各 <b>2 題</b>。方塊裡的數字是考卷上的題號。',
      ex: '有 <b>7 題</b>是老師練習題的原題：第 5、6、8、9、11、13、15 題。Ch8 佔了 3 題，Ch11 和 Ch12 一題都沒有。',
      'new': '另外 <b>13 題</b>不是練習題的原題，六章都有。第 1 題是把一題練習題倒過來問，其他 12 題都對得到投影片上的句子或清單。'
    };
    function paint(v) {
      $$('.x25-ch', host).forEach(function (row) {
        var n = 0;
        $$('.x25-q', row).forEach(function (chip) {
          var on = v === 'all' || chip.dataset.src === v;
          chip.classList.toggle('is-off', !on);
          if (on) n += 1;
        });
        $('.x25-ch__n b', row).textContent = n;
      });
      note.innerHTML = NOTES[v];
    }
    GM.segment($('#f2-src'), function (b) { paint(b.dataset.v); });
    paint('all');
  }

  /* ───────── 圖 3 和圖 6 共用的大國例子 ─────────
     需求 P = 12 − Q，供給 P = 2 + Q，自由貿易的世界價格 4；國內價格吸收一半的關稅。
     福利的變化一律用 GM.market 算，圖 3 的曲線和圖 6 的面積才會是同一組數字。 */
  var BIG = { demand: { a: 12, b: 1 }, supply: { c: 2, d: 1 }, pw: 4 };
  var bigCalc = null;
  function big(t) {
    if (!bigCalc) {
      bigCalc = GM.market(document.createElement('div'), {
        demand: BIG.demand, supply: BIG.supply, pw: BIG.pw, t: 0, policy: 'tariff', large: true, x: [0, 10.5], y: [0, 9]
      });
    }
    bigCalc.state.t = t;
    return bigCalc.calc();
  }

  /* ───────── 圖 3：最適關稅 ───────── */
  function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var t = 1, rng = null;
    var note = $('#f3-note');
    var p = GM.plot(host, {
      x: [0, 7], y: [-10.5, 4.5],
      xLabel: '每單位關稅', yLabel: '福利的變化',
      xTicks: [0, 1, 2, 3, 4, 5, 6, 7], xTicksCompact: [0, 2, 4, 6],
      yTicks: [-9, -6, -3, 0, 3],
      aria: '國家福利隨關稅高低的變化：先上升，在最適關稅達到最高，之後下降，到禁止性關稅之後不再改變',
      onDrag: function (x) {
        var v = Math.max(0, Math.min(7, Math.round(x)));
        if (v !== t && rng) rng.set(v);
      },
      draw: function (c) {
        c.line(0, 0, 7, 0, 'p-soft p-thin');
        c.vguide(2, big(2).dW);
        c.vguide(6, big(6).dW);
        c.fn(function (x) { return big(x).dW; }, 0, 7, 'p-main', 140);
        c.label(7, 0, '自由貿易的水準', { dy: -9, anchor: 'end', cls: 'p-lab--mist' });
        c.label(2, big(2).dW, '最適關稅', { dy: -13, anchor: 'middle', cls: 'p-lab--box' });
        c.label(6, big(6).dW, '禁止性關稅', { dx: -8, dy: 17, anchor: 'end', cls: 'p-lab--box' });
        c.dot(t, big(t).dW, 'p-dot--fill');
      }
    });
    rng = GM.range('#f3-t', function (v) {
      t = v;
      var r = big(v);
      if (p) p.redraw();
      $('#f3-to').textContent = num(v, 1);
      $('#f3-e').textContent = signed(r.areas.e, 2);
      $('#f3-bd').textContent = num(-(r.areas.b + r.areas.d), 2);
      $('#f3-w').textContent = signed(r.dW, 2);
      var cls = '', txt;
      if (v === 0) {
        txt = '<b>沒有關稅，就是自由貿易。</b>把它當成起點，福利的變化是 0。';
      } else if (r.prohibitive) {
        cls = ' is-stop';
        txt = '<b>禁止性關稅。</b>關稅高到完全沒有進口，貿易條件利得變成 0，福利停在沒有貿易的水準。再往上加，結果都一樣。';
      } else if (v < 2) {
        cls = ' is-go';
        txt = '<b>關稅還不高。</b>貿易條件利得比效率損失大，福利比自由貿易高，而且還在增加。';
      } else if (v === 2) {
        cls = ' is-go';
        txt = '<b>這裡就是最適關稅。</b>福利的增加達到最大。再加上去，效率損失增加得比貿易條件利得快。';
      } else if (r.dW > 1e-9) {
        cls = ' is-go';
        txt = '<b>已經過了最高點。</b>福利還比自由貿易高，但每加一點關稅，福利就少一點。';
      } else if (r.dW > -1e-9) {
        txt = '<b>剛好打平。</b>貿易條件利得等於效率損失，福利和自由貿易一樣。';
      } else {
        cls = ' is-stop';
        txt = '<b>關稅太高了。</b>效率損失超過貿易條件利得，福利比自由貿易還低。';
      }
      note.className = 'fig__note' + cls;
      note.innerHTML = txt;
    });
  }

  /* ───────── 圖 4：環境顧志耐曲線 ───────── */
  function fig4() {
    var host = $('#f4-chart');
    if (!host) return;
    var x0 = 2, rng = null;
    var note = $('#f4-note');
    function ekc(x) { return 8.6 - 0.3 * (x - 5) * (x - 5); }
    var POINTS = [['A', 1.6], ['B', 3], ['C', 6.9], ['D', 8.4]];
    var p = GM.plot(host, {
      x: [0, 10], y: [0, 10.5], grid: false,
      xLabel: '每人所得', yLabel: '環境破壞',
      aria: '環境顧志耐曲線：橫軸是每人所得，縱軸是環境破壞，形狀是倒 U 型',
      onDrag: function (x) {
        var v = Math.max(0.6, Math.min(9.4, Math.round(x * 5) / 5));
        if (v !== x0 && rng) rng.set(v);
      },
      draw: function (c) {
        c.vguide(5, ekc(5));
        c.fn(ekc, 0.5, 9.5, 'p-main');
        c.label(5, ekc(5), '轉折點', { dy: -14, anchor: 'middle', cls: 'p-lab--mist' });
        POINTS.forEach(function (pt) {
          var left = pt[1] < 5;
          c.dot(pt[1], ekc(pt[1]), 'p-dot--hull');
          c.label(pt[1], ekc(pt[1]), pt[0], { dx: left ? 12 : -12, dy: 24, anchor: left ? 'start' : 'end', cls: 'p-lab--big' });
        });
        c.dot(x0, ekc(x0), 'p-dot--fill');
      }
    });
    rng = GM.range('#f4-x', function (v) {
      x0 = v;
      if (p) p.redraw();
      var o = $('#f4-xo'), cls = '', txt;
      if (v < 4.5) {
        o.textContent = '偏低';
        cls = ' is-stop';
        txt = '<b>曲線的前半段，往上走。</b>窮國開始變富，生產和消費都增加，環境破壞跟著增加。';
      } else if (v <= 5.5) {
        o.textContent = '中等';
        txt = '<b>轉折點附近。</b>環境破壞在這裡最嚴重，再富下去就開始改善。';
      } else {
        o.textContent = '偏高';
        cls = ' is-go';
        txt = '<b>曲線的後半段，往下走。</b>所得夠高之後，人們願意花錢要求更嚴格的環境保護，環境破壞減少。';
      }
      note.className = 'fig__note' + cls;
      note.innerHTML = txt;
    });
  }

  /* ───────── 圖 5：畫圖第 1 題（小國的出口補貼） ─────────
     需求 P = 10 − Q，供給 P = Q，世界價格 7，補貼 1。
     前三步用完整的圖（看得到 CS 和 PS 兩個大三角形），最後一步換成放大圖看 a、b、c、d。 */
  function fig5() {
    if (!$('#f5-chart')) return;
    var step = 0;
    var D = { a: 10, b: 1 }, S = { c: 0, d: 1 };

    var mkA = GM.market('#f5-chart', {
      demand: D, supply: S, pw: 7, t: 0, policy: 'subsidy', numbers: true,
      x: [0, 10.5], y: [0, 10], show: [],   /* 縱軸上限不能超過需求線的截距 10，否則共用工具畫出來的需求線斜率會跑掉 */
      aria: '鋼鐵市場：供給 P = Q，需求 P = 10 − Q，世界價格 7；補貼之後國內價格是 8',
      after: function (c, r) {
        var p = r.p1;
        var cs = r.qd1 * (D.a - p) / 2, ps = r.qs1 * (p - S.c) / 2;
        if (step === 0 || step === 2) {
          c.area([[0, p], [0, D.a], [r.qd1, p]], 'p-f-box');
          c.area([[0, S.c], [0, p], [r.qs1, p]], 'p-f-mist');
          var yl = p + (D.a - p) * 0.55;
          c.label(D.a - yl, yl, 'CS ' + num(cs, 2), { dx: 24, dy: 0, cls: 'p-lab--box' });
          c.label(1, p * 0.72, 'PS ' + num(ps, 2), { dy: 5 });
        }
        if (step === 2) {
          c.area([[r.qd1, r.p0], [r.qd1, p], [r.qs1, p], [r.qs1, r.p0]], 'p-f-buoy');
          c.label((r.qd1 + r.qs1) / 2, (r.p0 + p) / 2, '補貼支出 ' + num(-r.gov, 2), { dy: 5, anchor: 'middle' });
        }
        if (step === 0 || step === 1) {
          c.line(r.qd1, p, r.qs1, p, 'p-main');
          c.dot(r.qd1, p);
          c.dot(r.qs1, p);
          c.label((r.qd1 + r.qs1) / 2, p, '出口 ' + num(r.qs1 - r.qd1, 2), { dy: -13, anchor: 'middle', cls: 'p-lab--box' });
        }
      }
    });

    var mkZ = GM.market('#f5-zoom-chart', {
      demand: D, supply: S, pw: 7, t: 1, policy: 'subsidy', numbers: true,
      x: [0, 10.5], y: [5.5, 9.5],
      aria: '把價格 7 到 8 之間放大：a、b、c、d 四塊面積',
      after: function (c, r) {
        /* 手機上兩個三角形太窄，共用工具不會標代號，這裡自己標在靠直角的位置 */
        if (!c.compact) return;
        var h = r.p1 - r.p0;
        c.letter(r.qd1 + (r.qd0 - r.qd1) * 0.3, r.p0 + h * 0.26, 'b');
        c.letter(r.qs1 - (r.qs1 - r.qs0) * 0.3, r.p0 + h * 0.26, 'd');
      }
    });

    var rz = mkZ.calc();
    GM.bars('#f5-bars', { signed: true }).set([
      { label: '消費者剩餘', note: '−(a + b)', value: rz.dCS },
      { label: '生產者剩餘', note: '+(a + b + c)', value: rz.dPS },
      { label: '補貼支出', note: '−(b + c + d)', value: rz.gov },
      { label: '社會福利', note: '−(b + d)', value: rz.dW, total: true }
    ], 8);

    var full = $('#f5-chart'), zoom = $('#f5-zoom'), legA = $('#f5-leg-a'), legZ = $('#f5-leg-z');
    GM.steps('#fig5', {
      onStep: function (i) {
        step = i;
        var z = i === 3;
        full.hidden = z;
        legA.hidden = z;
        zoom.hidden = !z;
        legZ.hidden = !z;
        if (!z) mkA.set({ t: i === 0 ? 0 : 1 });
      }
    });
  }

  /* ───────── 圖 6：畫圖第 2 題（大國的關稅） ───────── */
  function fig6() {
    if (!$('#f6-chart')) return;
    var hi = '';
    var mk = GM.market('#f6-chart', {
      demand: BIG.demand, supply: BIG.supply, pw: BIG.pw, t: 3, policy: 'tariff', large: true,
      x: [0, 9.8], y: [0, 9],   /* 9.8：手機上 1 單位剛好超過 30px，關稅 5 的時候 S2 和 D2 兩個刻度才都留得住 */
      aria: '大國課進口關稅：國內價格從 PW 漲到 PT，外國價格跌到 PT*，圖上有 a、b、c、d、e 五塊面積'
    });
    var bars = GM.bars('#f6-bars', { signed: true });
    var note = $('#f6-note');
    var PW = 'P<sub>W</sub>', PT = 'P<sub>T</sub>', PF = 'P<sub>T</sub>*';
    var S1 = 'S<sup>1</sup>', S2 = 'S<sup>2</sup>', D1 = 'D<sup>1</sup>', D2 = 'D<sup>2</sup>';
    var NOTES = {
      '': ['', '<b>五塊都在這裡。</b>國內價格從 ' + PW + ' 漲到 ' + PT + '，外國價格從 ' + PW + ' 跌到 ' + PF + '。a、b、c、d 在 ' + PW + ' 上面，e 在 ' + PW + ' 下面。'],
      abcd: [' is-stop', '<b>消費者剩餘減少 a + b + c + d。</b>價格從 ' + PW + ' 漲到 ' + PT + '，買的量從 ' + D1 + ' 減到 ' + D2 + '。' + PW + ' 和 ' + PT + ' 之間、需求線左邊的整條橫帶，都是消費者的損失。'],
      a: [' is-go', '<b>生產者剩餘增加 a。</b>價格變高，國內廠商的產量從 ' + S1 + ' 增加到 ' + S2 + '，每單位也賣得比較貴。a 原本在消費者手上，現在轉給了生產者。'],
      ce: ['', '<b>政府收到 c + e。</b>關稅收入 = t × Q<sub>T</sub> = (' + PT + ' − ' + PF + ') × (' + D2 + ' − ' + S2 + ')。c 是本國消費者多付的，e 是外國出口商降價吸收的。'],
      b: [' is-stop', '<b>b 是 <span lang="en">production distortion</span>（生產扭曲）。</b>關稅讓國內廠商多生產 ' + S1 + ' 到 ' + S2 + ' 這一段，這些產量的成本比用 ' + PW + ' 向外國買還高。b 貼著供給線。'],
      d: [' is-stop', '<b>d 是 <span lang="en">consumption distortion</span>（消費扭曲）。</b>價格變高，消費者少買 ' + D2 + ' 到 ' + D1 + ' 這一段，這些人原本願意付比 ' + PW + ' 高的價格。d 貼著需求線。'],
      e: [' is-go', '<b>e 是 <span lang="en">terms of trade (TOT) gain</span>（貿易條件利得）。</b>大國少買，外國價格從 ' + PW + ' 被壓到 ' + PF + '，進口的每一單位都買得比較便宜。小國壓不動世界價格，所以沒有 e。']
    };
    function paint() {
      var r = mk.calc(), ar = r.areas, loss = ar.b + ar.d;
      bars.set([
        { label: '消費者剩餘', note: '−(a + b + c + d)', value: r.dCS, text: signed(r.dCS, 3) },
        { label: '生產者剩餘', note: '+a', value: r.dPS, text: signed(r.dPS, 3) },
        { label: '政府收入', note: '+(c + e)', value: r.gov, text: signed(r.gov, 3) },
        { label: '總剩餘', note: 'e − (b + d)', value: r.dW, text: signed(r.dW, 3), total: true }
      ], 18);
      $('#f6-to').textContent = num(r.t, 1);
      var cls, txt;
      if (hi === 'bde') {
        txt = '<b>總剩餘的變化是 e − (b + d)。</b>把三方加起來：−(a + b + c + d) + a + (c + e)，a 和 c 抵銷。這個例子裡 e = ' + num(ar.e, 2) + '，b + d = ' + num(loss, 2) + '，';
        if (r.dW > 1e-9) { cls = ' is-go'; txt += '利得比較大，總剩餘增加 ' + num(r.dW, 2) + '。'; }
        else if (r.dW < -1e-9) { cls = ' is-stop'; txt += '損失比較大，總剩餘減少 ' + num(-r.dW, 2) + '。'; }
        else { cls = ''; txt += '兩邊一樣大，總剩餘不變。'; }
      } else {
        cls = NOTES[hi][0];
        txt = NOTES[hi][1];
      }
      note.className = 'fig__note' + cls;
      note.innerHTML = txt;
    }
    function wire(group, other) {
      GM.segment(group, function (b) {
        $$('button', other).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        hi = b.dataset.v;
        mk.set({ hi: hi ? hi.split('') : null });
        paint();
      });
    }
    wire($('#f6-who'), $('#f6-three'));
    wire($('#f6-three'), $('#f6-who'));
    GM.range('#f6-t', function (v) { mk.set({ t: v }); paint(); });
  }

  /* ───────── 圖 7：同一題，練習題和考卷差在哪 ─────────
     ex 是老師練習題的原文，final 的選項直接讀 QUIZ。
     map[i] = 考卷第 i 個選項對應練習題的哪個字母；空字串表示是考卷新寫的選項。 */
  var PAIRS = {
    5: {
      ex: 'Ch10 第 7 題', right: 'A', map: ['A', 'B', 'D', 'E'],
      stem: 'The prohibitive tariff is a tariff that',
      opts: ['is so high that it eliminates imports.', 'is so high that it causes undue harm to trade-partner economies.', 'is so high that it causes undue harm to import competing sectors.', 'is so low that the government prohibits its use since it would lose an important revenue source.', 'is so low that it causes domestic producers to leave the industry.'],
      note: '<b>少了一個選項。</b>練習題的 C 被拿掉，5 個變成 4 個，後面的字母往前遞補。正解還在 A。'
    },
    6: {
      ex: 'Ch8 第 12 題', right: 'C', map: ['E', '', 'C', 'A', ''],
      stem: 'Consider the following two cases. In the first, a U.S. firm purchases 18% of a foreign firm. In the second, a U.S. firm builds a new production facility in a foreign country. Both are ________, with the first referred to as ________ and the second as ________.',
      opts: ['foreign direct investment (FDI) outflows; greenfield; brownfield', 'foreign direct investment (FDI) inflows; greenfield; brownfield', 'foreign direct investment (FDI) outflows; brownfield; greenfield', 'foreign direct investment (FDI) inflows; brownfield; greenfield', 'foreign direct investment (FDI); inflows; outflows'],
      note: '<b>題幹一樣，選項幾乎全部重寫。</b>練習題同時考「流出還是流入」和「<span lang="en">brownfield</span> 還是 <span lang="en">greenfield</span>」；考卷把流出流入從選項裡拿掉，多加了 <span lang="en">horizontal</span> 和 <span lang="en">vertical</span> 兩個干擾選項。正解的字母剛好還是 C。'
    },
    8: {
      ex: 'Ch7 第 10 題', right: 'A', map: ['A', 'D', 'B', 'C', 'E'],
      stem: 'A learning curve relates ________ to ________ and is a case of ________ returns.',
      opts: ['unit cost; cumulative production; dynamic increasing returns', 'output per time period; long-run marginal cost; dynamic increasing returns', 'unit cost; cumulative production; dynamic decreasing returns', 'output per time period; long-run marginal cost; dynamic decreasing returns', 'labor productivity; education; increasing marginal returns'],
      note: '<b>錯誤選項換了位置。</b>B、C、D 三個互換，每個選項最後的 <span lang="en">returns</span> 也拿掉了（題幹結尾本來就有）。正解還在 A。'
    },
    9: {
      ex: 'Ch9 第 7 題', right: 'E', map: ['A', 'E', 'C', 'D', 'B'],
      stem: 'If a good is imported into (small) country H from country F, then the imposition of a tariff in country H',
      opts: ['raises the price of the good in both countries (the "Law of One Price").', 'raises the price of the good in H and lowers it in F.', 'lowers the price of the good in both countries.', 'lowers the price of the good in H and could raise it in F.', 'raises the price in country H and does not affect its price in country F.'],
      note: '<b>正解搬家了。</b>B 和 E 兩個選項對調，練習題的正解在 E，考卷變成 B。只背字母的人會選到 E，那是大國的答案。'
    },
    11: {
      ex: 'Ch10 第 10 題', right: 'C', map: ['A', '', 'C', 'D'],
      stem: 'The fact that trade policy often imposes harm on large numbers of people, and benefits only a few may be explained by',
      opts: ['the lack of political involvement of the public.', 'the power of advertisement.', 'the problem of collective action.', 'the basic impossibility of the democratic system to reach a fair solution.', 'a cycle of political corruption.'],
      note: '<b>換掉一個干擾選項。</b>練習題的 B 和 E 不見了，換上同一章的 <span lang="en">the problem of median voter</span>，5 個變成 4 個。正解還在 C，但新的干擾選項比原來的更像答案。'
    },
    13: {
      ex: 'Ch8 第 3 題', right: 'D', map: ['D', 'A', 'C', '', 'E'],
      stem: 'Under the model of monopolistic competition, a(an) ________ in the number of firms in the industry will cause ________ to ________.',
      opts: ['increase; average price; increase', 'increase; average cost; decrease', 'decrease; markup; decrease', 'increase; average price; decrease', 'increase; marginal cost; decrease'],
      note: '<b>正解搬家了。</b><span lang="en">average price</span> 改成 <span lang="en">price</span>，講 <span lang="en">average cost</span> 的選項換成講 <span lang="en">markup</span> 的，順序也重排。練習題的正解在 D，考卷變成 A。'
    },
    15: {
      ex: 'Ch8 第 15 題', right: 'C', map: ['A', 'D', 'C', 'E'],
      stem: 'Foreign outsourcing is',
      opts: ['an example of internalization.', 'an example of foreign direct investment.', 'the transfer of operations to foreign contractors.', 'currently illegal in the U.S.', 'the substitution of immigration for foreign direct investment.'],
      note: '<b>少了一個選項。</b>練習題的 B 被拿掉，5 個變成 4 個。正解還在 C。'
    }
  };
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function fig7() {
    var host = $('#f7-diff');
    if (!host) return;
    var note = $('#f7-note');
    function column(title, cls, stem, rows) {
      return '<div class="x25-diff__col">' +
        '<p class="x25-diff__title"><span class="src' + cls + '">' + esc(title) + '</span></p>' +
        '<p class="x25-diff__stem" lang="en">' + esc(stem) + '</p>' +
        '<ol class="x25-diff__opts">' + rows.join('') + '</ol></div>';
    }
    function paint(n) {
      var pair = PAIRS[n], q = QUIZ.questions[n - 1];
      var used = {};
      pair.map.forEach(function (k) { if (k) used[k] = true; });
      var left = pair.opts.map(function (text, i) {
        var k = LETTERS[i];
        var cls = k === pair.right ? 'is-right' : (used[k] ? '' : 'is-gone');
        return '<li class="' + cls + '"><b>' + k + '</b><span lang="en">' + esc(text) + '</span>' +
          (used[k] ? '' : '<small>考卷沒有用這個選項</small>') + '</li>';
      });
      var right = q.options.map(function (o, i) {
        var from = pair.map[i];
        var tag = !from ? '考卷新寫的選項' : (from === LETTERS[i] ? '' : '練習題的 ' + from);
        var cls = (o.correct ? 'is-right' : '') + (!from ? ' is-new' : '');
        return '<li class="' + cls + '"><b>' + LETTERS[i] + '</b><span lang="en">' + esc(o.en) + '</span>' +
          (tag ? '<small>' + tag + '</small>' : '') + '</li>';
      });
      host.innerHTML =
        column('老師練習題 ' + pair.ex, '', pair.stem, left) +
        column('2025 期末考第 ' + n + ' 題', ' src--exam', q.en, right);
      note.innerHTML = pair.note;
    }
    GM.segment($('#f7-pick'), function (b) { paint(+b.dataset.v); });
    paint(9);
  }

  /* ───────── E 段的 20 題一覽表（資料直接讀 QUIZ） ───────── */
  function index20() {
    var body = $('#e-rows');
    if (!body) return;
    body.innerHTML = QUIZ.questions.map(function (q, i) {
      return '<tr' + (q.ex ? ' class="is-hot"' : '') + '>' +
        '<th scope="row">第 ' + (i + 1) + ' 題</th>' +
        '<td>' + esc(q.topic) + '</td>' +
        '<td>Ch' + q.ch + '</td>' +
        '<td>' + esc(q.from) + '</td>' +
        '<td>' + esc(q.slide) + '</td>' +
        '<td><a class="x25-a" href="' + q.back.href + '">第 ' + (+q.stop) + ' 關</a></td>' +
      '</tr>';
    }).join('');
  }

  /* ───────── 20 題選擇題 ─────────
     題幹和選項照考卷原文，選項維持原卷順序。
     另外加的欄位（ch、stop、topic、from、slide、ex）是給圖 2、圖 7 和 E 段的一覽表用的。 */
  var QUIZ = {
    stop: 'x25',
    code: 'FINAL 2025',
    clearTitle: '2025 期末考選擇題全對',
    next: false,
    questions: [
      {
        id: 'f25-mc01', kind: 'exam', source: '2025 期末考第 1 題', twist: 'Ch7',
        ch: 7, stop: '01', topic: '三種規模報酬', from: '練習題 Ch7 第 2 題倒過來問', slide: '7-3、7-4',
        en: 'If the proportional increase in inputs is more than the proportional increase in outputs, then production is said to occur under conditions of _____.',
        zh: '如果投入增加的比例大於產出增加的比例，這種生產狀況叫做 _____。',
        back: { href: '01.html', label: '第 1 關 規模經濟' },
        options: [
          { en: 'intra-industry equilibrium.', zh: '產業內均衡。', why: '湊數的名詞，和投入、產出的比例無關。' },
          { en: 'decreasing returns to scale.', zh: '規模報酬遞減。', why: '投入增加得比產出多，代表產出跟不上投入，就是規模報酬遞減。', correct: true },
          { en: 'imperfect competition.', zh: '不完全競爭。', why: '這是市場結構，講的是廠商能不能影響價格，不是投入和產出的比例。' },
          { en: 'increasing returns to scale.', zh: '規模報酬遞增。', why: '遞增是 outputs 增加得比較多。這題比較多的是 inputs，方向剛好相反。' },
          { en: 'constant returns to scale.', zh: '固定規模報酬。', why: '固定是兩邊增加的比例一樣大。' }
        ],
        explain: '先找出句子裡誰比較大。這題是 inputs 比較大，產出跟不上，所以是 decreasing。老師練習題 Ch7 第 2 題問的是 output more than doubles，答案是 increasing；這一題把句子倒過來，五個選項沒換，只換了順序。'
      },
      {
        id: 'f25-mc02', kind: 'exam', source: '2025 期末考第 2 題', twist: 'Ch8',
        ch: 8, stop: '08', topic: '產業內貿易', from: '投影片的定義', slide: '8-28、8-29',
        en: 'Based on the monopolistic competition, when a country both exports and imports a similar type of commodity, the country is engaged in',
        zh: '根據壟斷性競爭（老師的投影片寫「獨占性競爭」）模型，一個國家同時出口又進口同一類的商品，這個國家是在進行',
        back: { href: '08.html', label: '第 8 關 產業內貿易' },
        options: [
          { en: 'inter-industry trade', zh: '產業間貿易', why: '產業間貿易是出口一種產業的東西、進口另一種產業的東西。題目說的是同一類商品又出又進。它和正解只差 inter 和 intra 幾個字母。' },
          { en: 'constant returns to scale.', zh: '固定規模報酬。', why: '這是生產技術的性質，不是一種貿易。壟斷性競爭模型靠的是規模經濟，也不是固定規模報酬。' },
          { en: 'intra-industry trade.', zh: '產業內貿易。', why: '同一個產業裡雙向買賣相似的商品，就是產業內貿易。投影片的定義是 two-way exchanges of similar goods。', correct: true },
          { en: 'perfect competition.', zh: '完全競爭。', why: '這是市場結構，不是貿易的型態。題目一開頭就說了是 monopolistic competition。' },
          { en: 'different factor endowment.', zh: '不同的要素稟賦。', why: '要素稟賦不同，解釋的是產業間貿易，也就是期中前以比較優勢為基礎的那種貿易。這裡講的是相似商品的雙向貿易。' }
        ],
        explain: '關鍵字是 both exports and imports a similar type。intra 是「在裡面」，inter 是「在之間」：同一個產業裡面互相買賣是 intra-industry，不同產業之間交換是 inter-industry。'
      },
      {
        id: 'f25-mc03', kind: 'exam', source: '2025 期末考第 3 題', twist: 'Ch10',
        ch: 10, stop: '18', topic: '市場失靈的類型', from: '投影片整句當題幹', slide: '10-18、10-19',
        en: 'Based on the types of market failures, the conditions that sellers are not well informed about the cost of production or buyers are not well informed about value from consumption is ________',
        zh: '依照市場失靈的類型，賣方不清楚生產的成本，或買方不清楚消費能得到的價值，這種情況是 ________',
        back: { href: '18.html', label: '第 18 關 國內市場失靈與次佳理論' },
        options: [
          { en: 'Institutional environment failure.', zh: '制度環境失靈。', why: '投影片上這一類指的是財產權沒有被清楚界定或確實執行（property rights not well defined or well enforced），和資訊無關。' },
          { en: 'Negative externality.', zh: '負的外部性。', why: '投影片上這一類指的是民間生產造成環境成本，廠商卻沒有全額負擔。問題不在買賣雙方知不知道。' },
          { en: 'Positive externality.', zh: '正的外部性。', why: '投影片上這一類指的是民間生產帶來對社會有益的技術，廠商自己卻賺不到全部的好處。也和資訊無關。' },
          { en: 'Asymmetric information.', zh: '資訊不對稱。', why: '賣方不清楚成本，或買方不清楚東西的價值，就是資訊不對稱。老師在投影片這一句旁邊寫的中文也是「資訊不對稱」。', correct: true },
          { en: 'Capital market failure.', zh: '資本市場失靈。', why: '投影片上這一類指的是廠房、設備這些資本長期閒置，因為價格不調整。講的是資本用不完，不是資訊。' }
        ],
        explain: '題幹的 not well informed 就是線索：有人資訊不足。這一題把投影片 Types of market failures 的第 (f) 項整句搬來當題幹，其他四個選項是同一張清單上的 (b)、(c)、(d)、(e)。清單上還有一項 (a) Labor market failure，這題沒有放進選項。'
      },
      {
        id: 'f25-mc04', kind: 'exam', source: '2025 期末考第 4 題', twist: 'Ch9',
        ch: 9, stop: '11', topic: '從量關稅和從價關稅', from: '投影片的定義換成例子', slide: '9-3',
        en: 'A tax of 15 cents per unit of imported cellphone is an example of a(n)',
        zh: '對每一支進口手機課 15 美分的稅，這是哪一種關稅的例子？',
        back: { href: '11.html', label: '第 11 關 小國的關稅' },
        options: [
          { en: 'ad valorem tariff.', zh: '從價關稅。', why: '從價關稅是按進口品價值的某個比例課，例如價值的 25%。題目是每單位固定 15 美分，和價格高低無關。' },
          { en: 'specific tariff.', zh: '從量關稅。', why: '每進口一單位就課固定的金額，就是從量關稅。投影片的例子是每桶石油 3 美元。', correct: true },
          { en: 'nominal tariff.', zh: '名目關稅。', why: '投影片沒有這個詞。一般用它來指稅則上寫的稅率本身，拿來和有效保護率對照，不是在分關稅怎麼課。' },
          { en: 'effective protection tariff.', zh: '有效保護關稅。', why: '投影片有的是 effective rate of protection（有效保護率），那是衡量關稅給國內廠商多少保護的指標，不是一種關稅。' },
          { en: 'a disadvantageous tariff.', zh: '不利的關稅。', why: '湊數的說法，投影片沒有這種關稅。' }
        ],
        explain: '關稅只有兩種課法：specific 是每單位課固定金額，ad valorem 是按價值的比例課。看到 per unit 加上一個金額，就是 specific；看到百分比，就是 ad valorem。'
      },
      {
        id: 'f25-mc05', kind: 'exam', source: '2025 期末考第 5 題', twist: 'Ch10',
        ch: 10, stop: '17', topic: '禁止性關稅', from: '練習題 Ch10 第 7 題', slide: '10-13、10-14', ex: { ch: 10, q: 7 },
        en: 'The prohibitive tariff is a tariff that',
        zh: '禁止性關稅是指這樣的關稅：',
        back: { href: '17.html', label: '第 17 關 最適關稅' },
        options: [
          { en: 'is so high that it eliminates imports.', zh: '高到讓進口完全消失。', why: '關稅高到沒有人願意進口，進口量變成零，就是禁止性關稅。', correct: true },
          { en: 'is so high that it causes undue harm to trade-partner economies.', zh: '高到對貿易夥伴的經濟造成過度的傷害。', why: 'prohibitive 說的是進口被擋到零，不是貿易夥伴受了多少傷害。' },
          { en: 'is so low that the government prohibits its use since it would lose an important revenue source.', zh: '低到政府禁止使用，因為會失去重要的收入來源。', why: '方向反了。禁止性關稅是太高，不是太低；被擋掉的是進口，不是這個關稅本身。' },
          { en: 'is so low that it causes domestic producers to leave the industry.', zh: '低到讓國內生產者退出這個產業。', why: '也是把高低弄反。禁止性關稅把進口完全擋在外面，國內生產者受到的保護最多，不會因此退出。' }
        ],
        explain: 'prohibitive 來自 prohibit，意思是高到把進口完全擋掉。先刪掉寫 so low 的兩個選項，剩下的兩個只有 A 講到進口。投影片 Fig. 10-2 橫軸上的 prohibitive tariff rate 就是它，過了這一點，福利停在沒有貿易的水準。老師練習題 Ch10 第 7 題是同一題，原本有 5 個選項，這份考卷拿掉一個。'
      },
      {
        id: 'f25-mc06', kind: 'exam', source: '2025 期末考第 6 題', twist: 'Ch8',
        ch: 8, stop: '10', topic: 'FDI：蓋新廠和併購', from: '練習題 Ch8 第 12 題', slide: '8-44、8-45', ex: { ch: 8, q: 12 },
        en: 'Consider the following two cases. In the first, a U.S. firm purchases 18% of a foreign firm. In the second, a U.S. firm builds a new production facility in a foreign country. Both are ______, with the first referred to as ______ and the second as ______.',
        zh: '考慮下面兩個情況。第一個，一家美國公司買下一家外國公司 18% 的股權。第二個，一家美國公司在外國蓋了一座新的生產設施。兩者都是 ______，第一個稱為 ______，第二個稱為 ______。',
        back: { href: '10.html', label: '第 10 關 垂直與水平對外直接投資' },
        options: [
          { en: 'foreign direct investment (FDI); inflows; outflows', zh: '對外直接投資（FDI）；流入；流出', why: '兩個情況都是美國公司把錢投到國外，方向一樣，沒有一個流入、一個流出。' },
          { en: 'foreign direct investment (FDI); horizontal; vertical', zh: '對外直接投資（FDI）；水平；垂直', why: 'horizontal 和 vertical 分的是搬出去的是整個生產流程、還是其中一段，題目沒有給這個資訊。題目給的是「買股權」和「蓋新廠」。' },
          { en: 'foreign direct investment (FDI); brownfield; greenfield', zh: '對外直接投資（FDI）；跨國併購（brownfield）；蓋新廠（greenfield）', why: '買下外國既有公司的股權是 brownfield，自己到國外蓋新的生產設施是 greenfield。順序和題目的兩個情況一致。', correct: true },
          { en: 'foreign direct investment (FDI); greenfield; brownfield', zh: '對外直接投資（FDI）；蓋新廠（greenfield）；跨國併購（brownfield）', why: '兩個名詞都對，順序反了。蓋新廠的是第二個情況。' },
          { en: 'foreign direct investment (FDI); vertical; horizontal', zh: '對外直接投資（FDI）；垂直；水平', why: '和 B 一樣，分類的角度不對。' }
        ],
        explain: '先確認兩個都算 FDI：持股 18%，超過投影片說的 10% 門檻，算是有控制權。再分方式：買下既有公司的股權是 brownfield（老師寫的中文是跨國併購），自己去蓋新的是 greenfield（新廠）。老師練習題 Ch8 第 12 題是同一個題幹，那一題的選項還多考了 inflows 和 outflows。'
      },
      {
        id: 'f25-mc07', kind: 'exam', source: '2025 期末考第 7 題', twist: 'Ch10',
        ch: 10, stop: '20', topic: '貿易創造和貿易轉向', from: '投影片整句當題幹', slide: '10-57',
        en: 'Based on the welfare effects of a preferential trading agreement (PTA), the statement that when high-cost domestic production is replaced by low-cost imports from other members is ______',
        zh: '依照優惠貿易協定（PTA）的福利效果，「高成本的國內生產被來自其他會員國的低成本進口取代」這句話講的是 ______',
        back: { href: '20.html', label: '第 20 關 囚犯困境與貿易談判' },
        options: [
          { en: 'Trade creation.', zh: '貿易創造。', why: '原本自己用高成本生產，簽了協定之後改向成本比較低的會員國買。多出了新的貿易，福利上升。', correct: true },
          { en: 'Trade diversion.', zh: '貿易轉向。', why: '貿易轉向是原本向成本低的非會員國買，簽了協定之後改向成本比較高的會員國買。被取代的是非會員國的進口，不是國內的生產，福利下降。' },
          { en: 'Trade distortions.', zh: '貿易扭曲。', why: '這是泛指貿易政策造成的扭曲，不是優惠貿易協定那兩種福利效果的名稱。' },
          { en: 'Welfare loss.', zh: '福利損失。', why: '題目描述的是換成比較便宜的來源，福利是增加的，不是損失。' }
        ],
        explain: '優惠貿易協定的效果有兩種，差別在被取代的是誰：取代國內的高成本生產是 trade creation；取代非會員國的低成本進口是 trade diversion。老師在投影片上寫的中文是「貿易創造效果」（welfare ↑）和「貿易轉向效果」（welfare ↓）。'
      },
      {
        id: 'f25-mc08', kind: 'exam', source: '2025 期末考第 8 題', twist: 'Ch7',
        ch: 7, stop: '05', topic: '學習曲線', from: '練習題 Ch7 第 10 題', slide: '7-30、7-31', ex: { ch: 7, q: 10 },
        en: 'A learning curve relates ________ to ________ and is a case of ________ returns.',
        zh: '學習曲線描述的是 ________ 和 ________ 之間的關係，是 ________ 報酬的一個例子。',
        back: { href: '05.html', label: '第 5 關 學習曲線' },
        options: [
          { en: 'unit cost; cumulative production; dynamic increasing', zh: '單位成本；累積產量；動態遞增', why: '學習曲線畫的是單位成本和累積產量的關係。累積做得越多、成本越低，是動態規模報酬遞增。', correct: true },
          { en: 'output per time period; long-run marginal cost; dynamic decreasing', zh: '每期產量；長期邊際成本；動態遞減', why: '三格都不對。學習曲線看的是到目前為止總共做了多少，不是每一期做多少；成本是下降的，也不是 decreasing returns。' },
          { en: 'output per time period; long-run marginal cost; dynamic increasing', zh: '每期產量；長期邊際成本；動態遞增', why: '最後一格對了，前兩格不對。要看的是 unit cost 和 cumulative production。' },
          { en: 'unit cost; cumulative production; dynamic decreasing', zh: '單位成本；累積產量；動態遞減', why: '前兩格對，最後一格反了。成本隨累積產量下降叫 increasing returns。這裡的 increasing 說的是報酬，不是成本。' },
          { en: 'labor productivity; education; increasing marginal', zh: '勞動生產力；教育；邊際遞增', why: '學習曲線的學習，指的是生產經驗的累積，不是學校教育。' }
        ],
        explain: '三格依序是：縱軸、橫軸、名稱，也就是 unit cost、cumulative production、dynamic increasing returns。老師練習題 Ch7 第 10 題是同一題，這份考卷把錯誤選項的順序換過，還把每個選項最後的 returns 拿掉。'
      },
      {
        id: 'f25-mc09', kind: 'exam', source: '2025 期末考第 9 題', twist: 'Ch9',
        ch: 9, stop: '11', topic: '小國的關稅', from: '練習題 Ch9 第 7 題', slide: '9-16', ex: { ch: 9, q: 7 },
        en: 'If a good is imported into (small) country H from country F, then the imposition of a tariff in country H',
        zh: '如果某個商品是從 F 國進口到（小國）H 國，H 國課徵關稅會',
        back: { href: '11.html', label: '第 11 關 小國的關稅' },
        options: [
          { en: 'raises the price of the good in both countries (the "Law of One Price").', zh: '讓兩國的價格都上漲（「單一價格法則」）。', why: '關稅會讓兩國的價格拉開，差距就是關稅，不會兩邊一起漲。' },
          { en: 'raises the price in country H and does not affect its price in country F.', zh: '讓 H 國的價格上漲，不影響 F 國的價格。', why: '小國買的量在世界市場上微不足道，影響不了外國的價格。外國價格不變，本國價格漲足整個關稅。', correct: true },
          { en: 'lowers the price of the good in both countries.', zh: '讓兩國的價格都下跌。', why: '進口國課關稅，自己國內的價格一定上漲，不會下跌。' },
          { en: 'lowers the price of the good in H and could raise it in F.', zh: '讓 H 國的價格下跌，而且可能讓 F 國的價格上漲。', why: '兩邊的方向都反了。' },
          { en: 'raises the price of the good in H and lowers it in F.', zh: '讓 H 國的價格上漲，F 國的價格下跌。', why: '這是大國的結果：大國少買，會把外國的價格壓低。題目括號裡寫的是 small。' }
        ],
        explain: '關鍵字是括號裡的 small。小國：本國價格上漲，外國價格不變。大國：本國價格上漲，外國價格下跌。老師練習題 Ch9 第 7 題是同一題，但那一題的正解在 E；這份考卷把 B 和 E 兩個選項對調，正解變成 B。'
      },
      {
        id: 'f25-mc10', kind: 'exam', source: '2025 期末考第 10 題', twist: 'Ch7',
        ch: 7, stop: '03', topic: '聚集的三個來源', from: '投影片的三個來源，問哪一個不是', slide: '7-13、7-14',
        en: 'Which of the following are not the main sources of the economic advantages derived from locating in such a district?',
        zh: '下列哪一個不是廠商設在這種地區所得到的經濟優勢的主要來源？',
        back: { href: '03.html', label: '第 3 關 產業聚集的三個來源' },
        options: [
          { en: 'specialized suppliers.', zh: '專業化的供應商。', why: '是來源之一。產業夠大、夠集中，才養得起專門替這一行做設備和服務的供應商。投影片寫的是 specialized equipment or services。' },
          { en: 'knowledge spillovers.', zh: '知識外溢。', why: '是來源之一。同行聚在一起，不同公司的人容易交流想法，每一家都受益。' },
          { en: 'labor market pooling.', zh: '勞動市場的匯集。', why: '是來源之一。產業集中會吸引一批有這種技能的人，廠商找人的成本下降。投影片寫的是 labor pooling。' },
          { en: 'internal economies of scale.', zh: '內部規模經濟。', why: '這是一家廠商自己變大而成本下降，和聚不聚在一起無關。聚集帶來的是外部規模經濟。', correct: true }
        ],
        explain: '題目問的是「不是」。聚集的好處有三個來源：專業化的供應商、勞動的匯集、知識外溢，合起來就是外部規模經濟的成因。internal 說的是廠商自己的規模，不在裡面。考卷上這一題沒有前文，such a district 指的是同業聚集的地區。'
      },
      {
        id: 'f25-mc11', kind: 'exam', source: '2025 期末考第 11 題', twist: 'Ch10',
        ch: 10, stop: '19', topic: '集體行動問題', from: '練習題 Ch10 第 10 題', slide: '10-30、10-31', ex: { ch: 10, q: 10 },
        en: 'The fact that trade policy often imposes harm on large numbers of people, and benefits only a few may be explained by',
        zh: '貿易政策常常讓很多人受害，卻只讓少數人受益。這個現象可以用什麼來解釋？',
        back: { href: '19.html', label: '第 19 關 集體行動問題' },
        options: [
          { en: 'the lack of political involvement of the public.', zh: '大眾缺乏政治參與。', why: '這只是把現象再說一次，沒有解釋人數多的一方為什麼不出聲。' },
          { en: 'the problem of median voter.', zh: '中間選民的問題。', why: '中間選民理論的預測剛好相反：政黨為了選票會討好多數人，所以應該選出對多數人有利的政策。投影片說，實際的貿易政策不符合這個預測。' },
          { en: 'the problem of collective action.', zh: '集體行動的問題。', why: '每個消費者只損失一點點，不值得花時間和錢去反對；少數受益的人每一個利益都很大，有強烈的動機去爭取。', correct: true },
          { en: 'the basic impossibility of the democratic system to reach a fair solution.', zh: '民主制度根本不可能得出公平的結果。', why: '說得太籠統，也不是投影片上的理論。' }
        ],
        explain: 'harm on large numbers of people, benefits only a few：人多但每人損失小，人少但每人利益大，這就是 collective action problem。老師練習題 Ch10 第 10 題是同一題；這份考卷把選項從 5 個減成 4 個，並換上同一章的 median voter，所以這兩個理論要分得清楚。'
      },
      {
        id: 'f25-mc12', kind: 'exam', source: '2025 期末考第 12 題', twist: 'Ch9',
        ch: 9, stop: '14', topic: '出口補貼的福利效果', from: '投影片的結論', slide: '9-32、9-35',
        en: 'In the exporting country, an export subsidy will',
        zh: '在出口國，出口補貼會',
        back: { href: '14.html', label: '第 14 關 出口補貼' },
        options: [
          { en: 'help consumers and raise the overall economic welfare of the exporting country.', zh: '幫助消費者，並提高出口國的整體經濟福利。', why: '兩個都反了。' },
          { en: 'hurt consumers but raise the overall economic welfare of the exporting country.', zh: '傷害消費者，但提高出口國的整體經濟福利。', why: '前半對。但生產者多拿到的，比消費者的損失加上政府付的補貼還少，整體福利是下降的。' },
          { en: 'hurt consumers and lower the overall economic welfare of the exporting country.', zh: '傷害消費者，並降低出口國的整體經濟福利。', why: '出口補貼讓國內價格上漲，消費者受害；補貼還造成生產和消費的扭曲，整體福利下降。', correct: true },
          { en: 'help consumers but lower economic welfare of the exporting country.', zh: '幫助消費者，但降低出口國的經濟福利。', why: '後半對。但補貼讓廠商寧可賣到國外，國內價格跟著上漲，消費者是受害的。' },
          { en: 'help consumers and have no effect on the economic welfare of the exporting country.', zh: '幫助消費者，而且對出口國的經濟福利沒有影響。', why: '兩個都不對。' }
        ],
        explain: '出口補貼的四個結果：生產者得利、消費者受害、政府要付錢、整體福利下降。投影片的原句是 An export subsidy damages national welfare。這份考卷的畫圖第 1 題，就是把這件事用數字算一次。'
      },
      {
        id: 'f25-mc13', kind: 'exam', source: '2025 期末考第 13 題', twist: 'Ch8',
        ch: 8, stop: '07', topic: '廠商數和價格', from: '練習題 Ch8 第 3 題', slide: '8-17、8-18', ex: { ch: 8, q: 3 },
        en: 'Under the model of monopolistic competition, a(an) ________ in the number of firms in the industry will cause the _______ to ________.',
        zh: '在壟斷性競爭模型裡，產業內的廠商數目 ________，會使 ________ ________。',
        back: { href: '07.html', label: '第 7 關 壟斷性競爭與市場規模' },
        options: [
          { en: 'increase; price; decrease', zh: '增加；價格；下降', why: '廠商越多，競爭越激烈，每一家能訂的價格越低。投影片的式子是 P = c + 1/(bn)，n 變大，P 變小。', correct: true },
          { en: 'increase; price; increase', zh: '增加；價格；上升', why: '方向反了。競爭者變多，價格不會上升。' },
          { en: 'decrease; markup; decrease', zh: '減少；加成；下降', why: '廠商變少，競爭變弱，加成（價格減掉邊際成本，也就是 1/(bn)）會變大，不是變小。' },
          { en: 'increase; markup; increase', zh: '增加；加成；上升', why: '廠商變多，加成會被競爭壓低，是下降。' },
          { en: 'increase; marginal cost; decrease', zh: '增加；邊際成本；下降', why: '這個模型裡的邊際成本 c 是固定的常數，不會隨廠商數目改變。' }
        ],
        explain: '記住投影片的 PP 曲線：P = c + 1/(bn)。n 增加，價格和加成都下降，邊際成本不變。老師練習題 Ch8 第 3 題是同一個題幹，那一題的正解寫成 increase; average price; decrease，在 D；這份考卷改了選項，正解變成 A。'
      },
      {
        id: 'f25-mc14', kind: 'exam', source: '2025 期末考第 14 題', twist: 'Ch8',
        ch: 8, stop: '10', topic: '水平和垂直 FDI', from: '投影片的結論', slide: '8-49、8-50',
        en: 'A firm\'s foreign direct investment decisions are, in the case of horizontal FDI, strongly influenced by ________ and, in the case of vertical FDI, strongly influenced by _______',
        zh: '廠商的對外直接投資決策，如果是水平 FDI，主要受 ________ 影響；如果是垂直 FDI，主要受 _______ 影響。',
        back: { href: '10.html', label: '第 10 關 垂直與水平對外直接投資' },
        options: [
          { en: 'production costs; trade costs.', zh: '生產成本；貿易成本。', why: '兩個詞都對，順序反了。' },
          { en: 'labor costs; trade costs.', zh: '勞動成本；貿易成本。', why: '貿易成本是水平 FDI 的考量，這裡卻放在垂直 FDI 那一格。' },
          { en: 'materials costs; labor costs.', zh: '原料成本；勞動成本。', why: '兩格都沒有提到貿易成本，水平 FDI 最重要的因素不見了。' },
          { en: 'production costs; materials costs.', zh: '生產成本；原料成本。', why: '第一格應該是貿易成本。垂直 FDI 看的是各國生產成本的差異，不是只看原料。' },
          { en: 'trade costs; production costs.', zh: '貿易成本；生產成本。', why: '水平 FDI 是把整個生產流程複製到靠近客戶的地方，為的是省下貿易和運輸成本。垂直 FDI 是把其中一段搬出去，看的是各國生產成本的差異。', correct: true }
        ],
        explain: 'horizontal 是整套複製到客戶附近，對應 trade costs；vertical 是切一段出去，對應 production costs。只有 A 和 E 用對了兩個詞，差別在順序，所以要對準題目：先問 horizontal，再問 vertical。老師在投影片上寫的例子：水平 FDI 是整廠移出（康師傅），垂直 FDI 是部份移出（Apple）。'
      },
      {
        id: 'f25-mc15', kind: 'exam', source: '2025 期末考第 15 題', twist: 'Ch8',
        ch: 8, stop: '10', topic: '外包', from: '練習題 Ch8 第 15 題', slide: '8-56', ex: { ch: 8, q: 15 },
        en: 'Foreign outsourcing is',
        zh: '國外外包是',
        back: { href: '10.html', label: '第 10 關 垂直與水平對外直接投資' },
        options: [
          { en: 'an example of internalization.', zh: '內部化的一個例子。', why: '剛好相反。internalization 是把生產留在自己公司裡面做；outsourcing 是交給別的公司做。' },
          { en: 'currently illegal in the U.S.', zh: '目前在美國是違法的。', why: '投影片沒有這種說法。它講的是廠商要自己做還是外包的選擇。' },
          { en: 'the transfer of operations to foreign contractors.', zh: '把業務移轉給外國的承包商。', why: '和一家獨立的外國廠商簽約，請它在當地生產。重點是 contractor：對方不是自己的子公司。', correct: true },
          { en: 'the substitution of immigration for foreign direct investment.', zh: '用移民來取代對外直接投資。', why: '外包和移民無關。' }
        ],
        explain: 'outsourcing 和 FDI 的差別在誰來做：FDI 是自己在國外設廠或買下公司，outsourcing 是和獨立的外國廠商簽約。投影片把這個選擇叫 internalization decision。老師練習題 Ch8 第 15 題是同一題，原本有 5 個選項，這份考卷拿掉一個。'
      },
      {
        id: 'f25-mc16', kind: 'exam', source: '2025 期末考第 16 題', twist: 'Ch10',
        ch: 10, stop: '16', topic: '支持自由貿易的理由', from: '投影片的五個理由，問哪一個不是', slide: '10-4 到 10-11、10-22',
        en: 'Which of the following is not the case for free trade?',
        zh: '下列哪一個不是支持自由貿易的理由？',
        back: { href: '16.html', label: '第 16 關 自由貿易的效率論點' },
        options: [
          { en: 'Allow firms or industry to take advantage of economies of scale.', zh: '讓廠商或產業能利用規模經濟。', why: '是支持的理由。受保護的市場會吸引太多廠商進來，每一家的生產規模都變得沒有效率。' },
          { en: 'Avoid the loss of resources through rent seeking.', zh: '避免資源浪費在競租上。', why: '是支持的理由。有配額，就會有人花時間和資源去爭取配額權和它帶來的利潤。' },
          { en: 'Provide dynamic benefits.', zh: '提供動態的利益。', why: '是支持的理由。自由貿易帶來競爭，也帶來更多學習和創新的機會。' },
          { en: 'The second best theory.', zh: '次佳理論。', why: '這是反對自由貿易那一邊的論點：國內有市場失靈的時候，在另一個市場用政策介入，可能反而提高福利。', correct: true },
          { en: 'The political argument says that it is the best feasible political policy.', zh: '政治論點：它是政治上可行的最好政策。', why: '是支持的理由。任何偏離自由貿易的政策，都很容易被政治團體操縱。' }
        ],
        explain: '投影片列了五個支持自由貿易的理由：效率、規模經濟、競爭和創新帶來的動態利益、避免競租、政治論點。A、B、C、E 是後面四個。次佳理論出現在 The Cases Against Free Trade 那一段。題幹的 the case for free trade 意思是支持自由貿易的理由。'
      },
      {
        id: 'f25-mc17', kind: 'exam', source: '2025 期末考第 17 題', twist: 'Ch11',
        ch: 11, stop: '22', topic: '幼稚產業論的問題', from: '投影片的三個問題，問哪一個不是', slide: '11-8',
        en: 'Which of the following is NOT a common problem with the infant industry argument for protection?',
        zh: '下列哪一個不是幼稚產業保護論常見的問題？',
        back: { href: '22.html', label: '第 22 關 幼稚產業保護的條件' },
        options: [
          { en: 'Protection may cause the new industries to become uncompetitive.', zh: '保護可能讓新產業變得沒有競爭力。', why: '是投影片列的問題：有了保護，幼稚產業可能永遠長不大，也不會變得有競爭力。' },
          { en: 'Government intervention is unnecessary unless a market failure prevents private investment.', zh: '除非市場失靈讓民間不投資，否則政府不需要介入。', why: '是投影片列的問題：沒有市場失靈擋住民間投資，就沒有政府介入的理由。' },
          { en: 'Providing temporary trade protection may be wasteful if the industry will have a comparative advantage in the future.', zh: '如果這個產業未來才會有比較優勢，現在就給暫時的貿易保護可能是浪費。', why: '是投影片列的問題：現在就去扶植未來才有比較優勢的產業，可能是浪費。' },
          { en: 'High tariffs guarantee that infant industries will eventually "grow up" and become competitive.', zh: '高關稅保證幼稚產業最後會「長大」並變得有競爭力。', why: '這一句不是問題，而且說反了。投影片說的是受保護的產業 may never grow up，沒有什麼保證。', correct: true }
        ],
        explain: '投影片列了三個問題：太早保護是浪費（C）、可能永遠長不大（A）、沒有市場失靈就不需要政府介入（B）。D 用了同樣的 grow up，卻把 may never 換成 guarantee，變成一句替保護說好話、而且不成立的話。'
      },
      {
        id: 'f25-mc18', kind: 'exam', source: '2025 期末考第 18 題', twist: 'Ch11',
        ch: 11, stop: '24', topic: '貿易自由化的證據', from: '投影片的句子改一個字，問哪一個不是', slide: '11-17、11-18',
        en: 'Which of the following is not the evidence that the trade liberalization promoted development is mixed?',
        zh: '貿易自由化有沒有促進發展，證據並不一致。下列哪一個不是這方面的證據？',
        back: { href: '24.html', label: '第 24 關 進口替代的結果' },
        options: [
          { en: 'Some countries have grown rapidly since liberalizing trade in the 1980s, while some countries have been slower since trade liberalization than they were during import-substituting industrialization.', zh: '有些國家在 1980 年代貿易自由化之後成長得很快，有些國家自由化之後的成長反而比進口替代工業化時期慢。', why: '投影片有：印度這些國家自由化之後成長很快，巴西和其他拉丁美洲國家卻比進口替代時期慢。有快有慢，所以說證據不一致。' },
          { en: 'In some countries, unstable macroeconomic policies and financial crises slowed growth after liberalization.', zh: '有些國家因為總體經濟政策不穩定和金融危機，自由化之後成長變慢。', why: '投影片有：成長變慢，也和不穩定的總體經濟政策、金融危機有關，不能全算在自由化頭上。' },
          { en: 'In some cases, it is unclear whether growth was caused by trade liberalization or by other reforms such as improvements in education or investment.', zh: '有些情況下，分不清成長是貿易自由化造成的，還是教育、投資改善這些其他改革造成的。', why: '投影片說，自由化對成長到底貢獻了多少並不清楚（unclear）。這個選項講的是同一件事。' },
          { en: 'Some economists also argue that trade liberalization has contributed to income equality.', zh: '有些經濟學家也主張，貿易自由化促成了所得平等。', why: '投影片的原句是 income inequality（所得不平等）。這裡少了 in，意思整個反過來，所以它不是投影片列的證據。', correct: true }
        ],
        explain: '四個選項都是從投影片 Has trade liberalization promoted development? The evidence is mixed. 那兩頁改寫的，只有 D 被動了一個字：inequality 變成 equality。這種題目要一個字一個字讀。'
      },
      {
        id: 'f25-mc19', kind: 'exam', source: '2025 期末考第 19 題', twist: 'Ch12',
        ch: 12, stop: '27', topic: '策略性貿易政策', from: '投影片的定義', slide: '12-12、12-18',
        en: 'Which of the following statements describes a strategic trade policy?',
        zh: '下列哪一個敘述是在描述策略性貿易政策？',
        back: { href: '27.html', label: '第 27 關 策略性貿易政策' },
        options: [
          { en: 'A policy in which the government removes all tariffs and allows markets to function without intervention.', zh: '政府取消所有關稅，讓市場在沒有干預的情況下運作的政策。', why: '這是自由貿易，政府不介入。策略性貿易政策剛好相反，是政府主動介入。' },
          { en: 'A policy that aims to shift excess profits from foreign firms to domestic firms in industries with imperfect competition, often by using targeted subsidies.', zh: '在不完全競爭的產業裡，把超額利潤從外國廠商移轉到本國廠商的政策，常用的方法是針對性的補貼。', why: '三個關鍵字都在：imperfect competition、excess profits、subsidies。', correct: true },
          { en: 'A policy requiring firms to meet strict environmental and labor standards before exporting.', zh: '要求廠商在出口前達到嚴格的環境和勞動標準的政策。', why: '這是環境標準和勞動標準的議題，在 Ch12 的後半段，和搶超額利潤無關。' },
          { en: 'A policy that promotes free trade by eliminating all export subsidies and import quotas.', zh: '取消所有出口補貼和進口配額來促進自由貿易的政策。', why: '策略性貿易政策靠的就是補貼，這個選項卻是要取消補貼。' }
        ],
        explain: '投影片的兩句話合起來就是答案：不完全競爭的產業有超額利潤，政府的補貼可以把它從外國廠商移到本國廠商；這種讓本國廠商取得策略優勢的政策，叫 strategic trade policy。投影片的例子是 Boeing 和 Airbus。'
      },
      {
        id: 'f25-mc20', kind: 'exam', source: '2025 期末考第 20 題', twist: 'Ch12',
        ch: 12, stop: '29', topic: '污染避難所', from: '投影片整句當題幹', slide: '12-32',
        en: 'A place where an economic activity that is subject to strict environmental controls in some countries is moved to (sold to) other countries with less strict regulation is ______',
        zh: '某種經濟活動在一些國家受到嚴格的環境管制，於是被移到（賣到）管制比較寬鬆的其他國家。這樣的地方叫做 ______',
        back: { href: '29.html', label: '第 29 關 貿易與勞動標準' },
        options: [
          { en: 'Pollution haven.', zh: '污染避難所。', why: '題幹整句就是投影片對 pollution haven 的定義。老師在投影片上寫的中文是「污染避難所」。', correct: true },
          { en: 'Pollution Halo.', zh: '污染光環。', why: '投影片沒有這個詞。它一般用來指相反的說法：外資把比較乾淨的技術帶進當地。' },
          { en: 'Carbon leakage.', zh: '碳洩漏。', why: '投影片沒有這個詞。它一般用來指一國管制碳排放之後，排放量跑到別的國家去，說的是一種現象，不是題幹問的 a place。' },
          { en: 'Environmental free-rider zone.', zh: '環境搭便車區。', why: '湊數的名詞，投影片沒有這個說法。' }
        ],
        explain: '題幹開頭是 A place where，問的是一個「地方」的名稱，而且整句和投影片的定義一樣。haven（避難所）和 heaven（天堂）拼法很像，不要看錯。投影片還補了一句：和沒有國際貿易時本來就有的污染相比，pollution haven 的影響並不大。'
      }
    ]
  };

  /* ───────── 啟用 ───────── */
  fig1();
  fig2();
  fig3();
  fig4();
  fig5();
  fig6();
  fig7();
  index20();

  var saved = GM.Store.stop(QUIZ.stop);
  GM.gate(QUIZ);
  if (saved && saved.cleared) {
    var gateTitle = $('#gate h3');
    if (gateTitle) gateTitle.textContent = '這 20 題你已經全部答對過';
  }
})();
