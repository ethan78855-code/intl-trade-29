/* 第 13 關：有效保護率（Ch9 圈題第 9 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;
  var n0 = function (v) { return GM.num(v, 0); };
  var STACK_H = 250;

  /* 把售價疊成「零件 + 零件的關稅 + 附加價值」的直條
     list: [{ cap, off, sumName, segs: [{ k: 'parts'|'tax'|'va'|'whole', v, name }] }] */
  function cols(host, max, list) {
    host.style.setProperty('--max', max);
    host.innerHTML = list.map(function (c) {
      var total = 0;
      var segs = c.segs.map(function (s) {
        total += s.v;
        var px = s.v / max * STACK_H;
        var size = px < 27 ? ' is-tiny' : (px < 50 ? ' is-thin' : '');
        return '<div class="l13-seg l13-seg--' + s.k + size + '" style="--v:' + s.v + '">' +
          '<span>' + s.name + '</span><b>' + n0(s.v) + '</b></div>';
      }).join('');
      return '<div class="l13-col' + (c.off ? ' is-off' : '') + '">' +
        '<div class="l13-col__stack">' + segs +
          '<p class="l13-col__sum" style="--v:' + total + '"><small>' + (c.sumName || '售價') + '</small>' + n0(total) + '</p>' +
        '</div>' +
        '<p class="l13-col__cap">' + c.cap + '</p></div>';
    }).join('');
  }

  /* ───── 圖 1：筆電工廠的附加價值 ───── */
  (function fig1() {
    var host = $('#f1-cols'), sp = $('#f1-p'), sc = $('#f1-c');
    if (!host || !sp || !sc) return;
    var MAX = 36000;

    function draw() {
      var p = +sp.value, c = +sc.value, va = p - c;
      cols(host, MAX, [{
        cap: '一台筆電', sumName: '售價',
        segs: [{ k: 'parts', v: c, name: '零件' }, { k: 'va', v: va, name: '附加價值' }]
      }]);
      $('#f1-po').innerHTML = n0(p) + '<small>元</small>';
      $('#f1-co').innerHTML = n0(c) + '<small>元</small>';
      $('#f1-price').innerHTML = n0(p) + '<small>元</small>';
      $('#f1-cost').innerHTML = n0(c) + '<small>元</small>';
      $('#f1-va').innerHTML = n0(va) + '<small>元</small>';
      $('#f1-share').innerHTML = GM.num(va / p * 100, 1) + '<small>%</small>';
    }
    GM.range(sp, draw);
    GM.range(sc, draw);
  })();

  /* ───── 圖 2：投影片的汽車例子，一步一步 ───── */
  (function fig2() {
    var fig = $('#fig2'), host = $('#f2-cols'), note = $('#f2-note');
    if (!fig || !host || !note) return;

    var FREE = {
      cap: '自由貿易', sumName: '車價',
      segs: [{ k: 'parts', v: 6000, name: '零件' }, { k: 'va', v: 2000, name: '附加價值' }]
    };
    var WHOLE = [{ k: 'whole', v: 10000, name: '8,000 × 1.25' }];
    var SPLIT = [{ k: 'parts', v: 6000, name: '零件' }, { k: 'va', v: 4000, name: '附加價值' }];
    var NOTES = [
      '自由貿易的附加價值 = 8,000 − 6,000 = <b>2,000</b>',
      '國內的車價 = 8,000 × 1.25 = <b>10,000</b>',
      '課稅後的附加價值 = 10,000 − 6,000 = <b>4,000</b>',
      '有效保護率 = (4,000 − 2,000) ÷ 2,000 = <b>100%</b>'
    ];

    GM.steps(fig, {
      onStep: function (i) {
        cols(host, 10000, [FREE, {
          cap: '課 25% 關稅', sumName: '車價', off: i === 0,
          segs: i < 2 ? WHOLE : SPLIT
        }]);
        note.innerHTML = NOTES[i];
      }
    });
  })();

  /* ───── 圖 3：成品的稅和零件的稅 ───── */
  (function fig3() {
    var host = $('#f3-cols'), sf = $('#f3-tf'), si = $('#f3-ti'), note = $('#f3-note');
    if (!host || !sf || !si || !note) return;
    var PW = 8000, PARTS = 6000, V0 = 2000, MAX = 12000;

    function say(tf, ti, erp, price) {
      var e = GM.num(erp, 1) + '%';
      if (tf === 0 && ti === 0) return ['', '兩種稅都沒有課，這就是自由貿易。附加價值是 2,000，有效保護率是 <b>0%</b>。'];
      if (ti === 0) return ['', '零件沒有課稅，車價多出來的 ' + n0(price - PW) + ' 全部變成附加價值。有效保護率 <b>' + e + '</b>，是汽車關稅 ' + tf + '% 的 4 倍。'];
      if (tf === 0) return ['is-stop', '汽車沒有課稅，車價不變，零件卻變貴了。附加價值比自由貿易還少，有效保護率是負的：<b>' + e + '</b>。'];
      if (ti < tf) return ['', '零件的稅率（' + ti + '%）比汽車的（' + tf + '%）低。有效保護率 <b>' + e + '</b>，還是比名目稅率 ' + tf + '% 高，但已經比零件不課稅時的 ' + (4 * tf) + '% 少了。'];
      if (ti === tf) return ['', '兩種稅率一樣，都是 ' + tf + '%。車價和零件成本等比例上漲，附加價值也剛好多 ' + tf + '%：有效保護率 <b>' + e + '</b>，等於名目稅率。'];
      if (erp > 0) return ['', '零件的稅率（' + ti + '%）比汽車的（' + tf + '%）高。有效保護率只剩 <b>' + e + '</b>，比名目稅率 ' + tf + '% 還低。'];
      if (erp === 0) return ['', '零件的稅率（' + ti + '%）比汽車的（' + tf + '%）高。車價多出來的和零件多付的剛好一樣多，附加價值沒有變，有效保護率是 <b>0%</b>。'];
      return ['is-stop', '零件的稅率（' + ti + '%）比汽車的（' + tf + '%）高。零件多付的比車價多出來的還多，附加價值比自由貿易還少，有效保護率是負的：<b>' + e + '</b>。'];
    }

    function draw() {
      var tf = +sf.value, ti = +si.value;
      var price = PW * (1 + tf / 100), tax = PARTS * ti / 100, va = price - PARTS - tax;
      var erp = Math.round((va - V0) / V0 * 1000) / 10;
      var segs = [{ k: 'parts', v: PARTS, name: '零件' }];
      if (tax > 0) segs.push({ k: 'tax', v: tax, name: '關稅' });
      segs.push({ k: 'va', v: va, name: '附加價值' });
      cols(host, MAX, [
        { cap: '自由貿易', sumName: '車價', segs: [{ k: 'parts', v: PARTS, name: '零件' }, { k: 'va', v: V0, name: '附加價值' }] },
        { cap: '課稅之後', sumName: '車價', segs: segs }
      ]);
      $('#f3-tfo').innerHTML = tf + '<small>%</small>';
      $('#f3-tio').innerHTML = ti + '<small>%</small>';
      $('#f3-price').textContent = n0(price);
      $('#f3-cost').textContent = n0(PARTS + tax);
      $('#f3-va').textContent = n0(va);
      $('#f3-erp').innerHTML = GM.num(erp, 1) + '<small>%</small>';
      var s = say(tf, ti, erp, price);
      note.className = 'fig__note' + (s[0] ? ' ' + s[0] : '');
      note.innerHTML = s[1];
    }
    GM.range(sf, draw);
    GM.range(si, draw);
  })();

  /* ───── 圖 4：有效保護率隨零件稅率下降 ───── */
  (function fig4() {
    var host = $('#f4-chart'), st = $('#f4-t'), sa = $('#f4-a');
    if (!host || !st || !sa) return;
    var TF = 25, PW = 8000, XMAX = 42;
    var ti = +st.value, a = +sa.value / 100;
    var rT = null;
    var erpAt = function (t) { return (TF - a * t) / (1 - a); };
    var pct = function (v) { return { v: v, t: GM.num(v, 0) + '%' }; };

    var pl = GM.plot(host, {
      x: [0, XMAX], y: [-60, 150],
      xLabel: '零件的關稅', yLabel: '有效保護率',
      xTicks: [0, 10, 20, 30, 40].map(pct),
      xTicksCompact: [0, 20, 40].map(pct),
      yTicks: [-50, 0, 50, 100, 150].map(pct),
      aria: function () {
        return '有效保護率隨零件關稅上升而下降的直線。汽車關稅固定 25%，零件佔車價 ' + Math.round(a * 100) +
          '%。目前零件關稅 ' + ti + '%，有效保護率 ' + GM.num(erpAt(ti), 1) + '%。';
      },
      onDrag: function (x) {
        var v = Math.max(0, Math.min(40, Math.round(x / 5) * 5));
        if (rT && v !== ti) rT.set(v);
      },
      draw: function (c) {
        var e = erpAt(ti);
        c.area([[0, 0], [XMAX, 0], [XMAX, -60], [0, -60]], 'p-f-stop2');
        c.line(0, 0, XMAX, 0, 'p-soft p-thin');
        c.line(0, TF, XMAX, TF, 'p-soft p-dash p-thin');
        c.fn(erpAt, 0, XMAX, 'p-main', 2);
        c.vguide(ti, e);
        c.hguide(e, ti);
        c.dot(TF, TF, 'p-dot--fill');
        c.dot(ti, e);
        /* 數字固定放在右上角：那一帶永遠是空的，不會壓到線 */
        c.label(XMAX, 150, '現在的有效保護率', { anchor: 'end', dy: 16, cls: 'p-lab--small p-lab--mist' });
        c.label(XMAX, 150, GM.num(e, 1) + '%', { anchor: 'end', dy: 42, cls: 'p-lab--big p-lab--box' });
      }
    });

    function upd() {
      var v0 = PW * (1 - a);
      var v1 = PW * (1 + TF / 100) - PW * a * (1 + ti / 100);
      $('#f4-to').innerHTML = ti + '<small>%</small>';
      $('#f4-ao').innerHTML = Math.round(a * 100) + '<small>%</small>';
      $('#f4-v0').textContent = n0(v0);
      $('#f4-v1').textContent = n0(v1);
      $('#f4-erp').innerHTML = GM.num(erpAt(ti), 1) + '<small>%</small>';
      if (pl) pl.redraw();
    }
    rT = GM.range(st, function (v) { ti = v; upd(); });
    GM.range(sa, function (v) { a = v / 100; upd(); });
  })();

  /* ───── 圖 5：題目變形器 ───── */
  (function fig5() {
    var fig = $('#fig5'), keep = $('#f5-keep');
    if (!fig) return;

    var TEXT = {
      'adds|parts': {
        'decrease': '零件變貴，電腦的售價沒變，電腦廠的附加價值變小。這就是圈題的正確答案。',
        'increase': '稅是課在電腦廠「買」的零件上：成本上升、售價沒變，附加價值變小，保護是減少。看到 tariff 就選 increase，是這一題最常見的錯。',
        'remain the same': '沒變的是電腦的名目稅率。有效保護率看的是附加價值，零件一變貴，附加價值變小，它就跟著下降。'
      },
      'removes|parts': {
        'increase': '取消零件的關稅，零件變便宜，電腦的售價沒變，附加價值變大，保護變多。把圈題倒過來問就是這樣。',
        'decrease': '這次取消的是零件的關稅，電腦廠的成本下降，附加價值變大，保護是變多，不是變少。',
        'remain the same': '零件變便宜了，附加價值變大，有效保護率會上升，不會不變。'
      },
      'adds|final': {
        'increase': '對進口電腦加課關稅，國內的電腦可以賣得更貴，零件成本沒變，附加價值變大。A2 的汽車例子就是這種情況。',
        'decrease': '這次稅是課在電腦廠「賣」的成品上：售價上升、零件成本沒變，附加價值變大，保護是變多。',
        'remain the same': '成品的售價上升，零件成本沒變，附加價值變大，有效保護率會上升。'
      },
      'removes|final': {
        'decrease': '取消電腦的關稅，電腦的售價跌回世界價格，零件成本沒變，附加價值變小，保護減少。',
        'increase': '取消的是成品的關稅，電腦的售價下跌，附加價值變小，保護是減少。',
        'remain the same': '成品的售價下跌，附加價值變小，有效保護率會下降，不會不變。'
      }
    };

    GM.morph(fig, {
      verdict: function (s) {
        var fin = s.good === 'computers';
        var adds = s.act === 'adds';
        if (keep) keep.textContent = fin ? 'semi-conductor components' : 'computers';
        var up = adds === fin;
        var ok = s.dir === (up ? 'increase' : 'decrease');
        return { ok: ok, text: TEXT[s.act + '|' + (fin ? 'final' : 'parts')][s.dir] };
      }
    });
  })();

  /* ───── 圖 6：六種說法 ───── */
  GM.sorter('#f6-sorter', {
    bins: [{ id: 'up', label: '上升' }, { id: 'down', label: '下降' }, { id: 'same', label: '不變' }],
    items: [
      { lang: 'en', bin: 'up', text: 'The government raises the tariff on imported autos; auto parts remain duty-free.',
        why: '成品的關稅提高，車價上升，零件成本沒變，車廠的附加價值變大。' },
      { lang: 'en', bin: 'down', text: 'The government puts a new tariff on imported auto parts; the tariff on autos stays the same.',
        why: '零件變貴，車價沒變，附加價值變小。和圈題是同一種情況。' },
      { lang: 'en', bin: 'up', text: 'The government abolishes the tariff on the imported steel that automakers use as an input.',
        why: 'steel 在這裡是車廠買來的投入。投入的關稅取消，成本下降，附加價值變大。' },
      { lang: 'en', bin: 'down', text: 'The government cuts the tariff on imported computers; tariffs on components are unchanged.',
        why: '成品的關稅降低，電腦的售價下跌，零件成本沒變，附加價值變小。' },
      { lang: 'en', bin: 'same', text: 'The government adds a tariff on imported shoes. Computer makers neither sell shoes nor use them as inputs.',
        why: '鞋子不是電腦廠賣的成品，也不是它買的投入。售價和成本都沒變，附加價值不變。' },
      { lang: 'en', bin: 'down', text: 'Computer makers must now pay a 10% tariff on the imported chips they use, while the tariff on computers is still 20%.',
        why: '不用比 10% 和 20% 誰大，看變動就好：晶片從不用繳稅變成要繳 10%，成本上升，附加價值變小，有效保護率比原本低。' }
    ]
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '13',
    code: 'CH09 Q09',
    questions: [
      {
        id: 'ch9-ex09', kind: 'circled', source: '老師圈題 Ch9 第 9 題',
        en: 'If the tariff on computers is not changed, but the government then adds hitherto nonexistent tariffs on imported semi-conductor components, then the effective rate of protection in the computer industry will',
        zh: '如果電腦的關稅沒有改變，但政府接著對進口的半導體零件加課原本沒有的關稅，那麼電腦產業的有效保護率會',
        back: { href: '#a3', label: 'A3 零件也課稅' },
        options: [
          { en: 'decrease', zh: '下降。', why: '零件變貴，電腦的售價沒變，電腦廠的附加價值變小，有效保護率就下降。', correct: true },
          { en: 'increase.', zh: '上升。', why: '稅是課在電腦廠買的零件上，不是課在它賣的電腦上。成本上升、售價不變，保護是變少。' },
          { en: 'remain the same.', zh: '維持不變。', why: '沒變的是電腦的名目稅率。有效保護率看的是附加價值，零件一變貴它就跟著變。' },
          { en: 'depend on whether computers are PCs or "Supercomputers."', zh: '要看電腦是個人電腦還是「超級電腦」。', why: '不管是哪一種電腦，只要用到被課稅的零件，成本都會上升。電腦的種類不影響方向。' },
          { en: 'no longer apply.', zh: '不再適用。', why: '有效保護率只是一個算出來的比例，零件課不課稅都算得出來，沒有不適用的問題。' }
        ],
        explain: '先看稅課在誰身上：semi-conductor components 是電腦廠買的零件。零件變貴、電腦的售價沒變，value added 變小，所以 effective rate of protection 下降。'
      },
      {
        id: 'ch9-ex08', kind: 'ex', source: '老師練習題 Ch9 第 8 題', twist: '問定義',
        en: 'The effective rate of protection measures',
        zh: '有效保護率衡量的是',
        back: { href: '#b2', label: 'B2 定義題' },
        options: [
          { en: 'the "true" ad valorum value of a tariff.', zh: '關稅「真正的」從價稅率。', why: '把從量關稅換算成百分比，得到的還是對成品價格的稅率，沒有把零件算進去。原卷把 ad valorem 拼成 ad valorum。' },
          { en: 'the protection given by the tariff to domestic value added.', zh: '關稅給國內附加價值的保護。', why: '有效保護率看的是關稅讓國內廠商的附加價值多了幾成。關鍵字是 value added。', correct: true },
          { en: 'the efficiency with which the tariff is collected at the customhouse.', zh: '海關徵收關稅的效率。', why: 'effective 和 efficiency 只是長得像。海關收稅快不快，和保護多少無關。' },
          { en: 'the quota equivalent value of a tariff.', zh: '關稅換算成等值配額的數值。', why: '這是在比較關稅和進口配額，和附加價值無關。' },
          { en: 'the difference between domestic and foreign prices of the import.', zh: '進口品在國內和國外的價差。', why: '價差是關稅本身造成的，只看成品的價格，沒有扣掉零件的成本。' }
        ],
        explain: '五個選項裡只有 B 提到 value added。有效保護率的定義就是：關稅讓國內附加價值增加的比例。'
      },
      {
        id: 'l13-own1', kind: 'own', source: '自編變化題', twist: '換方向',
        en: 'If the tariff on computers is not changed, but the government then eliminates the existing tariffs on imported semi-conductor components, then the effective rate of protection in the computer industry will',
        zh: '如果電腦的關稅沒有改變，但政府接著取消原本對進口半導體零件課的關稅，那麼電腦產業的有效保護率會',
        back: { href: '#a3', label: 'A3 零件也課稅' },
        options: [
          { en: 'decrease.', zh: '下降。', why: '這是圈題的答案。這一題方向反過來：零件變便宜，附加價值變大。' },
          { en: 'increase.', zh: '上升。', why: '零件的關稅取消，電腦廠的成本下降，售價沒變，附加價值變大，有效保護率上升。', correct: true },
          { en: 'remain the same.', zh: '維持不變。', why: '電腦的名目稅率不變，但零件變便宜，附加價值變大了。' },
          { en: 'no longer apply.', zh: '不再適用。', why: '零件不課稅時一樣算得出有效保護率，A2 的汽車例子就是零件不課稅的情況。' }
        ],
        explain: '和圈題只差一個詞：adds 換成 eliminates。零件的關稅從有變無，成本下降，value added 變大，答案就從 decrease 變成 increase。'
      },
      {
        id: 'l13-own2', kind: 'own', source: '自編變化題', twist: '換成數字',
        en: 'A television sells for $500 in world markets, and the parts needed to make it cost $400. If the country puts a 10% tariff on imported televisions and no tariff on parts, the effective rate of protection for home television assemblers is',
        zh: '一台電視在世界市場賣 500 美元，做一台需要的零件成本是 400 美元。如果這個國家對進口電視課 10% 的關稅，零件不課稅，國內電視組裝廠的有效保護率是',
        back: { href: '#a2', label: 'A2 有效保護率' },
        options: [
          { en: '10%', zh: '10%', why: '這是名目稅率。有效保護率要看附加價值變了幾成。' },
          { en: '12.5%', zh: '12.5%', why: '這是把多出來的 50 美元除以零件成本 400。分母應該是自由貿易時的附加價值 100。' },
          { en: '50%', zh: '50%', why: '自由貿易的附加價值是 500 − 400 = 100。課稅後售價 550，附加價值 150。(150 − 100) ÷ 100 = 50%。', correct: true },
          { en: '150%', zh: '150%', why: '150 是課稅後的附加價值。要算的是變化佔原本的幾成：(150 − 100) ÷ 100。' }
        ],
        explain: '四步：自由貿易的附加價值 100；課稅後售價 550、零件 400；課稅後的附加價值 150；(150 − 100) ÷ 100 = 50%。零件佔售價的八成，10% 的關稅就放大成 50%。'
      },
      {
        id: 'l13-own3', kind: 'own', source: '自編變化題', twist: '兩種稅一起課',
        en: 'Automobiles sell in world markets for $8,000 and are made from parts worth $6,000. If the country puts a 25% tariff on imported autos and a 20% tariff on imported parts, the effective rate of protection for home auto assembly firms is',
        zh: '汽車在世界市場賣 8,000 美元，做一台要用掉價值 6,000 美元的零件。如果這個國家對進口汽車課 25% 的關稅，對進口零件課 20% 的關稅，國內汽車組裝廠的有效保護率是',
        back: { href: '#b1', label: 'B1 名目稅率和有效保護率' },
        options: [
          { en: '5%', zh: '5%', why: '這是把兩個稅率直接相減（25% − 20%）。有效保護率要用附加價值算。' },
          { en: '25%', zh: '25%', why: '這是汽車的名目稅率。零件的稅率也是 25% 的時候，有效保護率才會剛好等於它。' },
          { en: '40%', zh: '40%', why: '車價 8,000 × 1.25 = 10,000，零件 6,000 × 1.2 = 7,200，附加價值 2,800。(2,800 − 2,000) ÷ 2,000 = 40%。', correct: true },
          { en: '100%', zh: '100%', why: '這是零件完全不課稅時的答案（投影片的例子）。零件課了 20%，保護就縮水。' },
          { en: '140%', zh: '140%', why: '2,800 ÷ 2,000 = 140% 是課稅後的附加價值相當於原本的幾成。要算的是增加的部分：800 ÷ 2,000。' }
        ],
        explain: '零件的稅率（20%）比汽車的（25%）低，所以有效保護率還是高於名目稅率 25%，但比零件不課稅時的 100% 低很多。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
