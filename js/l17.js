/* 第 17 關：最適關稅（Ch10 圈題第 6 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var num = GM.num;
  var sgn = function (v, d) { var s = num(v, d == null ? 2 : d); return v > 1e-9 && s !== '0' ? '+' + s : s; };

  /* 全關共用的例子（為了說明而舉的）：需求 P = 12 − Q，供給 P = 2 + Q，世界價格 4，大國吸收一半關稅 */
  var DEM = { a: 12, b: 1 }, SUP = { c: 2, d: 1 }, PW = 4;
  var mk = null;

  /* 用圖 1 的 GM.market 只算不畫：指定關稅和國家大小，回傳 calc() 的結果 */
  function at(t, large) {
    if (!mk) return null;
    var s = mk.state, t0 = s.t, l0 = s.large;
    s.t = t; s.large = large;
    var r = mk.calc();
    s.t = t0; s.large = l0;
    return r;
  }

  /* ───── 圖 1：大國關稅的面積 ───── */
  (function fig1() {
    if (!$('#f1-chart')) return;
    var bars = GM.bars('#f1-bars', { signed: true, digits: 2 });
    mk = GM.market('#f1-chart', {
      demand: DEM, supply: SUP, pw: PW, policy: 'tariff', t: 2, large: true, pass: 0.5,
      x: [0, 10.5], y: [0.5, 8.5],
      aria: '大國課關稅：國內價格上升一半的關稅，外國價格下跌一半，面積 a、b、c、d、e'
    });
    function paint() {
      var r = mk.calc(), ar = r.areas;
      bars.set([
        { label: '貿易條件利得', note: '+e', value: ar.e },
        { label: '效率損失', note: '−(b+d)', value: -(ar.b + ar.d) },
        { label: '全國福利', note: 'e−(b+d)', value: r.dW, total: true }
      ], 9);
      $('#f1-to').textContent = num(r.t, 1);
      $('#f1-p1').textContent = num(r.p1, 2);
      $('#f1-pf').textContent = num(r.pf, 2);
      $('#f1-m').innerHTML = num(r.m1, 2) + '<small>個</small>';
      $('#f1-w').textContent = sgn(r.dW);
      var note = $('#f1-note');
      var msg, cls = '';
      if (r.t === 0) msg = '自由貿易：沒有關稅，也就沒有 e 和 b + d。';
      else if (r.prohibitive) { msg = '關稅高到<b>完全沒有進口</b>：e 和關稅收入都是 0，只剩 b + d = <b>' + num(ar.b + ar.d, 2) + '</b>。'; cls = 'is-stop'; }
      else if (r.dW > 1e-9) { msg = 'e = <b>' + num(ar.e, 2) + '</b> 大於 b + d = <b>' + num(ar.b + ar.d, 2) + '</b>，全國<b>賺 ' + num(r.dW, 2) + '</b>。'; cls = 'is-go'; }
      else if (r.dW < -1e-9) { msg = 'b + d = <b>' + num(ar.b + ar.d, 2) + '</b> 已經超過 e = <b>' + num(ar.e, 2) + '</b>，全國<b>賠 ' + num(-r.dW, 2) + '</b>。'; cls = 'is-stop'; }
      else msg = 'e 和 b + d 剛好一樣大（都是 <b>' + num(ar.e, 2) + '</b>），全國福利和自由貿易一樣。';
      note.className = 'fig__note' + (cls ? ' ' + cls : '');
      note.innerHTML = msg;
    }
    GM.range('#f1-t', function (v) { mk.set({ t: v }); paint(); });
  })();

  /* ───── 圖 2：e 和 b + d 對關稅的曲線 ───── */
  (function fig2() {
    if (!$('#f2-chart') || !mk) return;
    var t = 1, rng = null;
    var eF = function (x) { return at(x, true).areas.e; };
    var bdF = function (x) { var a = at(x, true).areas; return a.b + a.d; };
    var p = GM.plot('#f2-chart', {
      x: [0, 6.4], y: [0, 9.6], h: 380,
      xLabel: '每單位關稅 t', yLabel: '面積',
      xTicks: [0, 1, 2, 3, 4, 5, 6], xTicksCompact: [0, 2, 4, 6], yTicks: [2, 4, 6, 8],
      aria: 'e 和 b 加 d 隨關稅變化的兩條線：e 先升後降，b 加 d 一路加速上升，兩線在關稅 4 相交',
      onDrag: function (x) {
        var v = Math.max(0, Math.min(6, Math.round(x * 2) / 2));
        if (v !== t && rng) rng.set(v);
      },
      draw: function (c) {
        var up = [], dn = [], up2 = [], dn2 = [], i, x;
        for (i = 0; i <= 40; i++) { x = 4 * i / 40; up.push([x, eF(x)]); dn.unshift([x, bdF(x)]); }
        for (i = 0; i <= 20; i++) { x = 4 + 2 * i / 20; up2.push([x, bdF(x)]); dn2.unshift([x, eF(x)]); }
        c.area(up.concat(dn), 'p-f-go is-dim');
        c.area(up2.concat(dn2), 'p-f-stop2');
        c.fn(eF, 0, 6, 'p-go', 80);
        c.fn(bdF, 0, 6, 'p-s', 80);
        c.label(3, eF(3), 'e', { dy: -12, anchor: 'middle', cls: 'p-lab--go p-lab--big' });
        c.label(5.9, bdF(5.9), 'b + d', { dx: -10, dy: 2, anchor: 'end', cls: 'p-lab--big' });
        var e = eF(t), bd = bdF(t);
        c.vguide(t, Math.max(e, bd));
        if (Math.abs(e - bd) > 1e-9) c.line(t, bd, t, e, 'p-main');
        c.dot(t, e, 'p-dot--go'); c.dot(t, bd);
        c.vguide(4, 4, 'p-soft');
        c.label(4, 0, c.compact ? '相交' : '相交在 t = 4', { dx: 8, dy: -10, cls: 'p-lab--small' });
      }
    });
    rng = GM.range('#f2-t', function (v) {
      t = v;
      if (p) p.redraw();
      var e = eF(v), bd = bdF(v);
      $('#f2-to').textContent = num(v, 1);
      $('#f2-e').textContent = num(e, 2);
      $('#f2-bd').textContent = num(bd, 2);
      $('#f2-w').textContent = sgn(e - bd);
    });
  })();

  /* ───── 圖 3：福利對關稅率（課本 Figure 10-2） ───── */
  (function fig3() {
    if (!$('#f3-chart') || !mk) return;
    var t = 2, large = true, rng = null;
    var W = function (x, lg) { return at(x, lg).dW; };
    var info = function (lg) { return lg ? { o: 2, p: 6 } : { o: 0, p: 3 }; };
    var p = GM.plot('#f3-chart', {
      x: [0, 8], y: [-11.5, 5], h: 400, hCompact: 360,
      xLabel: '每單位關稅 t', yLabel: '全國福利（和自由貿易相比）',
      xTicks: [0, 2, 4, 6, 8], yTicks: [-9, -6, -3, 0, 3],
      aria: function () { return large ? '大國的福利曲線：從 0 上升，關稅 2 時最高為 3，關稅 6 掉到 −9 之後持平' : '小國的福利曲線：從 0 一路下降，關稅 3 掉到 −9 之後持平'; },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(8, Math.round(x * 2) / 2));
        if (v !== t && rng) rng.set(v);
      },
      draw: function (c) {
        var k = info(large);
        c.line(0, 0, 8, 0, 'p-soft p-dash');
        c.fn(function (x) { return W(x, !large); }, 0, 8, 'p-soft p-dash', 160);
        c.fn(function (x) { return W(x, large); }, 0, 8, 'p-main', 160);
        c.label(8, 0, '自由貿易的水準', { dy: -8, anchor: 'end', cls: 'p-lab--small' });
        c.label(8, -9, c.compact ? 'No trade' : 'No trade（自給自足）', { dy: -10, anchor: 'end', cls: 'p-lab--small' });
        /* 最適關稅 */
        var wo = W(k.o, large);
        if (k.o > 0) c.vguide(k.o, wo);
        c.dot(k.o, wo, 'p-dot--go');
        c.label(k.o, wo, '最適關稅 t_{o}', { dx: k.o > 0 ? 0 : 10, dy: -14, anchor: k.o > 0 ? 'middle' : 'start', cls: 'p-lab--go' });
        /* 禁止性關稅 */
        c.vguide(k.p, -9);
        c.dot(k.p, -9);
        c.label(k.p, -9, '禁止性關稅 t_{p}', { dx: c.compact ? 4 : 0, dy: 24, anchor: c.compact ? 'start' : 'middle' });
        /* 目前的關稅 */
        var w = W(t, large);
        c.vguide(t, w, 'p-g-home');
        c.dot(t, w, 'p-dot--fill');
      }
    });
    function paint() {
      var r = at(t, large), k = info(large);
      if (p) p.redraw();
      $('#f3-to').textContent = num(t, 1);
      $('#f3-m').innerHTML = num(r.m1, 2) + '<small>個</small>';
      $('#f3-o').textContent = k.o;
      $('#f3-p').textContent = k.p;
      $('#f3-w').textContent = sgn(r.dW);
      var note = $('#f3-note'), msg, cls = '';
      if (t === 0) msg = '關稅是 0，就是自由貿易，福利變化是 0。';
      else if (r.prohibitive) {
        msg = (t > k.p ? '關稅已經超過禁止性關稅，再提高也沒差：' : '這就是<b>禁止性關稅</b>：') + '進口是 0，福利停在自給自足的 <b>−9</b>。'; cls = 'is-stop';
      } else if (!large) { msg = '小國沒有 e，任何關稅都只剩 b + d，福利 <b>' + sgn(r.dW) + '</b>。最適關稅是 0。'; cls = 'is-stop'; }
      else if (t < k.o) { msg = '還在爬坡：再多課一點，e 增加得比 b + d 多，福利 <b>' + sgn(r.dW) + '</b>。'; cls = 'is-go'; }
      else if (t === k.o) { msg = '山頂：這就是<b>最適關稅</b>，福利比自由貿易多 <b>3</b>。'; cls = 'is-go'; }
      else if (r.dW > 1e-9) { msg = '過了山頂：福利開始下降，但還比自由貿易好（<b>' + sgn(r.dW) + '</b>）。'; cls = 'is-go'; }
      else if (r.dW > -1e-9) msg = '福利掉回和自由貿易一樣：e 剛好等於 b + d。';
      else { msg = '比自由貿易還差：b + d 已經超過 e，福利 <b>' + sgn(r.dW) + '</b>。'; cls = 'is-stop'; }
      note.className = 'fig__note' + (cls ? ' ' + cls : '');
      note.innerHTML = msg;
    }
    rng = GM.range('#f3-t', function (v) { t = v; paint(); });
    GM.segment($('#f3-size'), function (b) { large = b.dataset.v === 'large'; paint(); });
  })();

  /* ───── 圖 4：外國補貼出口，世界價格下跌 ───── */
  (function fig4() {
    if (!$('#f4-chart')) return;
    var imp = true, s = 1, rng = null;
    var qd = function (pr) { return 10 - pr; }, qs = function (pr) { return pr; };
    var lo = function (pr) { return Math.min(qd(pr), qs(pr)); }, hi = function (pr) { return Math.max(qd(pr), qs(pr)); };
    function nums() {
      var p0 = imp ? 4 : 7, p1 = p0 - s;
      var cs = s * (qd(p0) + qd(p1)) / 2, ps = s * (qs(p0) + qs(p1)) / 2;
      return { p0: p0, p1: p1, cs: cs, ps: ps, w: cs - ps };
    }
    var p = GM.plot('#f4-chart', {
      x: [0, 10.5], y: [0, 10.5], h: 380,
      xLabel: '小麥的數量 Q', yLabel: '價格 P',
      aria: '日本的小麥供需圖：世界價格下跌時，消費者多得、麥農少賺',
      draw: function (c) {
        var n = nums();
        if (s > 0) {
          c.area([[0, n.p1], [0, n.p0], [lo(n.p0), n.p0], [lo(n.p1), n.p1]], 'p-f-box');
          c.area([[lo(n.p1), n.p1], [lo(n.p0), n.p0], [hi(n.p0), n.p0], [hi(n.p1), n.p1]], imp ? 'p-f-go' : 'p-f-stop');
        }
        c.line(0, 10, 10, 0, 'p-d');
        c.line(0, 0, 10.5, 10.5, 'p-s');
        c.label(9.6, 0.4, 'D', { dx: 6, dy: -10, cls: 'p-curve-d' });
        c.label(10, 10, 'S', { dx: c.compact ? -22 : 8, dy: 14, cls: 'p-curve-s' });
        c.hguide(n.p0, hi(n.p0));
        c.yTick(n.p0, num(n.p0, 2));
        if (s > 0) {
          c.hguide(n.p1, hi(n.p1), 'p-g-home');
          c.yTick(n.p1, num(n.p1, 2), { cls: 'p-tick--hot' });
        }
        c.label(hi(n.p0), n.p0, imp ? '進口' : '出口', { dx: 10, dy: 5, cls: 'p-lab--small' });
        c.dot(5, 5);
        c.label(5, 5, '不貿易 5', { dx: imp ? 12 : -12, dy: imp ? -10 : 18, anchor: imp ? 'start' : 'end', cls: 'p-lab--small' });
      }
    });
    function paint() {
      var n = nums();
      if (p) p.redraw();
      $('#f4-so').textContent = num(s, 2);
      $('#f4-cs').textContent = sgn(n.cs);
      $('#f4-ps').textContent = num(-n.ps, 2);
      $('#f4-w').textContent = sgn(n.w);
    }
    rng = GM.range('#f4-s', function (v) { s = v; paint(); });
    GM.segment($('#f4-who'), function (b) { imp = b.dataset.v === 'imp'; paint(); });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (st) {
      var smallT = st.size === 'small', largeC = st.who === 'large';
      if (smallT && largeC) return { ok: true, text: '大國壓得動世界價格，才有貿易條件利得 e；關稅小的時候 e 大於 b + d，福利上升。這就是圈題的正確答案 B。' };
      if (!smallT && largeC) return { ok: false, text: '國家對了，稅率錯了。大國的關稅太高時，b + d 長得比 e 快，福利下降；高到禁止進口（prohibitive tariff）就退回自給自足，比自由貿易還差。這是選項 D。' };
      if (smallT && !largeC) return { ok: false, text: '稅率對了，國家錯了。小國動不了世界價格，沒有 e，再小的關稅也只剩 b + d，最適關稅是 0。這是最容易選錯的選項 A。' };
      return { ok: false, text: '兩個詞都錯。小國沒有 e，課大關稅只會讓 b + d 變得更大，離自由貿易的最高福利越來越遠。這是選項 C。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '17',
    code: 'CH10 Q06',
    questions: [
      {
        id: 'ch10-ex06', kind: 'circled', source: '老師圈題 Ch10 第 6 題',
        en: 'The optimum tariff is most likely to apply to',
        zh: '最適關稅最可能適用在哪一種情況？',
        back: { href: '#a4', label: 'A4 對回老師圈的這一題' },
        options: [
          { en: 'a small tariff imposed by a small country.', zh: '小國課的小關稅。', why: '小國動不了世界價格，沒有貿易條件利得 e，再小的關稅也只剩 b + d。小國的最適關稅是 0。' },
          { en: 'a small tariff imposed by a large country.', zh: '大國課的小關稅。', why: '大國壓得動世界價格，有 e；關稅小的時候 e 大於 b + d，福利上升。福利最大的稅率是正的但不大。', correct: true },
          { en: 'a large tariff imposed by a small country.', zh: '小國課的大關稅。', why: '兩個都錯：小國沒有 e，關稅越大 b + d 越大，福利越低。' },
          { en: 'a large tariff imposed by a large country.', zh: '大國課的大關稅。', why: '國家對了，但關稅太高時 b + d 會超過 e，福利下降；高到禁止性關稅就退回自給自足。' },
          { en: 'an ad valorem tariff on a small country.', zh: '對小國課的從價關稅。', why: 'ad valorem 是從價稅，按進口品價值的比例課稅，只是課稅的方式，和稅率最適與否無關。而且主角又是小國。' }
        ],
        explain: '拆成兩個問題：誰課（只有 large country 才有 terms of trade gain）、課多少（e 跟著 t 長、b + d 跟著 t 的平方長，所以是 small tariff）。'
      },
      {
        id: 'ch10-ex07', kind: 'ex', source: '老師練習題 Ch10 第 7 題', twist: '換名詞',
        en: 'The prohibitive tariff is a tariff that',
        zh: '禁止性關稅是指哪一種關稅？',
        back: { href: '#b1', label: 'B1 禁止性關稅' },
        options: [
          { en: 'is so high that it eliminates imports.', zh: '高到讓進口完全消失。', why: 'prohibitive 是「把進口擋掉」。國內價格漲到不貿易時的水準，就沒有人進口，福利退回自給自足。', correct: true },
          { en: 'is so high that it causes undue harm to trade-partner economies.', zh: '高到對貿易夥伴造成過度傷害。', why: '定義看的是進口有沒有歸零，不是外國受害多少。而且進口歸零時，外國被壓價的 e 也沒了。' },
          { en: 'is so high that it causes undue harm to import competing sectors.', zh: '高到對進口競爭產業造成過度傷害。', why: '方向反了。高關稅保護的就是進口競爭產業，它們是得利的一方。' },
          { en: 'is so low that the government prohibits its use since it would lose an important revenue source.', zh: '低到政府禁止使用，因為會失去重要的收入來源。', why: '把 prohibitive 誤解成「政府禁止這個關稅」。它其實是很高的關稅，而且高到沒有進口時關稅收入是 0。' },
          { en: 'is so low that it causes domestic producers to leave the industry.', zh: '低到讓國內生產者退出這個產業。', why: '方向完全相反：禁止性關稅非常高，國內生產者是擴大生產。' }
        ],
        explain: '記一句話：so high that it eliminates imports。2025 期末考第 5 題就是這一題，只少了選項 C，答案一樣是 A。在福利曲線上，它是掉到 no trade 的那一點。'
      },
      {
        id: 'ch10-ex04', kind: 'ex', source: '老師練習題 Ch10 第 4 題', twist: '換方向',
        en: 'Trade theory suggests that Japan would gain from a subsidy the United States provides its grain farmers if the gains to Japanese consumers of wheat products more than offsets the losses to Japanese wheat farmers. This would occur as long as Japan',
        zh: '貿易理論認為，美國補貼自己的穀物農民時，只要日本小麥消費者的利得大於日本麥農的損失，日本就會受益。只要日本怎樣，這件事就會發生？',
        back: { href: '#b3', label: 'B3 外國補貼出口，進口國賺' },
        options: [
          { en: 'is a net importer in bilateral trade flows with the United States.', zh: '和美國的雙邊貿易是淨進口（逆差）。', why: '這是兩國之間所有商品加總的貿易差額，和小麥這一項無關。要看的是日本對小麥是進口還是出口。' },
          { en: 'is a net importer of wheat.', zh: '是小麥的淨進口國。', why: '補貼壓低小麥的世界價格。日本買的比種的多，消費者多得的就大於麥農少賺的，整體受益。', correct: true },
          { en: 'has a comparative advantage in wheat.', zh: '在小麥上有比較利益。', why: '有比較利益的話日本會出口小麥，是淨出口國。價格下跌時麥農的損失大於消費者的利得，日本整體受損。' },
          { en: 'has an absolute advantage in producing wheat.', zh: '在小麥生產上有絕對利益。', why: '絕對利益不決定貿易方向。重點還是日本對小麥是進口還是出口。' },
          { en: 'is involved in intra-industry trade with the United States.', zh: '和美國有產業內貿易。', why: '產業內貿易（Ch8）是同類產品互相買賣，沒有說日本對小麥是淨進口還是淨出口。' }
        ],
        explain: '外國補貼出口 → 世界價格下跌 → 進口國的消費者賺、生產者賠。消費者賺得比較多的條件，就是這項商品買的比種的多：net importer of wheat。'
      },
      {
        id: 'l17-own1', kind: 'own', source: '自編變化題', twist: '換主角',
        en: 'For a small country, the optimum tariff is',
        zh: '對小國來說，最適關稅是',
        back: { href: '#b2', label: 'B2 最適關稅的兩個限制' },
        options: [
          { en: 'the prohibitive tariff, because it protects domestic producers the most.', zh: '禁止性關稅，因為它對國內生產者的保護最多。', why: '最適看的是全國福利，不是生產者。禁止性關稅讓國家退回自給自足，福利最低。' },
          { en: 'a small positive tariff, because the terms of trade gain exceeds the efficiency loss.', zh: '一個小的正關稅，因為貿易條件利得大於效率損失。', why: '這是大國的理由。小國動不了世界價格，貿易條件利得是 0。' },
          { en: 'zero, because a small country cannot lower the world price of its imports.', zh: '零，因為小國無法壓低進口品的世界價格。', why: '小國沒有 e，任何關稅都只帶來 b + d。投影片說小國的全國福利在自由貿易時最高。', correct: true },
          { en: 'a large tariff, because tariff revenue rises with the tariff rate.', zh: '大關稅，因為關稅收入會隨稅率上升。', why: '關稅收入不會一直上升，稅率高到沒有進口時收入是 0。而且收入是從消費者轉過去的，不是全國多出來的。' }
        ],
        explain: '把圈題的主角換成小國。小國的 terms of trade gain 永遠是 0，所以 National welfare of a small country is highest with free trade，最適關稅就是 0。'
      },
      {
        id: 'l17-own2', kind: 'own', source: '自編變化題', twist: '問理由',
        en: 'For a large country, a small tariff will lead to',
        zh: '對大國來說，小關稅會導致',
        back: { href: '#a2', label: 'A2 為什麼關稅小的時候，e 比較大' },
        options: [
          { en: 'a decrease in national welfare, because the efficiency loss always exceeds the terms of trade gain.', zh: '全國福利下降，因為效率損失永遠大於貿易條件利得。', why: '效率損失跟著關稅的平方長，關稅小的時候很小，不會永遠比較大。' },
          { en: 'an increase in national welfare, because domestic consumers pay lower prices.', zh: '全國福利上升，因為國內消費者付比較低的價格。', why: '課關稅後國內價格是上升的，消費者是受損的一方。便宜的是外國賣家拿到的價格。' },
          { en: 'an increase in national welfare, because the terms of trade gain exceeds the efficiency loss.', zh: '全國福利上升，因為貿易條件利得大於效率損失。', why: '關稅小的時候 e 大約跟著 t 長，b + d 跟著 t 的平方長，所以 e 比較大，福利上升。', correct: true },
          { en: 'no change in national welfare, because tariff revenue exactly offsets the consumer loss.', zh: '全國福利不變，因為關稅收入剛好抵掉消費者的損失。', why: '消費者損失 a + b + c + d，政府收到 c + e，生產者得到 a，加起來是 e − (b + d)，不會剛好是 0。' },
          { en: 'the same national welfare as no trade.', zh: '和不貿易一樣的全國福利。', why: '退回不貿易的是禁止性關稅，不是小關稅。' }
        ],
        explain: '投影片說小關稅會讓大國的全國福利增加（increase in national welfare for a large country）。理由就是 e − (b + d) 在關稅小的時候是正的。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
