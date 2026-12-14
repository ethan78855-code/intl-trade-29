/* 第 20 關：囚犯困境與貿易談判（Ch10 圈題第 15 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;

  /* ───── 圖 1：日本怎麼選，美國都是保護多拿（課本 Table 10-3） ───── */
  (function fig1() {
    var fig = $('#fig1');
    if (!fig) return;
    var U = [[10, -10], [20, -5]];             /* U[美國的選擇][日本的選擇]，0 = 自由貿易，1 = 保護 */
    var cells = $$('#f1-mini td[data-c]');
    var note = $('#f1-note');
    var b = GM.bars('#f1-bars', { signed: true, digits: 0 });

    function set(c) {
      cells.forEach(function (td) {
        var on = +td.dataset.c === c;
        td.classList.toggle('is-on', on);
        td.classList.toggle('is-best', on && +td.dataset.r === 1);
      });
      var ft = U[0][c], pr = U[1][c];
      b.set([
        { label: '美國：開放', note: c === 0 ? '兩國都開放' : '只有美國開放', value: ft },
        { label: '美國：保護', note: c === 0 ? '只有美國保護' : '兩國都保護', value: pr, total: true }
      ], 20);
      note.textContent = c === 0
        ? '日本選自由貿易時，美國保護拿 20，比自由貿易的 10 多 10。'
        : '日本選保護時，美國保護拿 −5，比自由貿易的 −10 少虧 5。';
    }
    GM.segment($('#f1-seg'), function (btn) { set(+btn.dataset.v); });
    set(0);
  })();

  /* ───── 圖 2：有約束力的協定（違約代價 15 是說明用的例子） ───── */
  (function fig2() {
    var host = $('#f2-pay');
    if (!host) return;
    function cells(p) {
      return [
        [[10, 10], [-10, 20 - p]],
        [[20 - p, -10], [-5 - p, -5 - p]]
      ];
    }
    var names = ['自由貿易', '保護'];
    var pf = GM.payoff(host, { rowName: '美國', colName: '日本', rows: names, cols: names, cells: cells(0), nashLabel: '均衡' });

    function paint(p) {
      var cs = cells(p);
      pf.set(cs);
      var n = pf.nash();
      var eq = n.length === 1
        ? (n[0][0] === n[0][1] ? '都' + names[n[0][0]] : '美國' + names[n[0][0]] + '，日本' + names[n[0][1]])
        : '不只一個';
      var sum = n.length === 1 ? cs[n[0][0]][n[0][1]][0] + cs[n[0][0]][n[0][1]][1] : null;
      $('#f2-pen').textContent = GM.num(p);
      $('#f2-sum').textContent = sum === null ? '無法判斷' :GM.num(sum);
      $('#f2-eq').textContent = eq;
    }
    GM.segment($('#f2-seg'), function (btn) { paint(+btn.dataset.v); });
    paint(0);
  })();

  /* ───── 圖 3：從 GATT 到 WTO 的時間軸 ───── */
  (function fig3() {
    var host = $('#f3-chart');
    if (!host) return;
    var years = ['1930', '1944', '1947', '1994', '1995', '2001'];
    var names = ['Smoot-Hawley', '改走談判', 'GATT', 'Uruguay Round', 'WTO', 'Doha Round'];
    var cur = 0, mq = window.matchMedia('(max-width: 560px)');

    function draw() {
      var compact = mq.matches;
      var W = compact ? 360 : 640, H = compact ? 112 : 108;
      var L = compact ? 30 : 48, R = compact ? 30 : 48;
      var y = compact ? 56 : 54;
      var gap = (W - L - R) / (years.length - 1);
      var X = function (i) { return L + i * gap; };
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="時間軸：1930 Smoot-Hawley、1944 改走談判、1947 GATT、1994 烏拉圭回合、1995 WTO、2001 杜哈回合">';
      s += '<line class="tl-base" x1="' + X(0) + '" x2="' + X(years.length - 1) + '" y1="' + y + '" y2="' + y + '"/>';
      if (cur > 0) s += '<line class="tl-done" x1="' + X(0) + '" x2="' + X(cur) + '" y1="' + y + '" y2="' + y + '"/>';
      years.forEach(function (yr, i) {
        var cls = i === cur ? ' is-on' : (i < cur ? ' is-past' : '');
        s += '<circle class="tl-dot' + cls + '" cx="' + X(i) + '" cy="' + y + '" r="' + (i === cur ? 11 : 8) + '"/>';
        s += '<text class="tl-year' + (i === cur ? ' is-on' : '') + '" x="' + X(i) + '" y="' + (y + 38) + '" text-anchor="middle">' + yr + '</text>';
      });
      var anchor = cur === 0 ? 'start' : (cur === years.length - 1 ? 'end' : 'middle');
      var nx = cur === 0 ? X(0) - 12 : (cur === years.length - 1 ? X(cur) + 12 : X(cur));
      s += '<text class="tl-name" x="' + nx + '" y="' + (y - 24) + '" text-anchor="' + anchor + '">' + names[cur] + '</text>';
      s += '</svg>';
      host.innerHTML = s;
    }
    GM.steps('#fig3', { onStep: function (i) { cur = i; draw(); } });
    if (mq.addEventListener) mq.addEventListener('change', draw);
    else if (mq.addListener) mq.addListener(draw);
    draw();
  })();

  /* ───── 圖 4：貿易創造或貿易轉向（說明用的例子） ───── */
  (function fig4() {
    var box = $('#f4-tbl');
    if (!box) return;
    var src = [
      { id: 'H', name: '本國生產', cost: 10 },
      { id: 'P', name: '會員國', cost: 7 },
      { id: 'W', name: '非會員國', cost: 6 }
    ];
    var label = { H: '本國生產', P: '會員國', W: '非會員國' };
    function price(s, t, after) {
      if (s.id === 'H') return s.cost;
      if (s.id === 'P') return after ? s.cost : s.cost + t;
      return s.cost + t;
    }
    function pick(t, after) {
      var best = null;
      src.forEach(function (s) { if (!best || price(s, t, after) < price(best, t, after)) best = s; });
      return best;
    }
    function paint(t) {
      var b0 = pick(t, false), b1 = pick(t, true);
      var rows = src.map(function (s) {
        var p0 = price(s, t, false), p1 = price(s, t, true);
        var tag0 = s.id === 'H' ? '' : '<small>' + GM.num(s.cost) + ' + 關稅 ' + GM.num(t) + '</small>';
        var tag1 = s.id === 'H' ? '' : (s.id === 'P' ? '<small>免關稅</small>' : '<small>' + GM.num(s.cost) + ' + 關稅 ' + GM.num(t) + '</small>');
        return '<tr><th scope="row">' + s.name + '</th>' +
          '<td>' + GM.num(s.cost) + '</td>' +
          '<td class="' + (s === b0 ? 'l20-pick' : '') + '">' + GM.num(p0) + tag0 + '</td>' +
          '<td class="' + (s === b1 ? 'l20-pick' : '') + '">' + GM.num(p1) + tag1 + '</td></tr>';
      }).join('');
      box.innerHTML = '<table><thead><tr><th scope="col"><span class="sr">供應來源</span></th><th scope="col">每單位<br>成本</th><th scope="col">簽約前<br>買家付</th><th scope="col">簽約後<br>買家付</th></tr></thead><tbody>' + rows + '</tbody></table>';

      $('#f4-to').textContent = GM.num(t);
      $('#f4-before').textContent = label[b0.id];
      $('#f4-after').textContent = label[b1.id];
      $('#f4-cost').textContent = GM.num(b0.cost) + ' → ' + GM.num(b1.cost);
      var eff = $('#f4-eff'), note = $('#f4-note');
      note.classList.remove('is-go', 'is-stop');
      if (b0 === b1) {
        eff.textContent = '沒有改變';
        note.textContent = '關稅只有 ' + GM.num(t) + '，非會員國含稅 ' + GM.num(6 + t) + ' 還是比免稅的會員國 7 便宜，簽約前後都向非會員國買。';
      } else if (b0.id === 'H') {
        eff.textContent = '貿易創造';
        note.classList.add('is-go');
        note.textContent = '簽約前，兩個外國含稅都比本國的 10 貴，只好自己做。簽約後會員國免稅只要 7，取代本國的高成本生產，國家每單位少花 3。';
      } else {
        eff.textContent = '貿易轉向';
        note.classList.add('is-stop');
        note.textContent = '簽約前向非會員國買，買家付 ' + GM.num(6 + t) + '，其中 ' + GM.num(t) + ' 是關稅、進了政府口袋，國家實際只付給外國 6。簽約後會員國免稅賣 7，買家每單位少付 ' + GM.num(6 + t - 7) + '，政府少收 ' + GM.num(t) + '，國家每單位實際多付 1。';
      }
    }
    GM.range('#f4-t', paint);
  })();

  /* ───── 圖 5：四個名詞的分類遊戲 ───── */
  GM.sorter('#f5-sort', {
    bins: [
      { id: 'pd', label: '囚犯困境' },
      { id: 'ca', label: '集體行動' },
      { id: 'rs', label: '尋租' },
      { id: 'tw', label: '貿易戰' }
    ],
    items: [
      { text: '各國單獨選保護比較好，但一起自由貿易更好', bin: 'pd', why: '這是 Table 10-3 的局面：個別理性、集體變糟，就是囚犯困境。' },
      { text: '美國對日本課關稅，日本也回頭對美國課關稅，兩國都在設限', bin: 'tw', why: '各國都在設貿易限制，這是貿易戰本身，也就是囚犯困境走到最後的結果。' },
      { text: '每個消費者因關稅多付的錢太少，不值得花時間出來反對', bin: 'ca', why: '每個消費者的好處太小，不值得花時間出來爭取。這是一國之內的集體行動問題（第 19 關）。' },
      { text: '廠商花時間和金錢打點，只為了拿到一張進口配額許可', bin: 'rs', why: '花資源去搶配額許可和它帶來的利潤，就是尋租。自由貿易可以避免這種浪費。' },
      { text: '兩國簽下有約束力的協定，才能一起避開保護的誘惑', bin: 'pd', why: '這是解開囚犯困境的方法，投影片在 Table 10-3 之後就講這一句。' },
    ]
  });

  /* ───── 圖 6：題目變形器（2025 期末考第 7 題） ───── */
  GM.morph('#fig6', {
    verdict: function (s) {
      var dom = s.from === 'high-cost domestic production';
      var lowMem = s.to === 'low-cost imports from other members';
      var creation = s.name === 'creation';
      if (dom && lowMem) {
        return creation
          ? { ok: true, text: '這就是 <span lang="en">trade creation</span> 的定義，2025 期末考第 7 題考的就是這一句。本國貴的生產被會員國便宜的進口取代，福利上升。' }
          : { ok: false, text: '本國高成本生產被會員國低成本進口取代，這是 <span lang="en">trade creation</span>，不是 diversion。diversion 被取代的是非會員國的進口。' };
      }
      if (!dom && !lowMem) {
        return creation
          ? { ok: false, text: '便宜的非會員國進口被比較貴的會員國進口取代，這是 <span lang="en">trade diversion</span>。creation 被取代的是本國的生產。' }
          : { ok: true, text: '這是 <span lang="en">trade diversion</span> 的定義：便宜的非會員國進口，被比較貴的會員國進口取代，國家福利下降。' };
      }
      if (dom && !lowMem) {
        return { ok: false, text: '本國高成本生產被會員國「高成本」進口取代，課本沒有這種說法。會員國的貨要比本國便宜，買家才會換；貿易創造的重點是換成 <span lang="en">low-cost imports from other members</span>。' };
      }
      return { ok: false, text: '非會員國的低成本進口換成會員國的「低成本」進口，兩邊都便宜，不是課本的定義。貿易轉向的關鍵是換成比較貴的 <span lang="en">high-cost imports from member nations</span>，福利才會下降。' + (creation ? '而且 creation 被取代的應該是本國的生產。' : '') };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '20',
    code: 'CH10 Q15',
    questions: [
      {
        id: 'ch10-ex15', kind: 'circled', source: '老師圈題 Ch10 第 15 題',
        en: "A game-theory explanation of the paradox that even though all countries would benefit if each chose free trade, in fact each tends to follow protectionist policies is",
        zh: '雖然各國都選自由貿易時大家都會受益，實際上每個國家卻傾向採取保護政策。用賽局理論解釋這個矛盾的是',
        back: { href: '#a2', label: 'A2 不管對方怎麼做，保護都比較划算' },
        options: [
          { en: 'trade war.', zh: '貿易戰。', why: '各國互相設限是囚犯困境走出來的「結果」，不是解釋它的賽局理論。' },
          { en: 'collective action.', zh: '集體行動。', why: '集體行動問題講的是一國之內：消費者的損失太分散，沒人出來反對。題目講的是國與國之間的賽局。' },
          { en: "prisoner's dilemma.", zh: '囚犯困境。', why: '不管對方怎麼做，各國選保護都比較好，所以都保護，結果比都自由貿易差。這正是 Table 10-3 的賽局。', correct: true },
          { en: 'benefit-cost analysis.', zh: '成本效益分析。', why: '這是比較好處和代價的一般方法，不是賽局，也解釋不了「各自理性、一起變差」。' },
          { en: 'rent seeking.', zh: '尋租。', why: '尋租是花資源去爭取配額許可和它的利潤，是自由貿易論點要避免的浪費，和國與國之間的賽局無關。' }
        ],
        explain: '關鍵字是 <span lang="en">game-theory</span> 加上「大家一起選 A 最好，卻各自選 B」。五個選項裡只有 <span lang="en">prisoner\'s dilemma</span> 是賽局的名字。'
      },
      {
        id: 'ch10-ex13', kind: 'ex', source: '老師練習題 Ch10 第 13 題', twist: '問成果',
        en: 'The General Agreement on Tariffs and Trade and the World Trade Organization have resulted in',
        zh: '關稅暨貿易總協定（GATT）和世界貿易組織（WTO）帶來了',
        back: { href: '#b1', label: 'B1 從 GATT 到 WTO' },
        options: [
          { en: 'the establishment of universal trade adjustment assistance policies.', zh: '建立普遍適用的貿易調整援助政策。', why: '貿易調整援助是一國自己幫助受進口衝擊者的國內政策，不是 GATT／WTO 談判的成果。' },
          { en: 'the establishment of the European Union.', zh: '成立歐盟。', why: '歐盟是投影片裡關稅同盟的例子，是少數國家之間的優惠貿易協定，不是 GATT／WTO 成立的。' },
          { en: 'the reciprocal trade clause.', zh: '互惠貿易條款。', why: '「你降我也降」的雙邊互惠減稅是 GATT 之前的做法，投影片說它沒有充分利用國際協調。GATT／WTO 的重點是多邊談判。' },
          { en: 'reductions in trade barriers via multilateral negotiations.', zh: '透過多邊談判降低貿易障礙。', why: '投影片說 1944 年以後關稅和貿易限制的下降，大多來自國際談判，GATT 和 WTO 就是多邊談判的架構。', correct: true },
          { en: 'the total protection of all intellectual property rights.', zh: '全面保護所有的智慧財產權。', why: 'WTO 的 TRIPS 協定確實涵蓋智慧財產權，但「全面保護所有」說得太滿，也不是 GATT 的成果。' }
        ],
        explain: 'GATT 和 WTO 做的事就是一句話：用多邊談判降低貿易障礙。關鍵字 <span lang="en">multilateral negotiations</span>。'
      },
      {
        id: 'ch10-ex03', kind: 'ex', source: '老師練習題 Ch10 第 3 題', twist: '問回合',
        en: 'The WTO was established by the ________ of multilateral trade negotiations.',
        zh: 'WTO 是由多邊貿易談判的 ________ 建立的。',
        back: { href: '#b1', label: 'B1 從 GATT 到 WTO' },
        options: [
          { en: 'Kennedy Round', zh: '甘迺迪回合', why: 'GATT 早期的一個談判回合（1960 年代，投影片沒有提），那時還沒有 WTO。' },
          { en: 'Tokyo Round', zh: '東京回合', why: '也是 GATT 時代的回合，在烏拉圭回合之前，沒有建立 WTO。' },
          { en: 'Uruguay Round', zh: '烏拉圭回合', why: '烏拉圭回合在 1994 年批准，隔年 1995 年 WTO 成立，WTO 就是這一回合談出來的。', correct: true },
          { en: 'Dillon Round', zh: '狄龍回合', why: 'GATT 早期的回合，比甘迺迪回合還早。' },
          { en: 'NAFTA Round', zh: 'NAFTA 回合', why: '沒有這個回合。NAFTA 是北美的自由貿易區，是優惠貿易協定的例子。' }
        ],
        explain: '記一條線：GATT 1947 → 烏拉圭回合 1994 批准 → WTO 1995。之後的新回合是 2001 年的杜哈回合，還沒談出協定。'
      },
      {
        id: 'ch10-ex05', kind: 'ex', source: '老師練習題 Ch10 第 5 題', twist: '問機構',
        en: 'Which organization determines procedures for the settlement of international trade disputes?',
        zh: '哪一個組織訂定國際貿易爭端的解決程序？',
        back: { href: '#b1', label: 'B1 從 GATT 到 WTO' },
        options: [
          { en: 'World Bank', zh: '世界銀行', why: '世界銀行做的是開發貸款，不處理貿易糾紛。' },
          { en: 'World Trade Organization', zh: '世界貿易組織', why: 'WTO 有正式的爭端解決程序：專家小組裁決，不服從的國家可能被允許其他國家對它的出口設限。', correct: true },
          { en: 'International Monetary Organization', zh: '國際貨幣組織', why: '名字是湊的。真實的機構叫國際貨幣基金（IMF），管國際金融，不管貿易糾紛。' },
          { en: 'International Bank for Reconstruction and Development', zh: '國際復興開發銀行', why: '這是世界銀行體系的一部分，一樣是做貸款的。' },
          { en: 'The League of Nations', zh: '國際聯盟', why: '二次大戰前的國際組織，早已不存在，和貿易爭端無關。' }
        ],
        explain: '看到 <span lang="en">dispute settlement</span> 就是 WTO。這也是 WTO 比 GATT 多出來的「警察」功能。'
      },
      {
        id: 'ch10-ex14', kind: 'ex', source: '老師練習題 Ch10 第 14 題', twist: '問範圍',
        en: 'An issue never confronted effectively by GATT, but considered an important issue for WTO is that of',
        zh: '一個 GATT 從來沒有有效處理、卻被視為 WTO 重要議題的是',
        back: { href: '#b1', label: 'B1 從 GATT 到 WTO' },
        options: [
          { en: 'the promotion of freer World trade.', zh: '促進更自由的世界貿易。', why: '這是 GATT 一開始就在做的事，不是 GATT 沒處理的。' },
          { en: 'the promotion of freer World commodity trade.', zh: '促進更自由的世界商品貿易。', why: '商品貿易正是 GATT 管的範圍（GATT covers trade in goods）。' },
          { en: 'the promotion of freer World services trade.', zh: '促進更自由的世界服務貿易。', why: '服務貿易由 WTO 底下的 GATS 處理，1995 年才上路，是 GATT 時代沒有有效處理的。', correct: true },
          { en: 'the lowering of tariff rates.', zh: '降低關稅。', why: '多邊談判降關稅是 GATT 的老本行。' },
          { en: 'the liberalization of trade.', zh: '貿易自由化。', why: '和 A 一樣籠統，GATT 本來就在推動。' }
        ],
        explain: 'GATT 管商品，WTO 多管了服務（GATS）和智慧財產（TRIPS）。題目問「GATT 沒做、WTO 才做」，從這兩個裡找。'
      },
      {
        id: 'f25-mc07', kind: 'exam', source: '2025 期末考第 7 題', twist: '換主題',
        en: 'Based on the welfare effects of a preferential trading agreement (PTA), the statement that when high-cost domestic production is replaced by low-cost imports from other members is ______',
        zh: '根據優惠貿易協定（PTA）的福利效果，「本國高成本的生產被其他會員國的低成本進口取代」這個敘述是 ______',
        back: { href: '#b2', label: 'B2 優惠貿易協定：創造還是轉向' },
        options: [
          { en: 'Trade creation.', zh: '貿易創造。', why: '被取代的是本國高成本的生產，換成會員國便宜的進口，福利上升。這句幾乎就是投影片的原句。', correct: true },
          { en: 'Trade diversion.', zh: '貿易轉向。', why: '貿易轉向被取代的是「非會員國的低成本進口」，換成會員國的高成本進口。題目被取代的是本國生產。' },
          { en: 'Trade distortions.', zh: '貿易扭曲。', why: '這是 Ch10 開頭用來指關稅這類干預的說法（第 16 關），不是 PTA 的效果名稱。' },
          { en: 'Welfare loss.', zh: '福利損失。', why: '方向反了：這個效果讓福利上升。福利下降的是貿易轉向。' }
        ],
        explain: '只問一件事：被取代的是誰。本國生產 → creation，福利上升；非會員國的進口 → diversion，福利下降。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
