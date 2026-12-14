/* 第 29 關：貿易與勞動標準（Ch12 圈題第 10 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$, $$ = GM.$$;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  /* ───── 圖 1：標準訂多高，訂單給誰 ───── */
  (function fig1() {
    var host = $('#f1-bars'), input = $('#f1-w');
    if (!host || !input) return;
    var RICH = 200, OTHER = 70, PER_DAY = 10;   /* 富國每件 200；窮國材料 50 + 運費 20；窮國一天做 10 件 */
    var b = GM.bars(host, { digits: 0, unit: '元' });
    var note = $('#f1-note');

    GM.range(input, function (w) {
      var labor = w / PER_DAY, poor = OTHER + labor;
      var cls = poor < RICH ? 'is-go' : (poor > RICH ? 'is-stop' : 'is-buoy');
      b.set([
        { label: '窮國工廠', note: '送到富國，每件', value: poor, cls: cls },
        { label: '富國工廠', note: '每件，不受標準影響', value: RICH, cls: 'is-hull' }
      ], 300);
      $('#f1-wo').innerHTML = fmt(w) + '<small>元</small>';
      $('#f1-pl').innerHTML = fmt(labor) + '<small>元</small>';
      $('#f1-pc').innerHTML = fmt(poor) + '<small>元</small>';
      var win = poor < RICH ? '窮國工廠' : (poor > RICH ? '富國工廠' : '一樣貴');
      $('#f1-win').textContent = win;
      note.classList.toggle('is-go', poor < RICH);
      note.classList.toggle('is-stop', poor >= RICH);
      if (w === 200) {
        note.innerHTML = '這是現在的情況：窮國工廠每件 <b>90</b> 元，比富國便宜 110 元，訂單給窮國工廠。';
      } else if (poor < RICH) {
        note.innerHTML = '日薪提高到 ' + fmt(w) + ' 元，窮國每件變成 <b>' + fmt(poor) + '</b> 元，還比富國便宜 ' + fmt(RICH - poor) + ' 元。窮國工人加薪，訂單也還在。';
      } else if (poor === RICH) {
        note.innerHTML = '日薪 1,300 元時，兩邊每件都是 <b>200</b> 元。窮國工廠原本的優勢，被標準整個抵銷掉了。';
      } else {
        note.innerHTML = '日薪要求到 ' + fmt(w) + ' 元，窮國每件變成 <b>' + fmt(poor) + '</b> 元，比富國貴 ' + fmt(poor - RICH) + ' 元。訂單回到富國工廠，這條標準等於一道進口障礙。';
      }
    });
  })();

  /* ───── 圖 2：反對的理由（分類） ───── */
  GM.sorter('#f2', {
    bins: [{ id: 'yes', label: '投影片的理由' }, { id: 'no', label: '不是投影片的理由' }],
    items: [
      { text: 'as a protectionist tool by import-competing producers in industrial countries', lang: 'en', bin: 'yes',
        why: '投影片的第一個理由：protectionist policy。富國怕進口的廠商可以拿標準擋進口。這也是圈題的正解。' },
      { text: '本國廠商達不到標準時，標準會被拿來當打官司的依據', bin: 'yes',
        why: '投影片的第二個理由：a basis for lawsuits。' },
      { text: '富國訂的標準，對低、中所得國家的廠商來說太貴', bin: 'yes',
        why: '投影片的第三個理由：standards set by high-income countries would be expensive。' },
      { text: 'to further neo-imperialist colonial exploitation', lang: 'en', bin: 'no',
        why: '字眼很重，但投影片沒有談帝國主義或殖民，給的理由是保護主義。' },
      { text: 'to charge these countries with crimes against child-labor standards at the Hague', lang: 'en', bin: 'no',
        why: '投影片說的是「打官司的依據」，不是到海牙的國際法庭控告國家犯罪。這個選項把它誇大了。' },
      { text: 'as a means of spreading U.S. Corporate Values and destroying local cultures', lang: 'en', bin: 'no',
        why: '「摧毀文化」是 Ch12 另一個爭議：trade and culture。和反對勞動標準無關。' },
      { text: 'to hinder investment in foreign-based multinational corporations', lang: 'en', bin: 'no',
        why: '投影片沒有提到跨國企業的投資，這是湊數的選項。' }
    ]
  });

  /* ───── 圖 3：補上資訊 ───── */
  (function fig3() {
    var crowd = $('#f3-crowd'), input = $('#f3-n'), seg = $('#f3-seg');
    if (!crowd || !input || !seg) return;
    var html = '';
    for (var i = 0; i < 100; i++) html += '<i></i>';
    crowd.innerHTML = html;
    var dots = $$('i', crowd);
    var info = false, n = 40;
    var note = $('#f3-note');

    function paint() {
      dots.forEach(function (d, k) {
        d.classList.toggle('is-care', k < n);
        d.classList.toggle('is-ok', k < n && info);
      });
      var ok = info ? n : 0;
      $('#f3-no').innerHTML = n + '<small>人</small>';
      $('#f3-ok').innerHTML = ok + '<small>件</small>';
      $('#f3-bad').innerHTML = (100 - ok) + '<small>件</small>';
      $('#f3-got').innerHTML = ok + '<small>/ ' + n + ' 人</small>';
      note.classList.toggle('is-go', info && n > 0);
      note.classList.toggle('is-stop', !info && n > 0);
      if (n === 0) {
        note.innerHTML = '沒有人在乎勞動條件時，有沒有資訊都一樣：大家都買 100 元的襯衫。';
      } else if (!info) {
        note.innerHTML = '看不出差別，沒有人願意多付 10 元。<b>' + n + '</b> 位在乎的消費者全部買到不合格的襯衫，合格工廠賣出 0 件。';
      } else {
        note.innerHTML = '有了認證，<b>' + n + '</b> 位在乎的消費者都買到合格的襯衫，合格工廠賣出 ' + n + ' 件。其他人照樣買便宜的，沒有人被禁止。';
      }
    }
    GM.range(input, function (v) { n = v; paint(); });
    GM.segment(seg, function (btn) { info = btn.dataset.v === 'on'; paint(); });
    paint();
  })();

  /* ───── 圖 4：環境顧志耐曲線 ───── */
  (function fig4() {
    var host = $('#f4-chart'), input = $('#f4-x');
    if (!host || !input) return;
    var PEAK = 45;
    var d = function (x) { var u = (x / PEAK) * Math.exp(1 - x / PEAK); return 100 * u * u; };
    var pts = [['A', 12], ['B', 25], ['C', 60], ['D', 85]];
    var x = +input.value, r = null;

    var p = GM.plot(host, {
      x: [0, 100], y: [0, 112],
      xLabel: '每人所得', yLabel: '環境破壞',
      aria: '環境顧志耐曲線：環境破壞隨每人所得先上升、後下降，呈倒 U 形',
      onDrag: function (vx) {
        var v = Math.max(4, Math.min(96, Math.round(vx)));
        if (v !== x && r) r.set(v);
      },
      draw: function (c) {
        c.fn(d, 3, 98, 'p-main', 96);
        c.vguide(PEAK, d(PEAK), 'p-soft');
        pts.forEach(function (pt) {
          var px = pt[1];
          c.dot(px, d(px), 'p-dot--hull');
          if (Math.abs(px - x) >= (c.compact ? 14 : 10)) c.label(px, d(px), pt[0], { dx: px < PEAK ? 10 : -10, dy: 22, anchor: px < PEAK ? 'start' : 'end', cls: 'p-lab--small' });
        });
        c.label(2, 6, c.compact ? '越富越髒' : '上升段：越富越髒', { cls: 'p-lab--small p-lab--mist' });
        c.label(99, 6, c.compact ? '越富越乾淨' : '下降段：越富越乾淨', { anchor: 'end', cls: 'p-lab--small p-lab--mist' });
        var y = d(x), at = '';
        pts.forEach(function (pt) { if (Math.abs(pt[1] - x) < 7) at = pt[0] + '：'; });
        c.vguide(x, y);
        c.dot(x, y, 'p-dot--fill');
        var pre = c.compact ? '' : '汙染';
        var txt = at + (Math.abs(x - PEAK) <= 5 ? '頂點附近' : (x < PEAK ? pre + '增加中' : pre + '減少中'));
        var anchor = x < 30 ? 'start' : (x > 70 ? 'end' : 'middle');
        c.label(x, y, txt, { dx: anchor === 'start' ? -6 : (anchor === 'end' ? 6 : 0), dy: -18, anchor: anchor, cls: 'p-lab--box' });
      }
    });

    r = GM.range(input, function (v) {
      x = v;
      if (p) p.redraw();
      var near = Math.abs(x - PEAK) <= 5;
      $('#f4-xo').textContent = x < 30 ? '低' : (x < 60 ? '中' : '高');
      $('#f4-stage').textContent = near ? '頂點附近' : (x < PEAK ? '上升段' : '下降段');
      $('#f4-force').textContent = near ? '兩邊相抵' : (x < PEAK ? '多生產' : '要環保');
      $('#f4-dir').textContent = near ? '差不多' : (x < PEAK ? '增加' : '減少');
    });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var labor = s.std === 'Labor';
      var dev = s.who === 'developing';
      var prot = s.use === 'as a protectionist tool';
      var name = labor ? '勞動標準' : '環境標準';
      if (dev && prot) {
        return { ok: true, text: labor
          ? '這就是圈題的正解：開發中國家擔心勞動標準被富國裡和進口競爭的廠商拿來當保護主義的工具。'
          : '換成環境標準也對。投影片談環境標準時，三個反對理由和勞動標準一字不差，第一個就是 protectionist policy。' };
      }
      if (!dev && prot) {
        return { ok: false, text: '方向反了。' + name + '是富國（industrial countries）提出的，可能受益的是富國的廠商；反對的是低、中所得國家的政府。富國不會擔心自己的標準被拿來保護自己。' };
      }
      if (dev && !prot) {
        return { ok: false, text: '反對的國家對了，理由錯了。「摧毀在地文化」是 Ch12 另一個爭議 trade and culture，不是開發中國家反對' + name + '的理由。投影片給的理由是保護主義、打官司的依據、太貴。' };
      }
      return { ok: false, text: '兩個地方都錯：反對' + name + '的是開發中國家（developing），擔心的是被當成保護主義工具，不是文化被摧毀。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '29',
    code: 'CH12 Q10',
    questions: [
      {
        id: 'ch12-ex10', kind: 'circled', source: '老師圈題 Ch12 第 10 題',
        en: 'Labor standards in trade are typically opposed by most developing countries who believe that they will be used',
        zh: '大多數開發中國家通常反對在貿易中訂定勞動標準，因為它們認為這些標準會被用來……',
        back: { href: '#a2', label: 'A2 開發中國家為什麼反對' },
        options: [
          { en: 'to further neo-imperialist colonial exploitation.', zh: '進一步進行新帝國主義的殖民剝削。', why: '字眼很重，但投影片沒有談帝國主義或殖民。投影片給的理由是保護主義、打官司的依據、太貴。' },
          { en: 'to charge these countries with crimes against child-labor standards at the Hague.', zh: '在海牙控告這些國家違反童工標準的罪行。', why: '投影片說標準可能成為 a basis for lawsuits（打官司的依據），不是到海牙的國際法庭控告國家犯罪，選項把它誇大了。' },
          { en: 'as a protectionist tool by import-competing producers in industrial countries.', zh: '被工業國家裡和進口競爭的生產者當成保護主義的工具。', why: '投影片原句：international standards could be used as a protectionist policy。富國怕進口的廠商可以拿「不合標準」擋掉開發中國家的出口。', correct: true },
          { en: 'as a means of spreading U.S. Corporate Values and destroying local cultures.', zh: '作為散播美國企業價值、摧毀在地文化的手段。', why: '「貿易摧毀文化」是 Ch12 另一個爭議（trade and culture），不是反對勞動標準的理由。' },
          { en: 'to hinder investment in foreign-based multinational corporations.', zh: '阻礙對外國跨國企業的投資。', why: '投影片沒有提到跨國企業的投資，是湊數的選項。' }
        ],
        explain: '關鍵字是 <span lang="en">protectionist</span>。勞動標準由富國訂，達不到的開發中國家廠商就賣不進來，受益的是富國裡 <span lang="en">import-competing</span> 的廠商。其他選項不是誇大，就是另一個爭議。'
      },
      {
        id: 'ch12-ex09', kind: 'ex', source: '老師練習題 Ch12 第 9 題', twist: '換問題',
        en: 'The proposal that trade agreements should include a system which monitors worker conditions and make the results available to consumers in the rich importing country',
        zh: '「貿易協定應納入一套監督勞工狀況的系統，並把結果公開給富裕進口國的消費者」這個提議……',
        back: { href: '#a3', label: 'A3 監督，然後公開' },
        options: [
          { en: 'is consistent with the Invisible Hand paradigm.', zh: '符合「看不見的手」的觀點。', why: '看不見的手是市場放著不管就會運作得好。這個提議要額外建立監督制度去補資訊，不是放著不管。' },
          { en: 'is consistent with the market failure approach.', zh: '符合「市場失靈」的處理方式。', why: '消費者看不出產品是在什麼勞動條件下做的（資訊不對稱），市場無法反映他們的偏好。公開資訊就是直接修正這個失靈。', correct: true },
          { en: 'is consistent with the Ricardian theory of comparative advantage.', zh: '符合李嘉圖的比較利益理論。', why: '李嘉圖模型講生產力差異決定誰出口什麼，沒有談監督勞動條件。' },
          { en: 'is consistent with the scale economies approach to trade theory.', zh: '符合規模經濟的貿易理論。', why: '規模經濟解釋產業聚集和產業內貿易，和消費者的資訊無關。' },
          { en: 'is consistent with the principles laid out by the WTO.', zh: '符合 WTO 訂下的原則。', why: '投影片沒有說這是 WTO 的原則。它只說這是低、中所得國家政府可能接受的做法。' }
        ],
        explain: '監督加上公開給消費者，是在補上「消費者看不到勞動條件」這個資訊缺口，屬於 <span lang="en">market failure approach</span>。投影片也提醒它效果有限，因為大多數工人不在出口部門。'
      },
      {
        id: 'f25-mc20', kind: 'exam', source: '2025 期末考第 20 題', twist: '換成定義',
        en: 'A place where an economic activity that is subject to strict environmental controls in some countries is moved to (sold to) other countries with less strict regulation is ______',
        zh: '某項經濟活動在某些國家受到嚴格的環境管制，被搬到（賣到）管制較寬鬆的其他國家，這個地方叫做 ______',
        back: { href: '#b3', label: 'B3 汙染避難所' },
        options: [
          { en: 'Pollution haven.', zh: '汙染避難所。', why: '整句就是投影片對 pollution haven 的定義，題目只是把名詞挖掉。', correct: true },
          { en: 'Pollution Halo.', zh: '汙染光環。', why: '投影片沒教。它是相反方向的說法：外國企業帶來比較乾淨的技術，讓當地環境變好。' },
          { en: 'Carbon leakage.', zh: '碳洩漏。', why: '投影片沒教。它描述排放轉移到管制較鬆國家的現象，不是題目問的「那個地方」，而且題目整句是 pollution haven 的原句。' },
          { en: 'Environmental free-rider zone.', zh: '環境搭便車區。', why: '不是課本的名詞，湊數的選項。' }
        ],
        explain: '題目從 <span lang="en">A place where</span> 開頭，問的是一個地方；後半句 <span lang="en">moved to (sold to) other countries with less strict regulation</span> 和投影片一字不差。'
      },
      {
        id: 'l29-own1', kind: 'own', source: '自編變化題', twist: '換主題',
        en: 'Environmental standards imposed by foreign countries are typically opposed by governments of low- and middle-income countries because',
        zh: '外國強加的環境標準，通常受到低、中所得國家政府反對，因為……',
        back: { href: '#b1', label: 'B1 環境標準' },
        options: [
          { en: 'such standards could be used as a protectionist policy by producers in high-income countries.', zh: '這些標準可能被高所得國家的生產者當成保護主義的政策。', why: '和勞動標準的理由一模一樣：國際標準可能被當成 protectionist policy。', correct: true },
          { en: 'international trade is the only cause of environmental degradation.', zh: '國際貿易是環境惡化的唯一原因。', why: '投影片說的剛好相反：沒有貿易，生產和消費本來就會汙染環境。' },
          { en: 'low- and middle-income countries already have stricter environmental standards than rich countries.', zh: '低、中所得國家的環境標準已經比富國嚴格。', why: '方向反了。投影片說低、中所得國家的環境標準比較寬鬆（lax）。' },
          { en: 'pollution in one country never causes negative externalities for other countries.', zh: '一個國家的汙染從來不會對其他國家造成負外部性。', why: '投影片說汙染可能造成對其他國家的負外部性，例如中國的生產造成韓國的空氣汙染。' }
        ],
        explain: '把圈題的 <span lang="en">labor</span> 換成 <span lang="en">environmental</span>，答案不變：開發中國家擔心標準被富國拿來當保護主義的工具。'
      },
      {
        id: 'l29-own2', kind: 'own', source: '自編變化題', twist: '名詞題',
        en: 'The environmental Kuznets curve describes the relationship between environmental degradation and income per person as',
        zh: '環境顧志耐曲線把環境惡化和每人所得之間的關係描述成……',
        back: { href: '#b2', label: 'B2 環境顧志耐曲線' },
        options: [
          { en: 'a straight line: degradation rises steadily as income rises.', zh: '一條直線：所得越高，環境惡化一路增加。', why: '只講對了前半段。富到一定程度後，人民願意付錢買更嚴格的環保，惡化會下降。' },
          { en: 'a U-shaped curve: degradation first falls and then rises.', zh: 'U 形：環境惡化先下降、後上升。', why: '方向剛好反了。EKC 是倒 U，先升後降。' },
          { en: 'an inverted U-shaped curve: degradation first rises and then falls.', zh: '倒 U 形：環境惡化先上升、後下降。', why: '先因為生產消費變多而惡化，再因為願意付錢買嚴格環保而改善。', correct: true },
          { en: 'a straight line: degradation falls steadily as income rises.', zh: '一條直線：所得越高，環境惡化一路減少。', why: '漏掉了前半段：窮國剛變富時，汙染會先增加。' },
          { en: 'a relationship between income per capita and income inequality.', zh: '每人所得和所得不平等之間的關係。', why: '這是原本的顧志耐曲線（Kuznets curve），不是環境版。環境版的縱軸是環境破壞。' }
        ],
        explain: '記住形狀和兩股力量：倒 U 形，上升段是生產消費變多，下降段是願意付錢買更嚴格的環保。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
