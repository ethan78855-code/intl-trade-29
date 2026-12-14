/* 第 22 關：幼稚產業保護的條件（Ch11 圈題第 4 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var U = '<small>百萬元</small>';
  function signed(n, d) { return (n > 0 ? '+' : '') + GM.num(n, d == null ? 0 : d); }

  /* ───── 圖 1：先虧後賺的投資時間線 ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host || !$('#f1-x')) return;
    var LOSS = 30, YEARS = 10, BAD = 3;
    var x = 20;

    function yearly(k) { return k <= BAD ? -LOSS : x; }

    var ticks = [];
    for (var k = 1; k <= YEARS; k++) ticks.push({ v: k - 0.5, t: String(k) });

    var p = GM.plot(host, {
      x: [0, 10.4], y: [-125, 140],
      xLabel: '第幾年', yLabel: '盈虧（百萬元，舉例）',
      xTicks: ticks, yTicks: [-90, -50, 0, 50, 100],
      aria: function () { return '一間新工廠前 3 年每年虧 30，之後每年賺 ' + x + '，十年合計 ' + signed(-LOSS * BAD + x * (YEARS - BAD)) + '（百萬元，舉例）'; },
      draw: function (c) {
        c.line(0, 0, 10.4, 0, 'p-soft');
        var cum = 0, pts = [];
        for (var k = 1; k <= YEARS; k++) {
          var v = yearly(k);
          if (v !== 0) c.area([[k - 0.8, 0], [k - 0.2, 0], [k - 0.2, v], [k - 0.8, v]], v < 0 ? 'p-f-stop' : 'p-f-go');
          cum += v;
          pts.push([k - 0.5, cum]);
        }
        c.path(pts, 'p-main');
        c.dot(BAD - 0.5, -LOSS * BAD);
        c.label(BAD - 0.5, -LOSS * BAD, '最低 −90', { dy: 28, anchor: 'middle', cls: 'p-lab--box' });
        c.dot(YEARS - 0.5, cum, cum > 0 ? 'p-dot--go' : '');
        c.label(YEARS - 0.5, cum, '十年合計 ' + signed(cum), { dx: -12, dy: cum > 60 ? 26 : -14, anchor: 'end', cls: 'p-lab--box' });
      }
    });

    var note = $('#f1-note');
    GM.range('#f1-x', function (v) {
      x = v;
      var gain = x * (YEARS - BAD), sum = gain - LOSS * BAD;
      $('#f1-xo').innerHTML = v + U;
      $('#f1-gain').innerHTML = signed(gain) + U;
      $('#f1-sum').innerHTML = signed(sum) + U;
      if (sum > 0) {
        note.className = 'fig__note is-go';
        note.innerHTML = '十年合計賺 <b>' + GM.num(sum, 0) + '</b>。這個產業值得做，投資人也看得到這筆錢，民間自己就會投資，政府不用出手。';
      } else if (sum === 0) {
        note.className = 'fig__note';
        note.innerHTML = '十年合計剛好打平。投資人做不做都一樣，也看不出有什麼理由要政府出手。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = '十年合計虧 <b>' + GM.num(-sum, 0) + '</b>。長大以後也賺不回前面的虧損，這個產業不值得做，保護它只是浪費。';
      }
      if (p) p.redraw();
    });
  })();

  /* ───── 圖 2：借不到錢（不完全的資本市場） ───── */
  (function fig2() {
    var host = $('#f2-bars');
    if (!host || !$('#f2-own')) return;
    var b = GM.bars(host, { unit: '百萬元', digits: 0 });
    var mode = 'none', own = 30;
    var note = $('#f2-note');

    function paint() {
      var need = mode === 'tariff' ? 30 : 90;
      var loan = mode === 'fix' ? Math.max(0, need - own) : 0;
      var ok = own + loan >= need;
      b.set([
        { label: '前 3 年要撐過的虧損', note: mode === 'tariff' ? '關稅讓每年只虧 10 × 3 年' : '每年虧 30 × 3 年', value: need, cls: 'is-stop' },
        { label: '工廠自己存的錢', value: own, cls: 'is-hull' },
        { label: '向銀行借得到的錢', note: mode === 'none' ? '金融市場運作不良，借不到' : (mode === 'fix' ? '銀行願意借，等賺錢再還' : '金融市場還是沒修好'), value: loan, cls: 'is-mist' }
      ], 90);

      var t;
      if (mode === 'none') {
        t = ok
          ? '自己存的錢剛好夠撐過 <b>90</b> 的虧損。可是開發中國家的新廠商，很少有這麼多積蓄。把滑桿拉低一點看看。'
          : '手上只有 <b>' + own + '</b>，撐不過 <b>90</b> 的虧損，又借不到錢。工廠十年合計明明能賺 50，還是蓋不起來。這就是市場失靈。';
      } else if (mode === 'fix') {
        t = loan === 0
          ? '自己存的錢就夠，不用借。金融市場修好以後，錢不夠的廠商也借得到，值得做的投資就做得起來。'
          : '銀行願意借 <b>' + loan + '</b>，工廠撐過前 3 年，十年合計賺 50。問題直接被修好，沒有人要多付錢。這是最佳的做法（first-best）。';
      } else {
        t = ok
          ? '關稅讓國內售價變高，每年只虧 10，自己存的錢就撐得過 <b>30</b>。工廠蓋起來了，但多出來的利潤是國內買這項產品的人付的。這是次佳的做法（second-best）。'
          : '關稅讓虧損變小，但手上只有 <b>' + own + '</b>，還是撐不過 <b>30</b>。';
      }
      note.className = 'fig__note ' + (ok ? 'is-go' : 'is-stop');
      note.innerHTML = t;
    }

    GM.segment($('#f2-mode'), function (btn) { mode = btn.dataset.v; paint(); });
    GM.range('#f2-own', function (v) { own = v; $('#f2-owno').innerHTML = v + U; paint(); });
  })();

  /* ───── 圖 3：好處被拿走（可專有性） ───── */
  (function fig3() {
    var host = $('#f3-bars');
    if (!host || !$('#f3-n')) return;
    var b = GM.bars(host, { signed: true, digits: 1 });
    var POOL = 100, COST = 40;
    var n = 2, pr = false;
    var note = $('#f3-note');

    function paint() {
      var mine = pr ? POOL : POOL / (n + 1);
      var pioneer = mine - COST;
      var others = pr ? 0 : POOL - mine;
      var social = POOL - COST;
      var go = pioneer > 0;
      b.set([
        { label: '開路公司自己拿到', note: '扣掉摸索成本 40', value: pioneer },
        { label: '跟進公司免費拿到', note: pr ? '要付授權費，淨拿 0' : n + ' 家一起分', value: others, cls: others > 0 ? 'is-mist' : '' },
        { label: '對整個國家值多少', note: '100 − 40，不隨家數變', value: social, cls: 'is-hull' },
        { label: '整個國家實際拿到', note: go ? '有人開路' : '沒有人開路', value: go ? social : 0, total: true }
      ], 100);

      if (pr) {
        note.className = 'fig__note is-go';
        note.innerHTML = '有了財產權，跟進的公司要用這些知識就得付費。開路的公司拿回全部好處，扣掉成本還有 <b>60</b>，會去開路。';
      } else if (n === 0) {
        note.className = 'fig__note is-go';
        note.innerHTML = '沒有人跟進，好處全歸開路的公司，扣掉成本還有 <b>60</b>，它會去做。';
      } else if (go) {
        note.className = 'fig__note is-go';
        note.innerHTML = n + ' 家跟進分走一半，開路的公司只剩 <b>' + GM.num(pioneer, 1) + '</b>，還是會做，但已經很勉強。';
      } else {
        note.className = 'fig__note is-stop';
        note.innerHTML = n + ' 家免費跟進，開路的公司算一算會虧 <b>' + GM.num(-pioneer, 1) + '</b>，乾脆不做。沒有人開這個頭，整個國家本來可以得到的 <b>60</b> 也跟著消失。';
      }
    }

    GM.segment($('#f3-pr'), function (btn) { pr = btn.dataset.v === 'yes'; paint(); });
    GM.range('#f3-n', function (v) { n = v; $('#f3-no').innerHTML = v + '<small>家</small>'; paint(); });
  })();

  /* ───── 圖 4：判斷流程 ───── */
  (function fig4() {
    var fig = $('#fig4');
    if (!fig) return;
    var nodes = $$('#f4-flow > li', fig);
    GM.steps(fig, {
      onStep: function (i) {
        nodes.forEach(function (li, k) {
          li.classList.toggle('is-lit', k <= i);
          li.classList.toggle('is-now', k === i);
        });
      }
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    if (!$('#fig5')) return;
    var FAIL = {
      'new firms cannot borrow to cover their early losses': 'cap',
      'pioneers cannot keep the benefits of the knowledge they create': 'app'
    };
    GM.morph('#fig5', {
      verdict: function (s) {
        var kind = FAIL[s.ex];
        var tail = kind
          ? '後半句舉的例子本身是真的市場失靈，把前半句換回 some market failure can be identified，整句就對了。'
          : '而且後半句舉的例子也不是市場失靈。';
        if (s.cond === 'some market failure can be identified') {
          if (kind === 'cap') return { ok: true, text: '條件對，例子也對。新廠商一開始虧損、又借不到錢撐過去，就是 imperfect capital markets。這就是圈題的正確答案加上第一種失靈。' };
          if (kind === 'app') return { ok: true, text: '條件對，例子也對。開路的公司留不住自己創造的知識，就是 appropriability 的問題。這是第二種失靈。' };
          if (s.ex === 'banks can allocate resources efficiently') return { ok: false, text: '前半句對，例子錯了。銀行能有效率地分配資金，代表金融市場運作良好，這正好是「沒有」失靈。練習題第 5 題的選項 D 就是這個陷阱。' };
          return { ok: false, text: '前半句對，例子錯了。產業很快會成熟只是說前景好，不是市場失靈；前景好又沒有東西卡住，民間自己就會投資。練習題第 5 題的選項 B 就是這個說法。' };
        }
        if (s.cond === 'the industry is independently able to earn high returns') {
          return { ok: false, text: '前半句方向反了。產業自己就能賺高報酬，民間就會投資，這正是不需要政府的情況（圈題選項 E）。' + tail };
        }
        return { ok: false, text: '前半句錯在條件不是課本給的（圈題選項 A）。政府看得到的前景，民間也看得到；預測再準，只要沒有失靈，民間自己就會做。' + tail };
      }
    });
  })();

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '22',
    code: 'CH11 Q04',
    questions: [
      {
        id: 'ch11-ex04', kind: 'circled', source: '老師圈題 Ch11 第 4 題',
        en: 'The infant industry argument calls for active government involvement',
        zh: '幼稚產業論要求政府積極介入的條件是',
        back: { href: '#a1', label: 'A1 以後會賺錢，民間自己就會做' },
        options: [
          { en: 'only if the government forecasts are accurate.', zh: '只有在政府的預測準確的時候。', why: '課本沒有這個條件。政府看得到的前景，民間投資人也看得到；預測準不準，不是政府該不該出手的理由。' },
          { en: 'only if some market failure can be identified.', zh: '只有在找得出某種市場失靈的時候。', why: '投影片原句：沒有阻止民間投資的 <span lang="en">market failure</span>，政府介入就沒有正當理由。', correct: true },
          { en: 'only if the industry is not one already dominated by industrial countries.', zh: '只有在這個產業還沒被工業國主宰的時候。', why: '幼稚產業論講的本來就是「打不過外國老廠商」的產業，這不是課本給的條件。' },
          { en: 'only if the industry has a high value added.', zh: '只有在這個產業附加價值高的時候。', why: '附加價值高不代表民間不會做。只要沒有東西卡住，民間自己就會投資。' },
          { en: 'only if the industry is independently able to earn high returns.', zh: '只有在這個產業靠自己就能賺高報酬的時候。', why: '方向反了。靠自己就能賺高報酬，民間就會投資，正是不需要政府的情況。' }
        ],
        explain: '先問：以後會賺的產業，民間為什麼不自己做。要政府出手，必須找得到卡住民間的原因，也就是 <b>market failure</b>。其他四個選項都沒有回答「民間為什麼不做」。'
      },
      {
        id: 'ch11-ex05', kind: 'ex', source: '老師練習題 Ch11 第 5 題', twist: '問假設',
        en: 'The imperfect capital market justification for infant industry promotion',
        zh: '用「不完全的資本市場」來支持扶植幼稚產業，這個理由',
        back: { href: '#a2', label: 'A2 借不到錢撐過虧損期' },
        options: [
          { en: 'assumes that new industries will tend to have low profits.', zh: '假設新產業的利潤會偏低。', why: '新產業一開始利潤低，靠自己撐不過去，又借不到錢，投資就做不起來。這是這個理由的起點。', correct: true },
          { en: 'assumes that infant industries will soon mature.', zh: '假設幼稚產業很快就會成熟。', why: '這個理由在意的是一開始賺太少又借不到錢，不是「很快會長大」。' },
          { en: 'assumes that infant industries will be in products of comparative advantage.', zh: '假設幼稚產業生產的是有比較利益的產品。', why: '「潛在的比較利益」是整個幼稚產業論的前提，不是資本市場這個理由特有的假設。' },
          { en: 'assumes that banks can allocate resources efficiently.', zh: '假設銀行能有效率地分配資源。', why: '說反了。正是因為金融市場運作不良、借不到錢，才有這個失靈。' },
          { en: 'assumes that developing country will reward the donor country', zh: '假設開發中國家會回報捐助國。', why: '和資本市場無關，課本沒有這個說法。' }
        ],
        explain: '把這個理由的邏輯排一遍：新產業一開始 <b>low profits</b> → 要靠借錢撐過去 → 金融市場運作不良，借不到 → 值得做的投資做不起來。'
      },
      {
        id: 'f25-mc17', kind: 'exam', source: '2025 期末考第 17 題', twist: '倒過來問',
        en: 'Which of the following is NOT a common problem with the infant industry argument for protection?',
        zh: '下列哪一個「不是」幼稚產業保護論常見的問題？',
        back: { href: '#b1', label: 'B1 幼稚產業論的三個問題' },
        options: [
          { en: 'Protection may cause the new industries to become uncompetitive.', zh: '保護可能讓新產業變得沒有競爭力。', why: '是問題之一，對應投影片第 2 點：有了保護，幼稚產業可能永遠長不大。' },
          { en: 'Government intervention is unnecessary unless a market failure prevents private investment.', zh: '除非有市場失靈阻止民間投資，否則政府不必介入。', why: '是問題之一，對應投影片第 3 點，也就是圈題的答案。' },
          { en: 'Providing temporary trade protection may be wasteful if the industry will have a comparative advantage in the future.', zh: '如果這個產業將來才會有比較利益，現在就給暫時的保護可能是浪費。', why: '是問題之一，對應投影片第 1 點：時機太早。' },
          { en: 'High tariffs guarantee that infant industries will eventually "grow up" and become competitive.', zh: '高關稅保證幼稚產業最後會「長大」、變得有競爭力。', why: '這不是問題，而是錯的說法。投影片說的是保護了也可能永遠長不大，沒有任何保證。', correct: true }
        ],
        explain: '題目問「哪一個不是」。前三個選項正好是投影片列的三個問題換了說法，剩下的 D 用了 <b>guarantee</b> 這種把話說死的字，方向也和投影片相反。'
      },
      {
        id: 'l22-own1', kind: 'own', source: '自編變化題', twist: '換主角',
        en: 'The problem of appropriability as a justification for infant industry protection arises because',
        zh: '用「可專有性的問題」來支持保護幼稚產業，這個問題的來源是',
        back: { href: '#a3', label: 'A3 開路的人，好處被別人拿走' },
        options: [
          { en: 'banks in developing countries allocate savings efficiently to new industries.', zh: '開發中國家的銀行能有效率地把儲蓄分配給新產業。', why: '這是在說金融市場運作良好，既不是可專有性的問題，也不是任何一種失靈。' },
          { en: 'the knowledge created when starting an industry may be a public good that other firms can use without paying for it.', zh: '開創產業時產生的知識可能是公共財，別的廠商不用付錢就能使用。', why: '開路者留不住自己創造的知識，好處被跟進的人拿走，所以不願意先投資。這就是 appropriability。', correct: true },
          { en: 'new industries earn high profits from the very first year.', zh: '新產業從第一年起就賺很多錢。', why: '如果一開始就賺很多錢，民間自己會做，不需要任何保護。' },
          { en: 'developing countries have a comparative advantage in agricultural goods.', zh: '開發中國家在農產品有比較利益。', why: '這是在講比較利益在哪裡，和知識能不能留給自己無關。' },
          { en: 'protection always makes infant industries grow up.', zh: '保護一定會讓幼稚產業長大。', why: '錯的說法。投影片說受保護的產業可能永遠長不大。' }
        ],
        explain: '看到 <b>appropriability</b>，就想到一組關鍵字：knowledge、public good、lack of property rights。開路者的投資好處留不住，私人報酬低於社會報酬。'
      },
      {
        id: 'l22-own2', kind: 'own', source: '自編變化題', twist: '問最佳政策',
        en: 'An infant industry cannot grow because of imperfect financial asset markets. If creating better functioning markets is feasible, the first-best policy is to',
        zh: '一個幼稚產業因為金融資產市場不完全而長不大。如果建立運作較好的市場是做得到的，最佳的政策是',
        back: { href: '#a4', label: 'A4 直接修好壞掉的地方' },
        options: [
          { en: 'impose high tariffs on competing imports.', zh: '對競爭的進口品課高關稅。', why: '投影片說高關稅是 <span lang="en">second-best</span>，只有在修好市場做不到的時候才用。題目說做得到。' },
          { en: 'create better functioning financial markets.', zh: '建立運作較好的金融市場。', why: '直接對準問題的來源，讓新廠商借得到錢，又不會讓消費者多付錢。這是 first-best。', correct: true },
          { en: 'impose a permanent quota on manufactured imports.', zh: '對製成品進口設永久的配額。', why: '配額一樣沒有修好金融市場，而且「永久」也違反幼稚產業論「暫時保護」的精神。' },
          { en: 'subsidize exports of traditional agricultural goods.', zh: '補貼傳統農產品的出口。', why: '補貼的是另一個產業，和新產業借不到錢的問題無關。' }
        ],
        explain: '先看失靈在哪裡：金融市場。最佳政策就是直接修金融市場。題目特別說 <b>feasible</b>，所以不必退到次佳的關稅。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
