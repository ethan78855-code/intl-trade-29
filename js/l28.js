/* 第 28 關：全球化與低技術勞工（Ch12 圈題第 8 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;

  /* ───── 圖 1：開放貿易，兩種勞工的需求一降一升（示意圖，數字是為了說明而編的） ───── */
  (function fig1() {
    var host = $('#f1-chart');
    if (!host || !$('#f1-t')) return;

    var L = 5;                              /* 固定的勞工人數 */
    /* 需求線 w = a − 2L。t 從 0 到 1：低技術 a 從 30 降到 26（時薪 20 → 16），高技術 a 從 50 升到 58（時薪 40 → 48） */
    var KIND = { low: { a: 30, d: -4 }, high: { a: 50, d: 8 } };
    var who = 'low', t = 1;
    var wlEl = $('#f1-wl'), whEl = $('#f1-wh'), gapEl = $('#f1-gap'), out = $('#f1-to'), note = $('#f1-note');

    function wage(k, tt) { return KIND[k].a + KIND[k].d * tt - 2 * L; }

    var p = GM.plot(host, {
      x: [0, 10], y: [0, 60], h: 360, hCompact: 300,
      xLabel: '勞工人數', yLabel: '時薪（美元）',
      aria: function () {
        return (who === 'low' ? '美國低技術勞工' : '美國高技術勞工') + '的需求線和固定的人數。貿易開放 ' + Math.round(t * 100) +
          '% 時，時薪是 ' + GM.num(wage(who, t), 1) + ' 美元，貿易之前是 ' + GM.num(wage(who, 0)) + ' 美元。';
      },
      draw: function (c) {
        var k = KIND[who];
        var a0 = k.a, a1 = k.a + k.d * t;
        var w0 = a0 - 2 * L, w1 = a1 - 2 * L;
        c.line(L, 0, L, 60, 'p-s');
        if (t > 0) c.line(0, a0, 10, a0 - 20, 'p-soft p-dash');
        c.line(0, a1, 10, a1 - 20, 'p-main');
        c.hguide(w1, L);
        c.dot(L, w1, t > 0 ? (who === 'low' ? 'p-dot--stop' : 'p-dot--go') : '');
        if (Math.abs(c.Y(w1) - c.Y(w0)) >= 15) c.yTick(w0, GM.num(w0));
        c.yTick(w1, GM.num(w1, 1), { cls: 'p-tick--hot' });
        c.label(L, 60, '人數固定', { dx: 10, dy: 16, cls: 'p-lab--mist' });
        c.label(7.5, a1 - 15, '需求', { dy: who === 'low' ? 24 : -12, anchor: 'middle', cls: 'p-lab--box' });
      }
    });

    function paint() {
      var wl = wage('low', t), wh = wage('high', t);
      if (p) p.redraw();
      out.innerHTML = Math.round(t * 100) + '<small>%</small>';
      wlEl.innerHTML = GM.num(wl, 1) + '<small>美元</small>';
      whEl.innerHTML = GM.num(wh, 1) + '<small>美元</small>';
      gapEl.innerHTML = GM.num(wh / wl, 2) + '<small>倍</small>';
      note.classList.toggle('is-stop', t > 0 && who === 'low');
      note.classList.toggle('is-go', t > 0 && who === 'high');
      if (t === 0) {
        note.innerHTML = '還沒有貿易。低技術勞工的時薪是 <b>20</b> 美元，高技術勞工是 <b>40</b> 美元。把滑桿往右拉，開放貿易。';
      } else if (who === 'low') {
        note.innerHTML = '進口的成衣變便宜，美國的成衣廠縮小，需要的低技術勞工變少，需求線往下移。人數沒變，時薪從 20 美元降到 <b>' + GM.num(wl, 1) + '</b> 美元。';
      } else {
        note.innerHTML = '美國的高技術商品賣到國外，價格變好，廠商想多雇人，需求線往上移。人數沒變，時薪從 40 美元升到 <b>' + GM.num(wh, 1) + '</b> 美元。';
      }
    }

    GM.segment($('#f1-who'), function (b) { who = b.dataset.v; paint(); });
    GM.range('#f1-t', function (v) { t = v / 100; paint(); });
  })();

  /* ───── 圖 2：四群勞工 ───── */
  (function fig2() {
    var mx = $('#f2-mx'), when = $('#f2-when'), opt = $('#f2-opt'), note = $('#f2-note');
    if (!mx || !when || !opt || !note) return;
    var cells = $$('.l28-mx__cell', mx);
    var after = true, pick = '';

    var BEFORE = '貿易之前，先看每個國家哪一種勞工相對多。美國是高技術勞工相對多，墨西哥是低技術勞工相對多。按「貿易之後」看結果。';
    var AFTER = '貿易之後，每個國家豐富的那一群受益，稀少的那一群受損。兩個國家的結果剛好相反。';
    var OPT = {
      A: { cells: ['us-low', 'mx-low'], ok: false,
        text: '<b>選項 A</b>：<span lang="en">must help low skill workers on both sides of the border.</span> 它說兩國的低技術勞工都受益。墨西哥那一格對，美國那一格錯，所以整句不對。' },
      B: { cells: ['us-high'], ok: false,
        text: '<b>選項 B</b>：<span lang="en">is likely to hurt high-skilled workers in the U.S.</span> 美國的高技術勞工是豐富要素，貿易後受益，不是受損。' },
      C: { cells: ['us-low'], ok: true,
        text: '<b>選項 C</b>：<span lang="en">is likely to hurt low-skilled workers in the U.S.</span> 美國的低技術勞工是稀少要素，貿易後受損。這一格和選項說的一樣，是正確答案。' },
      D: { cells: ['mx-low'], ok: false,
        text: '<b>選項 D</b>：<span lang="en">is likely to hurt low-skilled workers in Mexico.</span> 墨西哥的低技術勞工是豐富要素，貿易後受益，不是受損。' },
      E: { cells: ['mx-high'], ok: false,
        text: '<b>選項 E</b>：<span lang="en">is likely to help highly skilled workers in Mexico.</span> 墨西哥的高技術勞工是稀少要素，照模型是受損，不是受益。' }
    };

    function press(group, v) {
      $$('button', group).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
    }

    function render() {
      var o = pick ? OPT[pick] : null;
      mx.classList.toggle('is-after', after);
      mx.classList.toggle('has-pick', !!o);
      cells.forEach(function (c) { c.classList.toggle('is-pick', !!o && o.cells.indexOf(c.dataset.c) >= 0); });
      note.classList.toggle('is-go', !!o && o.ok);
      note.classList.toggle('is-stop', !!o && !o.ok);
      note.innerHTML = o ? o.text : (after ? AFTER : BEFORE);
    }

    GM.segment(when, function (b) {
      after = b.dataset.v === 'after';
      if (!after && pick) { pick = ''; press(opt, ''); }
      render();
    });
    GM.segment(opt, function (b) {
      pick = b.dataset.v;
      if (pick && !after) { after = true; press(when, 'after'); }
      render();
    });
    render();
  })();

  /* ───── 圖 3：課本 Table 12-3（4 倍是課本的數字，其他倍數用同一個例子延伸） ─────
     美國：1 小時做 1 個高科技或 1 個低科技。墨西哥：1 小時做 1/8 個高科技或 1/2 個低科技。
     貿易後美國做高科技、墨西哥做低科技。設美國工資是墨西哥的 w 倍（2 < w < 8）：
     美國勞工 1 小時買得到 1 個高科技、w/2 個低科技；墨西哥勞工買得到 1/w 個高科技、1/2 個低科技。 */
  (function fig3() {
    var barsHost = $('#f3-bars');
    if (!barsHost || !$('#f3-w')) return;
    var bars = GM.bars(barsHost, {});
    var usL = $('#f3-us-l'), mxH = $('#f3-mx-h'), out = $('#f3-wo'), note = $('#f3-note');

    GM.range('#f3-w', function (w) {
      var usTimes = w / 2, mxTimes = 8 / w;
      out.innerHTML = w + '<small>倍</small>';
      usL.textContent = GM.num(usTimes, 1);
      mxH.textContent = '1/' + w;
      bars.set([
        { label: '美國勞工', note: '買高科技商品', value: 1, text: '×1', cls: 'is-mist' },
        { label: '美國勞工', note: '買低科技商品', value: usTimes, text: '×' + GM.num(usTimes, 2), cls: 'is-go' },
        { label: '墨西哥勞工', note: '買高科技商品', value: mxTimes, text: '×' + GM.num(mxTimes, 2), cls: 'is-go' },
        { label: '墨西哥勞工', note: '買低科技商品', value: 1, text: '×1', cls: 'is-mist' }
      ], 4);
      if (w === 4) {
        note.innerHTML = '<b>4 倍</b>是課本 Table 12-3 的數字。墨西哥的工資只有美國的 1/4，但墨西哥勞工一小時買得到的高科技商品，從 1/8 個變成 1/4 個；美國勞工買得到的低科技商品，從 1 個變成 2 個。';
      } else {
        note.innerHTML = '美國工資是墨西哥的 <b>' + w + ' 倍</b>。墨西哥的工資只有美國的 1/' + w + '，但墨西哥勞工一小時買得到的高科技商品，從 1/8 個變成 1/' + w +
          ' 個，是貿易前的 ' + GM.num(mxTimes, 2) + ' 倍；美國勞工買得到的低科技商品，從 1 個變成 ' + GM.num(usTimes, 1) + ' 個。兩國勞工都沒有變差。';
      }
    });
  })();

  /* ───── 圖 4：哪一句是哪個模型說的 ───── */
  GM.sorter('#f4-sort', {
    bins: [{ id: 'ric', label: 'Ricardian' }, { id: 'ho', label: 'H-O' }, { id: 'both', label: '兩個都說' }],
    items: [
      { text: '生產要素只有勞動一種，各國的差別在勞動生產力。', bin: 'ric',
        why: 'Ricardian 模型只有勞動，貿易來自各國勞動生產力的差異。' },
      { text: 'Unskilled workers in the U.S. will lose from NAFTA.', lang: 'en', bin: 'ho',
        why: '說到某一群人受損，就是 Heckscher-Ohlin。非技術勞工是美國的稀少要素。' },
      { text: 'Wages in Mexico should remain lower than those in the U.S. due to low productivity in Mexico.', lang: 'en', bin: 'ric',
        why: '把工資低的原因歸給生產力低，是 Ricardian 的說法。這個模型裡工資跟著生產力走。' },
      { text: '貿易之後，同一個國家裡有人受益、有人受損。', bin: 'ho',
        why: 'Heckscher-Ohlin 有兩種以上的生產要素：豐富的受益，稀少的受損。Ricardian 只有一種要素，沒有誰輸給誰的問題。' },
      { text: 'Low-wage workers in Mexico are better off with trade than they would be if trade had not taken place.', lang: 'en', bin: 'both',
        why: '投影片寫的是 both theories predict。Ricardian 說工資比貿易前高，Heckscher-Ohlin 說墨西哥的非技術勞工受益。' },
      { text: '整個國家從貿易得到好處。', bin: 'both',
        why: '兩個模型都說整個國家受益。差別是 Heckscher-Ohlin 裡，好處不是每一群人都分得到。' }
    ]
  });

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var us = s.where === 'the U.S.', low = s.skill === 'low-skilled', hurt = s.dir === 'hurt';
      if (us && low) {
        return hurt
          ? { ok: true, text: '低技術勞工是美國的稀少要素。進口品變便宜，需要的低技術勞工變少，他們受損。這就是圈題的正確答案，選項 C。' }
          : { ok: false, text: '低技術勞工是美國的稀少要素，貿易後受損，不是受益。圈題的選項 A 說兩國的低技術勞工都受益，錯就錯在美國這一邊。' };
      }
      if (us && !low) {
        return hurt
          ? { ok: false, text: '高技術勞工是美國的豐富要素。美國出口高技術商品，需要的高技術勞工變多，他們受益。這是圈題的選項 B。' }
          : { ok: true, text: '高技術勞工是美國的豐富要素。美國出口高技術商品，需要的高技術勞工變多，他們受益。' };
      }
      if (!us && low) {
        return hurt
          ? { ok: false, text: '低技術勞工是墨西哥的豐富要素，貿易後受益，不是受損。這是圈題的選項 D。投影片寫的是 unskilled workers in Mexico will gain。' }
          : { ok: true, text: '低技術勞工是墨西哥的豐富要素。墨西哥出口成衣這類商品，需要的低技術勞工變多，他們受益。投影片寫的是 unskilled workers in Mexico will gain。' };
      }
      return hurt
        ? { ok: true, text: '高技術勞工是墨西哥的稀少要素，照模型是受損的一群。圈題的選項 E 把這一格寫成 help，所以是錯的。' }
        : { ok: false, text: '高技術勞工是墨西哥的稀少要素，照模型是受損，不是受益。這是圈題的選項 E。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '28',
    code: 'CH12 Q08',
    questions: [
      {
        id: 'ch12-ex08', kind: 'circled', source: '老師圈題 Ch12 第 8 題',
        en: 'When one applies the Heckscher-Ohlin model of trade to the issue of trade-related income redistributions, one must conclude that North South trade, such as U.S.-Mexico trade,',
        zh: '把 Heckscher-Ohlin 貿易模型套用到「貿易造成的所得重分配」這個問題，一定會得到的結論是：南北貿易（例如美國和墨西哥之間的貿易）',
        back: { href: '#a3', label: 'A3 四群勞工' },
        options: [
          { en: 'must help low skill workers on both sides of the border.', zh: '一定會讓邊界兩邊的低技術勞工都受益。', why: '墨西哥那一邊對，美國那一邊錯。低技術勞工在美國是稀少要素，貿易後受損。' },
          { en: 'is likely to hurt high-skilled workers in the U.S.', zh: '很可能傷害美國的高技術勞工。', why: '高技術勞工是美國的豐富要素。美國出口高技術商品，他們受益。' },
          { en: 'is likely to hurt low-skilled workers in the U.S.', zh: '很可能傷害美國的低技術勞工。', why: '低技術勞工是美國的稀少要素。進口品變便宜，需要的低技術勞工變少，他們的工資下降。', correct: true },
          { en: 'is likely to hurt low-skilled workers in Mexico.', zh: '很可能傷害墨西哥的低技術勞工。', why: '低技術勞工是墨西哥的豐富要素，貿易後受益。投影片寫的是 <span lang="en">unskilled workers in Mexico will gain</span>。' },
          { en: 'is likely to help highly skilled workers in Mexico.', zh: '很可能幫助墨西哥的高技術勞工。', why: '高技術勞工是墨西哥的稀少要素，照模型是受損的一群。' }
        ],
        explain: '先分豐富和稀少：美國是高技術勞工豐富，墨西哥是低技術勞工豐富。H-O 模型的結論是豐富的受益、稀少的受損，所以受損的是美國的低技術勞工和墨西哥的高技術勞工。五個選項裡只有 C 說對。'
      },
      {
        id: 'ch12-ex11', kind: 'ex', source: '老師練習題 Ch12 第 11 題', twist: '換模型',
        en: 'The Ricardian model of comparative advantage lends support to the argument that',
        zh: '比較利益的 Ricardian 模型支持下面哪一種說法：',
        back: { href: '#b2', label: 'B2 兩個模型，兩種答案' },
        options: [
          { en: 'trade tends to worsen the conditions of unskilled labor in rich countries.', zh: '貿易會讓富國非技術勞工的處境變差。', why: '這是 Heckscher-Ohlin 模型的結論。Ricardian 模型只有勞動一種要素，沒有技術高低之分。' },
          { en: 'trade tends to worsen the conditions of owners of capital in rich countries.', zh: '貿易會讓富國資本擁有者的處境變差。', why: 'Ricardian 模型裡沒有資本這種生產要素，推不出這個結論。' },
          { en: 'trade tends to worsen the conditions of workers in poor countries.', zh: '貿易會讓窮國勞工的處境變差。', why: '相反。Ricardian 模型預測窮國的工資會比貿易前高，只是仍然比富國低。' },
          { en: 'trade tends to worsen the conditions of workers in rich countries.', zh: '貿易會讓富國勞工的處境變差。', why: 'Ricardian 模型裡兩國的勞工都受益。課本 Table 12-3 的美國勞工，貿易後買得到的低科技商品變多。' },
          { en: 'trade is mutually beneficial to the countries that engage in it.', zh: '貿易對參與的國家是互惠的。', why: 'Ricardian 模型的結論：各國照比較利益分工，貿易對兩邊都有利。', correct: true }
        ],
        explain: '題目開頭是 Ricardian，就只能用 Ricardian 的結論。這個模型只有勞動一種生產要素，貿易之後沒有誰受損，所以四個說 <span lang="en">worsen</span> 的選項都可以刪掉。'
      },
      {
        id: 'ch12-ex12', kind: 'ex', source: '老師練習題 Ch12 第 12 題', twist: '換問題',
        en: 'Faced with the evidence of poor working conditions and low wages in the border maquiladoras, Economists',
        zh: '面對邊境加工組裝工廠（maquiladora）工作環境差、工資低的證據，經濟學家',
        back: { href: '#b3', label: 'B3 該拿誰來比' },
        options: [
          { en: 'shrug their shoulders and ignore the issue.', zh: '聳聳肩，不理會這個問題。', why: '經濟學家沒有不理會。投影片用了好幾頁回應，還說了可以用哪些資料檢查。' },
          { en: 'agree that trade theory is thus proven hollow and internally inconsistent.', zh: '同意這證明了貿易理論空洞，而且自相矛盾。', why: '低工資和貿易理論沒有矛盾。Ricardian 模型本來就預測墨西哥的工資比美國低，原因是生產力低。' },
          { en: 'argue that U.S. consumers should not consume lettuce.', zh: '主張美國消費者不應該吃萵苣。', why: '呼籲大家不要買某種商品是抵制行動，不是經濟學家對低工資的回應。' },
          { en: 'argue that the poor conditions and low wages are actually improvements for the Mexican workers, and may be cited as gains-from-trade.', zh: '主張這些差的環境和低工資，對墨西哥勞工來說其實是改善，可以算是貿易利得。', why: '比較的對象是沒有貿易時的處境。兩個模型都預測，這些勞工有貿易比沒有貿易好。', correct: true },
          { en: "argue that Mexico's generally high overall productivity offsets these conditions.", zh: '主張墨西哥整體上很高的生產力，可以彌補這些狀況。', why: '說反了。投影片說墨西哥工資低，原因正是生產力低（<span lang="en">low productivity</span>）。' }
        ],
        explain: '關鍵是和誰比。和美國比，maquiladora 的工資很低；和這些勞工沒有貿易時的處境比，卻是改善。投影片的原話是 <span lang="en">those workers are better off with trade than they would be if trade had not taken place</span>。'
      },
      {
        id: 'l28-own1', kind: 'own', source: '自編變化題', twist: '換國家',
        en: 'A Heckscher-Ohlin model predicts that unskilled workers in the U.S. will ________ from NAFTA, and that unskilled workers in Mexico will ________.',
        zh: 'Heckscher-Ohlin 模型預測：美國的非技術勞工會因為 NAFTA 而 ________，墨西哥的非技術勞工會 ________。',
        back: { href: '#a3', label: 'A3 四群勞工' },
        options: [
          { en: 'gain; gain', zh: '受益；受益', why: '非技術勞工在美國是稀少要素，不會受益。圈題的選項 A 就是這種說法。' },
          { en: 'gain; lose', zh: '受益；受損', why: '兩格都反了。非技術勞工在美國稀少、在墨西哥豐富，稀少的受損，豐富的受益。' },
          { en: 'lose; gain', zh: '受損；受益', why: '美國的非技術勞工是稀少要素，受損；墨西哥的非技術勞工是豐富要素，受益。和投影片的句子一樣。', correct: true },
          { en: 'lose; lose', zh: '受損；受損', why: '第一格對。但非技術勞工是墨西哥的豐富要素，貿易後受益。' }
        ],
        explain: '同一種勞工，在兩個國家的結果相反，因為它在美國是稀少要素，在墨西哥是豐富要素。投影片原句：<span lang="en">unskilled workers in the U.S. will lose from NAFTA, but it also predicts that unskilled workers in Mexico will gain</span>。'
      },
      {
        id: 'l28-own2', kind: 'own', source: '自編變化題', twist: '問工資',
        en: 'According to a Ricardian model, once Mexico trades with the U.S., wages in Mexico should',
        zh: '根據 Ricardian 模型，墨西哥和美國貿易之後，墨西哥的工資應該',
        back: { href: '#b1', label: 'B1 低工資就是被剝削嗎' },
        options: [
          { en: 'rise until they equal wages in the U.S.', zh: '上升到和美國的工資相等。', why: 'Ricardian 模型裡，生產力比較低的國家工資就比較低，不會相等。兩國要素價格均等是 Heckscher-Ohlin 模型的說法。' },
          { en: 'remain lower than those in the U.S., but rise relative to their pretrade level.', zh: '仍然比美國低，但比貿易前高。', why: '工資比較低是因為生產力低；比貿易前高是貿易帶來的好處。投影片的原句就是這樣寫。', correct: true },
          { en: 'remain lower than those in the U.S., and fall relative to their pretrade level.', zh: '仍然比美國低，而且比貿易前更低。', why: '前半對，後半錯。Table 12-3 裡，墨西哥勞工一小時買得到的高科技商品從 1/8 個增加到 1/4 個。' },
          { en: 'rise above those in the U.S., because Mexican firms now produce for export.', zh: '超過美國的工資，因為墨西哥廠商現在為出口而生產。', why: '做出口不會讓工資超過生產力比較高的國家。工資的高低跟著生產力走。' }
        ],
        explain: 'Ricardian 模型的兩個結論要一起記：墨西哥的工資 <span lang="en">remain lower</span>，原因是 <span lang="en">low productivity</span>；但 <span lang="en">rise relative to their pretrade level</span>。批評的人只看到前半句。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
