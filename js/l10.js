/* 第 10 關：垂直與水平 FDI（Ch8 圈題第 14 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var num = GM.num;

  /* ───── 圖 1：持股比例與流出／流入 ───── */
  (function fig1() {
    var box = $('#f1-own'), input = $('#f1-p');
    if (!box || !input) return;
    var view = 'tw';
    var fill = $('#f1-fill'), out = $('#f1-po');
    var kind = $('#f1-kind'), kindP = $('#f1-kind-p'), kindCard = $('#f1-kind-card');
    var dirH = $('#f1-dir-h'), dir = $('#f1-dir'), dirP = $('#f1-dir-p');

    function paint() {
      var p = +input.value;
      var fdi = p >= 10;
      var tw = view === 'tw';
      box.classList.toggle('is-fdi', fdi);
      fill.style.setProperty('--w', p + '%');
      out.textContent = p + '%';
      kindCard.classList.toggle('card--box', fdi);
      kind.textContent = fdi ? 'FDI' : '資產投資';
      kindP.textContent = fdi
        ? '持股 ' + p + '%，跨過 10%，台灣公司可以直接控制這家美國公司，兩家合起來是跨國企業。'
        : '持股 ' + p + '%，還不到 10%，台灣公司只是股東，控制不了這家美國公司。';
      dirH.textContent = tw ? '從台灣看，錢是' : '從美國看，錢是';
      dir.textContent = tw ? '流出' : '流入';
      dirP.textContent = fdi ? (tw ? 'FDI outflows' : 'FDI inflows') : 'portfolio investment, not FDI';
    }

    GM.range(input, paint);
    GM.segment($('#f1-view'), function (b) { view = b.dataset.v; paint(); });
  })();

  /* ───── 圖 2：生產鏈怎麼擺 ───── */
  (function fig2() {
    var map = $('#f2-map');
    if (!map) return;
    var MODES = {
      exp: {
        home: ['is-on', 'is-on', 'is-on'], abroad: ['is-none', 'is-none', 'is-none'],
        fn: '美國<small>大市場、工資高</small>', hc: '台灣的顧客', fc: '美國的顧客',
        ship: '成品筆電', flow: true, n: 0, why: '還沒出國', name: 'Export',
        note: '還沒有 FDI。所有生產都在台灣，做好的筆電付運費、關稅運到美國賣。', go: false
      },
      hor: {
        home: ['is-on', 'is-on', 'is-on'], abroad: ['is-none', 'is-new', 'is-new'],
        fn: '美國<small>大市場、工資高</small>', hc: '台灣的顧客', fc: '美國的顧客',
        ship: '幾乎不用運', flow: false, n: 2, why: '靠近顧客', name: 'Horizontal FDI',
        note: '美國子公司把台灣工廠做的事<b>整套複製</b>一份：零件和組裝都在美國做，做好就賣給美國人，省下運費和關稅。台灣的工廠照樣替台灣的顧客生產。', go: true
      },
      ver: {
        home: ['is-on', 'is-on', 'is-gone'], abroad: ['is-none', 'is-none', 'is-new'],
        fn: '越南<small>工資低</small>', hc: '台灣只做設計和零件', fc: '組好的筆電賣到各地',
        ship: '零件', flow: true, n: 1, why: '省生產成本', name: 'Vertical FDI',
        note: '生產鏈被<b>切開</b>：台灣做零件，運到越南組裝。越南子公司只做其中一段，為的是那裡比較便宜的人工。', go: true
      }
    };
    var hs = [$('#f2-h1'), $('#f2-h2'), $('#f2-h3')];
    var fs = [$('#f2-f1'), $('#f2-f2'), $('#f2-f3')];

    function set(k) {
      var m = MODES[k];
      hs.forEach(function (e, i) { e.className = 'l10-st ' + m.home[i]; });
      fs.forEach(function (e, i) { e.className = 'l10-st ' + m.abroad[i]; });
      $('#f2-fn').innerHTML = m.fn;
      $('#f2-hc').textContent = m.hc;
      $('#f2-fc').textContent = m.fc;
      $('#f2-ship').textContent = m.ship;
      $('#f2-flow').classList.toggle('is-none', !m.flow);
      $('#f2-n').innerHTML = m.n + '<small>段</small>';
      $('#f2-why').textContent = m.why;
      $('#f2-name').textContent = m.name;
      $('#f2-note').innerHTML = m.note;
    }
    GM.segment($('#f2-mode'), function (b) { set(b.dataset.v); });
    set('ver');
  })();

  /* ───── 圖 3：出口還是設廠 ───── */
  (function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var Q = 30, t = 40, F = 2000, YMAX = 4000;
    var p = GM.plot(host, {
      x: [0, 100], y: [0, YMAX],
      xLabel: '國外銷量 Q（萬台）', yLabel: '多付的成本（萬元）',
      xTicks: [20, 40, 60, 80, 100], xTicksCompact: [50, 100],
      yTicks: [1000, 2000, 3000, 4000], yTicksCompact: [2000, 4000],
      aria: function () { return '出口多付的貿易成本是一條從原點往右上的直線，設廠的固定成本是一條平線，兩線在國外銷量 ' + num(F / t) + ' 萬台交叉'; },
      onDrag: function (x) {
        var v = Math.max(5, Math.min(100, Math.round(x / 5) * 5));
        if (v !== Q && rq) rq.set(v);
      },
      draw: function (c) {
        var qs = F / t;
        c.line(0, F, 100, F, 'p-s');
        c.line(0, 0, 100, 100 * t, 'p-main');
        var top = Math.min(YMAX, Math.max(t * Q, F));
        c.vguide(Q, top);
        if (qs <= 100) {
          c.dot(qs, F, 'p-dot--fill');
          var right = qs > 62;
          c.label(qs, F, '門檻 ' + num(qs) + ' 萬台', { dx: right ? -12 : 12, dy: 30, anchor: right ? 'end' : 'start', cls: 'p-lab--box' });
        }
        if (t * Q <= YMAX) c.dot(Q, t * Q);
        c.dot(Q, F, 'p-dot--hull');
      }
    });

    var tq = $('#f3-tq'), fv = $('#f3-fv'), th = $('#f3-th'), pick = $('#f3-pick');
    function paint() {
      var cost = t * Q, qs = F / t;
      tq.innerHTML = num(cost) + '<small>萬元</small>';
      fv.innerHTML = num(F) + '<small>萬元</small>';
      th.innerHTML = num(qs) + '<small>萬台</small>';
      pick.textContent = cost < F ? '出口' : (cost > F ? '設廠 FDI' : '兩種一樣');
      if (p) p.redraw();
    }
    var rq = GM.range('#f3-q', function (v) { Q = v; $('#f3-qo').innerHTML = v + '<small>萬台</small>'; paint(); });
    GM.range('#f3-t', function (v) { t = v; $('#f3-to').innerHTML = v + '<small>元</small>'; paint(); });
    GM.range('#f3-f', function (v) { F = v; $('#f3-fo').innerHTML = num(v) + '<small>萬元</small>'; paint(); });
  })();

  /* ───── 圖 4：在哪裡做 × 誰來做 ───── */
  (function fig4() {
    var quad = $('#f4-quad'), outEl = $('#f4-out');
    if (!quad || !outEl) return;
    var CELLS = {
      hi: { h: '國內自己做', en: 'In-house', p: '生產留在國內，也留在自己公司裡。沒有到國外去，也沒有交給別人，是最原本的做法。', tags: ['不是 FDI', '不是外包'] },
      ho: { h: '請國內的代工廠做', en: '', p: '交給國內另一家獨立的公司代工。交給別人做了，但地點還在國內，不是這一章說的國外外包。', tags: ['不是 FDI', '不是國外外包'] },
      fi: { h: '在國外開子公司做', en: 'Foreign direct investment', p: '在國外擁有並控制自己的子公司，由子公司生產。地點在國外，但生產還是留在自己公司裡，所以屬於內部化。水平、垂直 FDI 都在這一格。', tags: ['FDI', '內部化 internalization', '跨國企業 MNC'] },
      fo: { h: '和外國的獨立廠商簽約', en: 'Foreign outsourcing / offshoring', p: '和外國一家獨立的廠商簽約，請它生產。地點在國外，但交給別人做，公司不擁有那家廠商，所以既不是內部化，也不是 FDI。練習題第 15 題的正解 the transfer of operations to foreign contractors 說的就是這一格。', tags: ['外包', '不是 FDI', '不是內部化'] }
    };
    function show(k) {
      var c = CELLS[k];
      outEl.innerHTML = '<h5>' + c.h + (c.en ? '<span lang="en">' + c.en + '</span>' : '') + '</h5><p>' + c.p + '</p>' +
        '<div class="l10-quad__tags">' + c.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>';
    }
    GM.segment(quad, function (b) { show(b.dataset.v); });
    show('fo');
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var whole = s.what === 'production';
      var ver = s.kind === 'vertical';
      var prod = s.why === 'production cost differences';
      if (!whole && ver && prod) return { ok: true, text: '只複製生產流程的一部分，生產鏈被切開，是 vertical FDI；搬過去是因為那一段在外國做比較便宜，所以主要由生產成本差異驅動。前半句就是圈題的正解。' };
      if (whole && !ver && !prod) return { ok: true, text: '整個生產都複製一份，是 horizontal FDI；目的是靠近顧客、省下運費和關稅，所以貿易成本比生產成本差異重要得多。前半句是練習題第 13 題的正解。' };
      if (!whole && ver && !prod) return { ok: false, text: '前半句對：只複製一部分是 vertical。錯在最後：vertical 主要看的是生產成本差異，看貿易成本的是 horizontal。2025 期末考第 14 題考的就是這個配對。' };
      if (whole && !ver && prod) return { ok: false, text: '前半句對：複製整個生產是 horizontal。錯在最後：horizontal 是為了靠近顧客，貿易和運輸成本比生產成本差異重要得多。' };
      if (!whole && !ver) return { ok: false, text: '只複製 elements of a production process，代表生產鏈被切開，是 vertical，不是 horizontal。這是圈題最容易選錯的選項：看到 replicates 就選 horizontal。' + (prod ? '後半句的生產成本差異倒是 vertical 的正確原因。' : '後半句的貿易成本也是 horizontal 的原因，不是這句前半說的情況。') };
      return { ok: false, text: '複製整個 production，是整套搬過去，屬於 horizontal，不是 vertical。' + (prod ? '後半句的生產成本差異是 vertical 的原因，和前半句的整套複製配不起來。' : '後半句的貿易成本也是 horizontal 的原因。') };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '10',
    code: 'CH08 Q14',
    questions: [
      {
        id: 'ch8-ex14', kind: 'circled', source: '老師圈題 Ch8 第 14 題',
        en: 'When a multinational affiliate replicates elements of a production process in a foreign country it is called ________ foreign direct investment.',
        zh: '跨國企業的子公司在外國複製生產流程的某些部分，這叫做 ________ 對外直接投資。',
        back: { href: '#a2', label: 'A2 整套複製，還是切一段出去' },
        options: [
          { en: 'horizontal', zh: '水平', why: 'horizontal 是把<b>整個</b>生產流程複製一份。題目只複製 <span lang="en">elements</span>，不是整套。看到 replicates 就選這個，正是這題的陷阱。' },
          { en: 'transitional', zh: '過渡的', why: '課本沒有這種 FDI 分類，是湊數的字。' },
          { en: 'vertical', zh: '垂直', why: '只把生產流程的一部分搬到外國，生產鏈被切開，就是 vertical FDI。', correct: true },
          { en: 'bisectional', zh: '二分的', why: '課本沒有這種 FDI 分類，是湊數的字。' },
          { en: 'direct', zh: '直接的', why: 'direct 是 foreign direct investment 名字裡本來就有的字，不是其中一種。' }
        ],
        explain: '先刪掉課本沒有的 transitional、bisectional 和名字本身的 direct，剩下 horizontal 和 vertical。關鍵是 <span lang="en">elements of</span>：只複製一部分是 vertical，整個複製才是 horizontal。'
      },
      {
        id: 'ch8-ex13', kind: 'ex', source: '老師練習題 Ch8 第 13 題', twist: '拿掉兩個字',
        en: 'When a multinational affiliate replicates production in a foreign country it is called ________ foreign direct investment.',
        zh: '跨國企業的子公司在外國複製生產，這叫做 ________ 對外直接投資。',
        back: { href: '#a2', label: 'A2 整套複製，還是切一段出去' },
        options: [
          { en: 'horizontal', zh: '水平', why: '複製的是整個生產，子公司做的事和母公司在國內做的一樣，就是 horizontal FDI。', correct: true },
          { en: 'vertical', zh: '垂直', why: 'vertical 是生產鏈被切開，只搬一部分。題目沒有 elements of，複製的是整個生產。' },
          { en: 'transitional', zh: '過渡的', why: '課本沒有這種 FDI 分類。' },
          { en: 'bisectional', zh: '二分的', why: '課本沒有這種 FDI 分類。' },
          { en: 'direct', zh: '直接的', why: 'direct 是 FDI 名字裡本來就有的字，不是其中一種。' }
        ],
        explain: '和圈題只差 <span lang="en">elements of a production process</span> 換成 <span lang="en">production</span>。整套複製是 horizontal，答案就從 vertical 翻成 horizontal。'
      },
      {
        id: 'f25-mc14', kind: 'exam', source: '2025 期末考第 14 題', twist: '換成問原因',
        en: "A firm's foreign direct investment decisions are, in the case of horizontal FDI, strongly influenced by ________ and, in the case of vertical FDI, strongly influenced by _______",
        zh: '廠商的對外直接投資決策，如果是水平 FDI，主要受 ________ 影響；如果是垂直 FDI，主要受 ________ 影響。',
        back: { href: '#b1', label: 'B1 水平看貿易成本，垂直看生產成本' },
        options: [
          { en: 'production costs; trade costs.', zh: '生產成本；貿易成本。', why: '兩個詞放反了。horizontal 是為了靠近顧客、省貿易成本；vertical 才是為了生產成本。' },
          { en: 'labor costs; trade costs.', zh: '勞動成本；貿易成本。', why: '勞動成本是生產成本的一部分，所以這個選項一樣是放反了。' },
          { en: 'materials costs; labor costs.', zh: '原料成本；勞動成本。', why: '兩格都是生產成本，沒有出現 horizontal 最重要的貿易成本。' },
          { en: 'production costs; materials costs.', zh: '生產成本；原料成本。', why: '兩格都在講生產成本，horizontal 那一格應該是貿易成本。' },
          { en: 'trade costs; production costs.', zh: '貿易成本；生產成本。', why: 'horizontal 在大市場旁邊設廠，省的是運費和關稅；vertical 把一段搬到便宜的地方，看的是生產成本差異。順序也對。', correct: true }
        ],
        explain: '先記動機：horizontal 為了靠近顧客，vertical 為了便宜。再看順序：題目先問 horizontal，再問 vertical，所以是 trade costs 在前、production costs 在後。'
      },
      {
        id: 'ch8-ex12', kind: 'ex', source: '老師練習題 Ch8 第 12 題', twist: '換一種分法',
        en: 'Consider the following two cases. In the first, a U.S. firm purchases 18% of a foreign firm. In the second, a U.S. firm builds a new production facility in a foreign country. Both are ________, with the first referred to as ________ and the second as ________.',
        zh: '考慮兩種情況。第一種，一家美國公司買下一家外國公司 18% 的股份；第二種，一家美國公司在外國蓋一座新的生產設施。兩者都是 ________，第一種叫做 ________，第二種叫做 ________。',
        back: { href: '#a3', label: 'A3 蓋新廠，還是買現成的' },
        options: [
          { en: 'foreign direct investment (FDI) outflows; greenfield; brownfield', zh: '對外直接投資（FDI）流出；新廠投資；跨國併購', why: '第一格對，但後兩格放反了：買現成公司的股權是 brownfield，蓋新廠才是 greenfield。' },
          { en: 'foreign direct investment (FDI) inflows; greenfield; brownfield', zh: '對外直接投資（FDI）流入；新廠投資；跨國併購', why: '兩個地方錯：美國公司把錢投到國外，對美國是流出不是流入；greenfield、brownfield 也放反了。' },
          { en: 'foreign direct investment (FDI) outflows; brownfield; greenfield', zh: '對外直接投資（FDI）流出；跨國併購；新廠投資', why: '18% 跨過 10% 的門檻，兩個都是 FDI，而且是美國的錢流出去。買現成公司的股權是 brownfield，蓋新工廠是 greenfield。', correct: true },
          { en: 'foreign direct investment (FDI) inflows; brownfield; greenfield', zh: '對外直接投資（FDI）流入；跨國併購；新廠投資', why: '後兩格對，但題目站在美國公司這一邊，錢是流出去，應該是 outflows。' },
          { en: 'foreign direct investment (FDI); inflows; outflows', zh: '對外直接投資（FDI）；流入；流出', why: '兩個案例都是美國公司投資國外，方向一樣，不會一個流入、一個流出。後兩格要填的是進入的方式。' }
        ],
        explain: '分三步判斷：持股 18% 超過 10%，算 FDI；美國公司投資國外，對美國是 outflows；買現成的是 brownfield，蓋新的是 greenfield。2025 期末考第 6 題是同一題，答案一樣是 C，只是選項混進了 horizontal、vertical。'
      },
      {
        id: 'ch8-ex15', kind: 'ex', source: '老師練習題 Ch8 第 15 題', twist: '換主角',
        en: 'Foreign outsourcing is',
        zh: '國外外包是',
        back: { href: '#b2', label: 'B2 自己做是 FDI，交給別人做是外包' },
        options: [
          { en: 'an example of internalization.', zh: '內部化的一個例子。', why: '剛好相反。內部化是把生產留在自己公司裡做，外包是交給另一家獨立的公司做。' },
          { en: 'an example of foreign direct investment.', zh: '對外直接投資的一個例子。', why: 'FDI 要擁有或控制國外的子公司。外包只是和獨立的廠商簽約，公司不擁有它。' },
          { en: 'the transfer of operations to foreign contractors.', zh: '把營運交給外國的承包商。', why: '外包就是和外國一家獨立的廠商簽約，請它代為生產。contractors 就是簽約代工的那一方。', correct: true },
          { en: 'currently illegal in the U.S.', zh: '目前在美國是違法的。', why: '課本把外包當成一般的企業決策來分析，沒有說它違法。' },
          { en: 'the substitution of immigration for foreign direct investment.', zh: '用移民取代對外直接投資。', why: '外包和移民無關，是湊數的選項。' }
        ],
        explain: '抓住兩個決定：在哪裡做、誰來做。外包是「國外 + 別人做」，所以不是 internalization，也不是 FDI。2025 期末考第 15 題是同一題，只少了 FDI 那個選項，答案一樣是 C。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
