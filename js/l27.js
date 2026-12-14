/* 第 27 關：策略性貿易政策（Ch12 圈題第 2 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var ROWS = ['生產', '不生產'], COLS = ['生產', '不生產'];
  var sgn = function (n) { return (n > 0 ? '+' : '') + GM.num(n); };

  /* 課本 Table 12-1；歐盟補貼 s 只加在「Airbus 生產」那一欄的 Airbus 數字 */
  function table(s, us, boeingBoth) {
    s = s || 0; us = us || 0;
    var bb = boeingBoth == null ? -5 : boeingBoth;
    return [
      [[bb + us, -5 + s], [100 + us, 0]],
      [[0, 100 + s], [0, 0]]
    ];
  }

  function newPay(host) {
    return GM.payoff(host, { rowName: 'Boeing', colName: 'Airbus', rows: ROWS, cols: COLS, cells: table(0) });
  }

  /* 把某幾格框起來，其他格變淡；list = [[列, 欄], …]，空陣列 = 全部恢復 */
  function focus(host, list) {
    if (typeof host === 'string') host = $(host);
    var tds = $$('tbody tr', host).map(function (tr) { return $$('td', tr); });
    tds.forEach(function (row) { row.forEach(function (td) { td.classList.remove('l27-hi'); }); });
    list.forEach(function (p) { tds[p[0]][p[1]].classList.add('l27-hi'); });
    host.classList.toggle('l27-focus', list.length > 0);
  }

  /* ───── 圖 1：Table 12-1，誰先進場 ───── */
  (function fig1() {
    var host = $('#f1-pay');
    if (!host) return;
    var pay = newPay(host);
    var note = $('#f1-note'), bEl = $('#f1-b'), aEl = $('#f1-a');
    function set(v) {
      pay.set(table(0));
      if (v === 'b') {
        focus(host, [[0, 1]]);
        bEl.textContent = '100'; aEl.textContent = '0';
        note.innerHTML = 'Boeing 已經在生產。Airbus 看上面那一列：進場拿 −5，不進場拿 0，所以不進場。結果是框起來的那一格，Boeing 獨拿 100。';
      } else if (v === 'a') {
        focus(host, [[1, 0]]);
        bEl.textContent = '0'; aEl.textContent = '100';
        note.innerHTML = 'Airbus 已經在生產。Boeing 看左邊那一欄：進場拿 −5，不進場拿 0，所以不進場。結果反過來，Airbus 獨拿 100。';
      } else {
        focus(host, []);
        bEl.textContent = '100 或 0'; aEl.textContent = '0 或 100';
        note.innerHTML = '兩家同時決定時，有<b>兩個均衡</b>：只要對方生產，自己就不生產。表本身說不出是哪一家，要看誰先動。';
      }
    }
    GM.segment($('#f1-seg'), function (b) { set(b.dataset.v); });
    set('sim');
  })();

  /* ───── 圖 2：補貼滑桿 ───── */
  (function fig2() {
    var host = $('#f2-pay');
    if (!host) return;
    var pay = newPay(host);
    var bars = GM.bars('#f2-bars', { signed: true, digits: 0 });
    var note = $('#f2-note'), out = $('#f2-so');
    GM.range('#f2-s', function (s) {
      pay.set(table(s));
      out.textContent = s;
      var deter = s > 5;
      /* 起點：沒有補貼、Boeing 先進場，Boeing 100、Airbus 0 */
      var cost = deter ? s : 0;
      var airbus = deter ? 100 + s : 0;
      var boeing = deter ? 0 : 100;
      focus(host, [deter ? [1, 0] : [0, 1]]);
      bars.set([
        { label: '歐盟付的補貼', note: 'Airbus 有生產才付', value: -cost },
        { label: 'Airbus 的利潤', note: '原本 0', value: airbus },
        { label: 'Boeing 的利潤', note: '原本 100', value: boeing - 100 },
        { label: '歐洲淨得', note: '利潤 − 補貼', value: airbus - cost, total: true }
      ], 140);
      note.className = 'fig__note' + (deter ? ' is-go' : '');
      if (s === 0) {
        note.innerHTML = '沒有補貼，就是 Table 12-1。Boeing 先進場，Airbus 進來只會賠 5，所以不進場。';
      } else if (!deter) {
        note.innerHTML = '補貼 ' + s + '：兩家都生產時 Airbus 拿 ' + GM.num(-5 + s) + '，' + (s === 5 ? '剛好打平，沒有比不生產好' : '還是虧本') + '。Boeing 不怕，照樣生產，Airbus 不進場，歐盟一毛也沒發出去。';
      } else {
        note.innerHTML = '補貼 ' + s + '：兩家都生產時 Airbus 也有 ' + GM.num(-5 + s) + '，所以 Airbus <b>不管怎樣都生產</b>。Boeing 被嚇退，Airbus 拿 ' + (100 + s) + '，扣掉補貼，歐洲淨得 100。';
      }
    });
  })();

  /* ───── 圖 3：四步推理（Table 12-2） ───── */
  (function fig3() {
    var host = $('#f3-pay');
    if (!host) return;
    var pay = newPay(host);
    pay.set(table(25));
    var marks = [
      [[0, 0], [0, 1]],
      [[1, 0], [1, 1]],
      [[0, 0], [1, 0]],
      [[1, 0]]
    ];
    GM.steps('#fig3', { onStep: function (i) { focus(host, marks[i]); } });
  })();

  /* ───── 圖 4：三種情況 ───── */
  (function fig4() {
    var host = $('#f4-pay');
    if (!host) return;
    var pay = newPay(host);
    var C = {
      ok:   { cells: table(25),        eq: [1, 0], s: 25, us: 0,
              note: 'Airbus 不管怎樣都生產，Boeing 被嚇退。歐盟付 25 換到 125，淨得 100；美國的 Boeing 從 100 掉到 0。' },
      info: { cells: table(25, 0, 5),  eq: [0, 0], s: 25, us: 0,
              note: '兩家都生產時 Boeing 還能賺 5，所以 Boeing <b>不管怎樣都生產</b>，嚇不退。Airbus 只拿到 20，比補貼 25 還少：歐洲淨虧 5。' },
      war:  { cells: table(25, 25),    eq: [0, 0], s: 25, us: 25,
              note: '兩家都拿到補貼，都一定生產，誰也嚇不走。各賺 20、各花掉政府 25，兩邊都淨虧 5，這就是貿易戰浪費納稅人的錢。' }
    };
    var note = $('#f4-note');
    function set(k) {
      var c = C[k];
      pay.set(c.cells);
      focus(host, [c.eq]);
      var cell = c.cells[c.eq[0]][c.eq[1]];
      var eu = cell[1] - c.s, us = cell[0] - c.us;
      $('#f4-s').textContent = c.s;
      $('#f4-a').textContent = GM.num(cell[1]);
      $('#f4-eu').textContent = sgn(eu);
      $('#f4-us').textContent = sgn(us);
      note.className = 'fig__note ' + (eu > 0 ? 'is-go' : 'is-stop');
      note.innerHTML = c.note;
    }
    GM.segment($('#f4-seg'), function (b) { set(b.dataset.v); });
    set('ok');
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    var WHY = {
      'its deterrent effect': 'det',
      'the multiplier effect': 'mul',
      'economies of scale': 'eos'
    };
    GM.morph('#fig5', { verdict: function (s) {
      var w = WHY[s.why], more = s.amt === 'more than';
      if (s.mkt === 'perfect') {
        return { ok: false, text: '完全競爭的產業裡有很多小廠，超額利潤會被新進來的廠商競爭掉，根本沒有利潤可以從外國廠商搶過來。Brander–Spencer 的故事一定發生在 <span lang="en">imperfect competition</span> 的產業，練習題第 6 題的選項 B 就是這個陷阱。' };
      }
      if (more && w === 'det') {
        return { ok: true, text: '補貼讓 Airbus 一定會生產，Boeing 被嚇退，Airbus 拿到 125，比補貼 25 多出 100。這就是圈題的正確答案，和投影片原句講的是同一件事。' };
      }
      if (more && w === 'mul') {
        return { ok: false, text: '方向對了，原因錯了。乘數效果是總體經濟學講政府支出帶動 GDP 的概念，是圈題的選項 A。多出來的 100 是 Boeing 退出以後讓出來的利潤。' };
      }
      if (more && w === 'eos') {
        return { ok: false, text: '方向對了，原因錯了。規模經濟只是「市場只養得起一家」的背景，是圈題的選項 E。多出來的 100 來自把 Boeing 嚇走，不是 Airbus 的成本下降。' };
      }
      if (w === 'det') {
        return { ok: false, text: '嚇阻效果成功時，利潤增加 125，比補貼 25 多得多，所以是 more than。利潤增加得比補貼少，是嚇阻失敗的時候，例如圖 4 的「Boeing 較強」：Airbus 只拿到 20。' };
      }
      return { ok: false, text: '兩個地方都錯。Brander–Spencer 的重點是利潤增加得比補貼「多」（125 對 25），而原因是嚇阻效果，不是 ' + (w === 'mul' ? '乘數效果' : '規模經濟') + '。' };
    } });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '27',
    code: 'CH12 Q02',
    questions: [
      {
        id: 'ch12-ex02', kind: 'circled', source: '老師圈題 Ch12 第 2 題',
        en: 'In the Brander-Spencer model the subsidy raises profits by more than the subsidy because of',
        zh: '在 Brander–Spencer 模型中，補貼讓利潤增加得比補貼本身還多，原因是',
        back: { href: '#a3', label: 'A3 嚇阻效果' },
        options: [
          { en: 'the "multiplier" effect of government expenditures.', zh: '政府支出的「乘數」效果。', why: '乘數效果是總體經濟學講政府花錢帶動 GDP 的概念，報酬表裡沒有這回事。' },
          { en: 'the military-industrial complex.', zh: '軍工複合體。', why: '這是政治學名詞，指軍方和軍火產業的利益結合，不是模型裡的機制。' },
          { en: 'the forward and backward linkage effects of certain industries.', zh: '某些產業的向前與向後關聯效果。', why: '帶動上下游產業的效果，是發展經濟學的說法，Brander–Spencer 沒有用到。' },
          { en: 'the deterrent effect of the subsidy on foreign competition.', zh: '補貼對外國競爭者的嚇阻效果。', why: '補貼讓 Airbus 不管怎樣都生產，Boeing 知道後就不進場。Airbus 獨拿 125，多出補貼的 100 是從 Boeing 移過來的。', correct: true },
          { en: 'the economies of scale once the company enters the market.', zh: '公司進入市場後的規模經濟。', why: '規模經濟是市場只養得起一家的背景，但多出來的 100 是 Boeing 退出讓出來的，不是 Airbus 成本下降。' }
        ],
        explain: '補貼 25，Airbus 的利潤從 0 變 125。多出的 100 不是政府給的，是 Boeing 被嚇退後讓出的超額利潤。關鍵字 <span lang="en">deterrent effect</span>，投影片原句幾乎一字不差。'
      },
      {
        id: 'ch12-ex06', kind: 'ex', source: '老師練習題 Ch12 第 6 題', twist: '換問題',
        en: "Spencer and Brander's model highlights the existence of",
        zh: 'Spencer 與 Brander 的模型凸顯了什麼東西的存在？',
        back: { href: '#b1', label: 'B1 超額利潤' },
        options: [
          { en: 'aircraft industries.', zh: '飛機產業。', why: 'Boeing 和 Airbus 只是課本拿來舉例的產業，模型要凸顯的是背後的超額利潤。' },
          { en: 'excess returns present in highly competitive markets.', zh: '高度競爭市場中的超額報酬。', why: '高度競爭的市場裡，超額利潤會被新進廠商競爭掉。超額報酬只在不完全競爭的市場才有。' },
          { en: 'excess returns, or rents, available in non-competitive markets.', zh: '非競爭市場中存在的超額報酬，也就是租。', why: '只有少數大廠的不完全競爭市場才有超額利潤，策略性貿易政策就是想把它從外國廠商移到本國廠商。', correct: true },
          { en: "the futility of government bureaucrats' attempts to build an airplane.", zh: '政府官僚想自己造飛機是徒勞的。', why: '模型裡造飛機的是廠商，政府只負責補貼。' },
          { en: 'natural advantages in foreign technology firms.', zh: '外國科技廠商的天然優勢。', why: 'Table 12-1 裡兩家廠商的數字完全對稱，沒有誰有天然優勢。' }
        ],
        explain: '<span lang="en">excess returns</span>、<span lang="en">excess profits</span>、<span lang="en">rents</span> 是同一件事。它一定要配上不完全競爭（<span lang="en">non-competitive</span>），配上 <span lang="en">highly competitive</span> 就是錯的。'
      },
      {
        id: 'f25-mc19', kind: 'exam', source: '2025 期末考第 19 題', twist: '定義題',
        en: 'Which of the following statements describes a strategic trade policy?',
        zh: '下列哪一個敘述是在描述策略性貿易政策？',
        back: { href: '#b1', label: 'B1 超額利潤' },
        options: [
          { en: 'A policy in which the government removes all tariffs and allows markets to function without intervention.', zh: '政府取消所有關稅、讓市場自己運作、不加干預的政策。', why: '這是自由貿易。策略性貿易政策剛好是政府出手干預。' },
          { en: 'A policy that aims to shift excess profits from foreign firms to domestic firms in industries with imperfect competition, often by using targeted subsidies.', zh: '在不完全競爭的產業裡，常用針對性的補貼，把超額利潤從外國廠商移到本國廠商的政策。', why: '三個關鍵字都在：<span lang="en">excess profits</span>、<span lang="en">imperfect competition</span>、<span lang="en">subsidies</span>。歐盟補貼 Airbus 就是例子。', correct: true },
          { en: 'A policy requiring firms to meet strict environmental and labor standards before exporting.', zh: '要求廠商出口前符合嚴格環保與勞工標準的政策。', why: '這是 Ch12 後半講的勞工與環境標準，不是策略性貿易政策。' },
          { en: 'A policy that promotes free trade by eliminating all export subsidies and import quotas.', zh: '取消所有出口補貼和進口配額、推動自由貿易的政策。', why: '這也是自由貿易，和「用補貼搶利潤」剛好相反。' }
        ],
        explain: '策略性貿易政策 = 在不完全競爭的產業，用補貼讓本國廠商取得策略優勢，把超額利潤從外國搬回來。兩個「自由貿易」的選項和一個「標準」的選項都可以直接刪。'
      },
      {
        id: 'ch12-ex07', kind: 'ex', source: '老師練習題 Ch12 第 7 題', twist: '問缺點',
        en: 'The invocation of beggar-thy-neighbor arguments with respect to industrial policies',
        zh: '在產業政策上提出「以鄰為壑」的論點，會',
        back: { href: '#b3', label: 'B3 以鄰為壑' },
        options: [
          { en: 'strengthens the argument for subsidies.', zh: '強化支持補貼的論點。', why: '方向反了。以鄰為壑表示本國的好處是從外國搶來的，外國會報復，補貼的理由變弱。' },
          { en: 'makes sense if the international Keynesian multipliers exceed unity.', zh: '在國際凱因斯乘數大於 1 時才合理。', why: '乘數是總體經濟的概念，和產業補貼搶利潤無關。' },
          { en: 'applies only to rich countries most of whose trade partners are very poor countries.', zh: '只適用於貿易夥伴大多很窮的富國。', why: '課本的例子是美國和歐盟兩個富裕經濟體互搶利潤，不是富國對窮國。' },
          { en: 'weakens the argument for subsidies.', zh: '削弱支持補貼的論點。', why: '歐洲多賺的 100 就是美國少賺的 100。美國會補貼 Boeing 報復，兩邊都虧，所以補貼的理由變弱。', correct: true },
          { en: 'does not apply to rich countries who can influence relative world prices.', zh: '不適用於能影響世界相對價格的富國。', why: '以鄰為壑和國家貧富、能不能影響世界價格無關。歐盟和美國都是富國，照樣會互相報復。' }
        ],
        explain: '<span lang="en">beggar-thy-neighbor</span> = 犧牲鄰國讓自己變好。好處是搶來的，就會招來 <span lang="en">retaliation</span> 和貿易戰，這是投影片列的第二個批評，所以是 <span lang="en">weakens</span>。'
      },
      {
        id: 'ch12-ex03', kind: 'ex', source: '老師練習題 Ch12 第 3 題', twist: '真實案例',
        en: "Japan's protection of its semiconductor (RAM) producers is today seen as an object lesson in",
        zh: '日本當年保護它的半導體（記憶體 RAM）廠商，今天被看成是哪一件事的反面教材？',
        back: { href: '#b3', label: 'B3 日本記憶體的教訓' },
        options: [
          { en: 'how strategic planning may backfire and cause a large waste of resources.', zh: '策略性規劃可能適得其反，造成大量資源浪費。', why: '<span lang="en">object lesson</span> 是反面教材。當年擔心日本會稱霸電腦產業，後來證明沒有根據，扶植的資源也就白花了。', correct: true },
          { en: 'how externalities may be successfully exploited by protectionist policies.', zh: '保護政策如何成功利用外部性。', why: '把失敗的教訓說成成功的案例，方向反了。' },
          { en: 'how excess returns may be successfully exploited by protectionist policies.', zh: '保護政策如何成功拿到超額報酬。', why: '同樣是說成功。這正是策略性貿易政策想做到、但這個例子沒做到的事。' },
          { en: 'how government intervention may create a meaningful comparative advantage.', zh: '政府干預如何創造有意義的比較利益。', why: '投影片說當年的擔心 <span lang="en">proved to be unfounded</span>，不是政府成功創造了優勢。' },
          { en: 'how monopolies can outlast government intervention.', zh: '獨佔廠商如何撐得比政府干預還久。', why: '和題目要問的教訓無關，湊數的選項。' }
        ],
        explain: '看到 <span lang="en">object lesson</span>（反面教材），就找說政策失敗的那一個：<span lang="en">backfire</span>、<span lang="en">waste of resources</span>。其他選項都在說「成功」。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
