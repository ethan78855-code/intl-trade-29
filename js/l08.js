/* 第 8 關：產業內貿易（Ch8 圈題第 6 題）— 互動圖與題目 */
(function () {
  'use strict';

  var $ = GM.$;

  /* ───── 圖 1：兩種貿易的流向 ───── */
  (function fig1() {
    var fig = $('#fig1'), flow = $('#f1-flow');
    if (!fig || !flow) return;
    var DATA = {
      inter: {
        home: '資本多', foreign: '土地多', out: '汽車', inn: '糧食',
        note: '出口和進口是<b>不同產業</b>的東西。本國資本多，外國土地多，各自出口自己比較會做的。這是<b>產業間貿易</b>，原因是比較利益。'
      },
      intra: {
        home: '條件相近', foreign: '條件相近', out: '汽車', inn: '汽車',
        note: '出口和進口是<b>同一個產業</b>的東西。兩國的條件差不多，卻互相賣車，因為兩邊做的車款不一樣。這是<b>產業內貿易</b>，原因在下一節 A2。'
      }
    };
    function set(m) {
      var d = DATA[m];
      flow.dataset.mode = m;
      $('#f1-home').textContent = d.home;
      $('#f1-for').textContent = d.foreign;
      $('#f1-out').textContent = d.out;
      $('#f1-in').textContent = d.inn;
      $('#f1-note').innerHTML = d.note;
    }
    GM.segment($('.seg', fig), function (b) { set(b.dataset.m); });
    set('inter');
  })();

  /* ───── 圖 2：10 家車廠怎麼分布，貿易都是雙向 ─────
     課本 Table 8-1：整合後的市場 250 萬輛、10 家車廠、每家 25 萬輛。
     每家的車價相同，所以本國買家的 90 萬輛、外國買家的 160 萬輛都平均分給 10 家：
     每家賣 9 萬輛給本國買家、16 萬輛給外國買家。 */
  (function fig2() {
    var home = $('#f2-home'), foreign = $('#f2-for');
    var bars = GM.bars('#f2-bars', { unit: '萬輛', digits: 0 });
    if (!home || !foreign || !bars) return;
    var N = 10, TO_HOME = 9, TO_FOREIGN = 16;

    GM.range('#f2-k', function (k) {
      var i, h = '', f = '';
      for (i = 0; i < k; i++) h += '<i></i>';
      for (i = k; i < N; i++) f += '<i class="is-for"></i>';
      home.innerHTML = h;
      foreign.innerHTML = f;

      var ex = k * TO_FOREIGN, im = (N - k) * TO_HOME;
      $('#f2-ko').innerHTML = k + '<small>家</small>';
      $('#f2-hn').textContent = k;
      $('#f2-fn').textContent = N - k;
      bars.set([
        { label: '本國出口汽車', note: '賣給外國買家', value: ex },
        { label: '本國進口汽車', note: '買自外國車廠', value: im, cls: 'is-hull' }
      ], 9 * TO_FOREIGN);
      $('#f2-note').innerHTML =
        '本國的 <b>' + k + '</b> 家車廠，各賣 16 萬輛給外國買家，本國出口 ' + k + ' × 16 ＝ <b>' + ex + '</b> 萬輛。' +
        '外國的 <b>' + (N - k) + '</b> 家車廠，各賣 9 萬輛給本國買家，本國進口 ' + (N - k) + ' × 9 ＝ <b>' + im + '</b> 萬輛。';
    });
  })();

  /* ───── 圖 3：兩國越像，產業內貿易的比重越高（示意） ─────
     差距 v 從 0 到 10。本國出口汽車 50 + 5v，外國出口汽車 50 − 5v，外國出口糧食 10v。
     本國的出口等於進口，貿易是平衡的。 */
  (function fig3() {
    var bars = GM.bars('#f3-bars', { digits: 0 });
    if (!bars) return;

    GM.range('#f3-d', function (v) {
      var hc = 50 + 5 * v, fc = 50 - 5 * v, food = 10 * v;
      var intra = 2 * fc, inter = (hc - fc) + food;
      var share = intra / (intra + inter) * 100;

      bars.set([
        { label: '本國出口汽車', value: hc },
        { label: '外國出口汽車', value: fc },
        { label: '外國出口糧食', value: food, cls: 'is-mist' }
      ], 100);
      $('#f3-do').textContent = v;
      $('#f3-intra').textContent = intra;
      $('#f3-inter').textContent = inter;
      $('#f3-share').innerHTML = Math.round(share) + '<small>%</small>';

      var note;
      if (v === 0) {
        note = '兩國完全一樣。兩邊各出口 50 的汽車，全部互相抵得掉，貿易 <b>100%</b> 是產業內貿易。';
      } else if (v === 10) {
        note = '兩國差到最大。外國完全不出口汽車，只剩本國的汽車換外國的糧食，貿易全部是產業間貿易，產業內貿易是 <b>0</b>。';
      } else {
        note = '兩國的汽車出口裡，互相抵得掉的部分是產業內貿易：2 × ' + fc + ' ＝ <b>' + intra + '</b>。' +
          '本國多出口的汽車 ' + (hc - fc) + '，換外國的糧食 ' + food + '，是產業間貿易：<b>' + inter + '</b>。';
      }
      $('#f3-note').innerHTML = note;
    });
  })();

  /* ───── 圖 4：產業內貿易指數＋課本 Table 8-2 ───── */
  (function fig4() {
    var TABLE = [
      ['金屬加工機械', 'Metalworking Machinery', 0.97],
      ['無機化學品', 'Inorganic Chemicals', 0.97],
      ['發電機械', 'Power-Generating Machines', 0.86],
      ['醫藥製品', 'Medical and Pharmaceutical Products', 0.85],
      ['科學儀器', 'Scientific Equipment', 0.84],
      ['有機化學品', 'Organic Chemicals', 0.79],
      ['鋼鐵', 'Iron and Steel', 0.76],
      ['道路車輛', 'Road Vehicles', 0.70],
      ['辦公機器', 'Office Machines', 0.58],
      ['電信設備', 'Telecommuni\u00ADcations Equipment', 0.46],
      ['家具', 'Furniture', 0.30],
      ['成衣服飾', 'Clothing and Apparel', 0.11],
      ['鞋類', 'Footwear', 0.10]
    ];
    var HALF = 7;
    var b1 = GM.bars('#f4-bars1', {}), b2 = GM.bars('#f4-bars2', {});
    var sx = $('#f4-x'), sm = $('#f4-m');
    if (!b1 || !b2 || !sx || !sm) return;

    function paint() {
      var x = +sx.value, m = +sm.value;
      var lo = Math.min(x, m), avg = (x + m) / 2;
      var idx = avg > 0 ? lo / avg : 0;

      var best = 0;
      TABLE.forEach(function (r, i) {
        if (Math.abs(r[2] - idx) < Math.abs(TABLE[best][2] - idx) - 1e-9) best = i;
      });
      function row(r, i) {
        return { label: r[0], note: '<span lang="en">' + r[1] + '</span>', value: r[2], text: r[2].toFixed(2), cls: i === best ? 'is-buoy' : '' };
      }
      b1.set(TABLE.slice(0, HALF).map(function (r, i) { return row(r, i); }), 1);
      b2.set(TABLE.slice(HALF).map(function (r, i) { return row(r, i + HALF); }), 1);

      $('#f4-xo').textContent = x;
      $('#f4-mo').textContent = m;
      $('#f4-lo').textContent = lo;
      $('#f4-avg').textContent = GM.num(avg, 1);
      $('#f4-i').textContent = idx.toFixed(2);

      var near = TABLE[best];
      var note = '指數 ' + lo + ' ÷ ' + GM.num(avg, 1) + ' ＝ <b>' + idx.toFixed(2) + '</b>。';
      if (lo === 0) note += '只有出口、沒有進口，貿易完全單向，沒有產業內貿易。';
      else if (x === m) note += '出口和進口一樣多，貿易完全雙向。';
      note += 'Table 8-2 裡最接近的是' + near[0] + '（' + near[2].toFixed(2) + '）。';
      $('#f4-note').innerHTML = note;
    }
    GM.range(sx, paint);
    GM.range(sm, paint);
  })();

  /* ───── 圖 5：題目變形器 ───── */
  GM.morph('#fig5', {
    verdict: function (s) {
      var se = s.cost === 'scale economies';
      var mc = s.mkt === 'monopolistic competition';
      var intra = s.type === 'intra-industry trade';

      if (se && mc) {
        if (intra) return { ok: true, text: '規模經濟讓每一款商品集中在一個地方生產，壟斷性競爭代表產品有差異、兩國消費者都想要對方的款式。同一個產業的商品雙向流動，這就是圈題的正確答案。' };
        return { ok: false, text: '條件是對的，結論錯了。規模經濟加上產品差異化，帶來的是同一個產業的雙向貿易。inter-industry trade 要靠比較利益，這句話裡沒有提到兩國哪裡不一樣。' };
      }
      if (!se && !mc) {
        if (!intra) return { ok: true, text: '固定規模報酬加上完全競爭，是期中前 Ricardian 和 Heckscher-Ohlin 模型的假設。這時候貿易只能來自比較利益，各國出口不同產業的商品。' };
        return { ok: false, text: '固定規模報酬加上完全競爭，是期中前比較利益模型的假設。沒有規模經濟，也沒有產品差異化，同一種商品沒有理由雙向買賣，貿易會是 inter-industry trade。' };
      }
      if (se && !mc) {
        if (!intra) return { ok: true, title: '這句話說得通', text: '規模經濟配上完全競爭，是 Ch7 的外部規模經濟。那裡的結果是一個產業集中在一個國家生產，再拿去換別的產業的商品，貿易是單向的。不過這已經不是圈題在問的情況了。' };
        return { ok: false, text: '規模經濟配上完全競爭，是 Ch7 的外部規模經濟。那裡整個產業會集中在一個國家，這個產業的貿易只有單向，不會是 intra-industry trade。雙向貿易需要產品有差異。' };
      }
      return { ok: false, title: '這個組合兜不起來', text: '課本的壟斷性競爭模型一定有內部規模經濟：每家廠商都有固定成本，平均成本隨產量下降。把規模經濟拿掉，每一款商品在哪一國都能小量生產，就推不出貿易了。' };
    }
  });

  /* ───── 題目 ───── */
  var QUIZ = {
    stop: '08',
    code: 'CH08 Q06',
    questions: [
      {
        id: 'ch8-ex06', kind: 'circled', source: '老師圈題 Ch8 第 6 題',
        en: 'Two countries engaged in trade in products with scale economies, produced under conditions of monopolistic competition, are likely to be engaged in',
        zh: '兩個國家互相買賣有規模經濟、而且在壟斷性競爭下生產的產品，它們從事的很可能是',
        back: { href: '#a2', label: 'A2 為什麼互相賣車' },
        options: [
          { en: 'intra-industry trade.', zh: '產業內貿易。', why: '規模經濟讓每一款只在一個地方生產，產品差異化讓兩國消費者都想買對方的款式，同一個產業的商品就雙向流動。', correct: true },
          { en: 'price competition.', zh: '價格競爭。', why: '這是廠商搶生意的方式，不是一種貿易型態。題目問的是兩國從事哪一種貿易。' },
          { en: 'inter-industry trade.', zh: '產業間貿易。', why: '用一個產業換另一個產業，靠的是比較利益。題目給的條件是規模經濟和壟斷性競爭，得到的是同一個產業的雙向貿易。兩個字只差字首，最容易看錯。' },
          { en: 'Heckscher-Ohlinean trade.', zh: 'Heckscher-Ohlin 式的貿易。', why: 'Heckscher-Ohlin 模型的貿易來自兩國的要素稟賦不同，假設的是固定規模報酬和完全競爭，和題目的兩個條件剛好相反。' },
          { en: 'immiserizing trade.', zh: '使國家變窮的貿易。', why: 'immiserizing 是「使變窮」。課本用這個字講 immiserizing growth，也就是成長反而讓國家變差，和這一題的條件無關。' }
        ],
        explain: '題目給了兩個條件：scale economies 和 monopolistic competition。前者讓每款商品集中生產，後者代表產品有差異。兩個加起來，就是相似商品的雙向貿易，intra-industry trade。'
      },
      {
        id: 'f25-mc02', kind: 'exam', source: '2025 期末考第 2 題', twist: '換說法',
        en: 'Based on the monopolistic competition, when a country both exports and imports a similar type of commodity, the country is engaged in',
        zh: '根據壟斷性競爭模型，當一個國家同時出口也進口相似種類的商品，這個國家從事的是',
        back: { href: '#a1', label: 'A1 兩種貿易' },
        options: [
          { en: 'inter-industry trade', zh: '產業間貿易。', why: '產業間貿易是出口一個產業、進口另一個產業。題目說的是同一類商品又出口又進口。' },
          { en: 'constant returns to scale.', zh: '固定規模報酬。', why: '這是生產技術的性質，不是貿易型態。而且壟斷性競爭模型假設的是規模經濟，不是固定規模報酬。' },
          { en: 'intra-industry trade.', zh: '產業內貿易。', why: 'both exports and imports 加上 similar，就是產業內貿易的定義：相似商品的雙向交換。', correct: true },
          { en: 'perfect competition.', zh: '完全競爭。', why: '這是市場結構，不是貿易型態。題目一開頭就說了是 monopolistic competition。' },
          { en: 'different factor endowment.', zh: '要素稟賦不同。', why: '要素稟賦不同是 Heckscher-Ohlin 模型裡產業間貿易的原因，不是一種貿易型態，方向也和這一題相反。' }
        ],
        explain: '這題把圈題倒過來：不給條件，直接描述現象。關鍵字是 both exports and imports 和 similar type of commodity，對到投影片的 two-way exchanges of similar goods。'
      },
      {
        id: 'ch8-ex07', kind: 'ex', source: '老師練習題 Ch8 第 7 題', twist: '換問題',
        en: 'Intra-industry trade will tend to dominate trade flows when which of the following exists?',
        zh: '下列哪一種情況存在時，產業內貿易會傾向在貿易流量裡占多數？',
        back: { href: '#b2', label: 'B2 兩國越像，比重越高' },
        options: [
          { en: 'large differences between relative country factor availabilities', zh: '兩國的相對要素稟賦差異很大', why: '差異大，比較利益就明顯，各國專做不同的產業，占多數的會是產業間貿易。' },
          { en: 'small differences between relative country factor availabilities', zh: '兩國的相對要素稟賦差異很小', why: '兩國越像，越沒有理由拿一個產業去換另一個產業。規模經濟和產品差異化帶來的雙向貿易就成了主角。', correct: true },
          { en: 'homogeneous products that cannot be differentiated', zh: '沒辦法做出差異的同質產品', why: '產品都一樣，買哪一國的沒有差別，不會有雙向貿易。產業內貿易需要產品差異化。' },
          { en: 'constant cost industries', zh: '成本固定的產業', why: '成本不隨產量下降，就是沒有規模經濟。每一款在哪一國都能小量生產，不需要集中生產再出口。' },
          { en: 'uneven distribution of abundant resources between two countries', zh: '豐富的資源在兩國之間分布不平均', why: '資源分布不平均，等於要素稟賦差異大，和第一個選項是同一個方向，帶來的是產業間貿易。' }
        ],
        explain: '這題不問產業內貿易是什麼，改問它什麼時候占多數。記一句：兩國越像，產業內貿易的比重越高。其他選項不是讓比較利益變強，就是把規模經濟或產品差異化拿掉。'
      },
      {
        id: 'l08-own1', kind: 'own', source: '自編變化題', twist: '倒過來問',
        en: 'In the monopolistic competition model, which of the following lead to trade between similar countries with no comparative advantage differences between them?',
        zh: '在壟斷性競爭模型裡，下列哪一組因素，會讓彼此相似、沒有比較利益差別的國家之間發生貿易？',
        back: { href: '#a2', label: 'A2 為什麼互相賣車' },
        options: [
          { en: 'differences in relative factor endowments', zh: '相對要素稟賦的差異', why: '這是 Heckscher-Ohlin 模型的貿易原因。題目已經說兩國很像、沒有比較利益的差別。' },
          { en: 'differences in labor productivity', zh: '勞動生產力的差異', why: '這是 Ricardian 模型的貿易原因，同樣屬於比較利益。' },
          { en: 'product differentiation and internal economies of scale', zh: '產品差異化和內部規模經濟', why: '每一款只在一個地方生產，兩國消費者又都想要多樣的款式，所以很像的國家也會互相買賣。這是投影片的原句。', correct: true },
          { en: 'homogeneous products and constant returns to scale', zh: '同質產品和固定規模報酬', why: '兩個條件剛好都反了。產品一樣、又沒有規模經濟，很像的兩個國家就沒有理由貿易。' }
        ],
        explain: '圈題給條件、問結果；這題給結果、問條件。答案是成對出現的兩個詞：product differentiation 和 internal economies of scale，少一個都不行。'
      },
      {
        id: 'l08-own2', kind: 'own', source: '自編變化題', twist: '挑錯的',
        en: 'Which of the following statements about intra-industry trade is NOT correct?',
        zh: '下列關於產業內貿易的敘述，哪一個「不」正確？',
        back: { href: '#b3', label: 'B3 怎麼量，好處是什麼' },
        options: [
          { en: 'It refers to two-way exchanges of similar goods.', zh: '它指的是相似商品的雙向交換。', why: '這句是對的，是投影片給的定義。' },
          { en: 'It accounts for about 25–50% of world trade.', zh: '它大約占世界貿易的 25% 到 50%。', why: '這句是對的，是投影片的數字。' },
          { en: 'It is most prominent in the trade of manufactured goods among advanced industrial nations.', zh: '它在先進工業國家之間的製造品貿易裡最明顯。', why: '這句是對的。這些國家彼此很像，賣的又是可以做出差異的製造品。' },
          { en: 'A larger country stands to gain more from integration than a smaller country.', zh: '大國從整合得到的好處比小國多。', why: '這句說反了。小國原本的市場小、廠商少、價格高，整合後多出來的選擇和降價的幅度都比較大，得到比較多好處的是 smaller country。', correct: true },
          { en: 'It lets consumers benefit from a greater variety at a lower price.', zh: '它讓消費者用更低的價格買到更多樣的商品。', why: '這句是對的，是投影片列的第一個好處。' }
        ],
        explain: '題目問的是「不正確」的敘述，作答前先把 NOT 圈起來。四個對的選項都來自投影片，只有一個把 smaller 和 larger 對調了。'
      }
    ]
  };

  GM.gate(QUIZ);
})();
