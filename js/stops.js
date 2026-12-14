/* 國貿通關 — 29 關的清單（全站共用：首頁、上下關導覽、通關後的下一關）
   id   關卡編號（檔名 NN.html）
   ch   章    q  老師練習題的題號    star  2025 期末考原題出過
   t    大標（用 | 分行）    topic 中文主題    en 英文主題 */
window.GM_CHAPTERS = [
  { ch: 7, zh: '外部規模經濟', en: 'External Economies of Scale and the International Location of Production' },
  { ch: 8, zh: '全球經濟中的廠商', en: 'Firms in the Global Economy: Export Decisions, Outsourcing, and Multinational Enterprises' },
  { ch: 9, zh: '貿易政策的工具', en: 'The Instruments of Trade Policy' },
  { ch: 10, zh: '貿易政策的政治經濟', en: 'The Political Economy of Trade Policy' },
  { ch: 11, zh: '開發中國家的貿易政策', en: 'Trade Policy in Developing Countries' },
  { ch: 12, zh: '貿易政策的爭議', en: 'Controversies in Trade Policy' }
];

window.GM_STOPS = [
  { id: '01', ch: 7, q: 1, t: '做越多，|越便宜', topic: '規模經濟', en: 'Economies of scale' },
  { id: '02', ch: 7, q: 5, t: '很多小廠，|也能便宜', topic: '外部規模經濟與完全競爭', en: 'External economies and perfect competition' },
  { id: '03', ch: 7, q: 14, t: '聚在一起，|好處有三個', topic: '產業聚集的三個來源', en: 'Why similar firms cluster' },
  { id: '04', ch: 7, q: 9, t: '貿易不一定|兩邊都賺', topic: '外部規模經濟下的貿易與福利', en: 'External economies, trade and welfare' },
  { id: '05', ch: 7, q: 10, star: true, t: '越做越熟，|越熟越便宜', topic: '學習曲線', en: 'Learning curve and dynamic increasing returns' },

  { id: '06', ch: 8, q: 1, t: '照邊際成本賣，|一定賠錢', topic: '規模經濟下的定價', en: 'Pricing under economies of scale' },
  { id: '07', ch: 8, q: 4, t: '市場變大，|又多又便宜', topic: '壟斷性競爭與市場規模', en: 'Monopolistic competition and market size' },
  { id: '08', ch: 8, q: 6, t: '你賣我車，|我也賣你車', topic: '產業內貿易', en: 'Intra-industry trade' },
  { id: '09', ch: 8, q: 10, t: '能賺錢，|不一定出口', topic: '貿易成本與出口決策', en: 'Trade costs and export decisions' },
  { id: '10', ch: 8, q: 14, t: '把生產|切一段出去', topic: '垂直與水平對外直接投資', en: 'Vertical and horizontal FDI' },

  { id: '11', ch: 9, q: 7, star: true, t: '小國課關稅，|自己全吞', topic: '小國的關稅', en: 'A tariff in a small country' },
  { id: '12', ch: 9, q: 10, t: '大國課關稅，|可能會賺', topic: '大國關稅的福利', en: 'Tariff welfare in a large country' },
  { id: '13', ch: 9, q: 9, t: '零件也課稅，|保護就縮水', topic: '有效保護率', en: 'Effective rate of protection' },
  { id: '14', ch: 9, q: 12, t: '補貼出口，|全國倒貼', topic: '出口補貼', en: 'Export subsidy' },
  { id: '15', ch: 9, q: 14, t: '自願少賣，|好處送給外國', topic: '自願出口設限', en: 'Voluntary export restraint' },

  { id: '16', ch: 10, q: 1, t: '拿掉關稅，|損失就消失', topic: '自由貿易的效率論點', en: 'The efficiency case for free trade' },
  { id: '17', ch: 10, q: 6, t: '關稅不高不低，|福利最大', topic: '最適關稅', en: 'Optimum tariff' },
  { id: '18', ch: 10, q: 8, t: '市場壞了，|關稅只是次佳', topic: '國內市場失靈與次佳理論', en: 'Domestic market failure and the second best' },
  { id: '19', ch: 10, q: 10, star: true, t: '受害的人多，|卻沒人出聲', topic: '集體行動問題', en: 'The problem of collective action' },
  { id: '20', ch: 10, q: 15, t: '都知道該開放，|卻都保護', topic: '囚犯困境與貿易談判', en: "Prisoner's dilemma and trade negotiations" },

  { id: '21', ch: 11, q: 3, t: '現在不會，|以後可能很強', topic: '幼稚產業論', en: 'The infant industry argument' },
  { id: '22', ch: 11, q: 4, t: '要保護，|先找出市場失靈', topic: '幼稚產業保護的條件', en: 'Market failure justifications' },
  { id: '23', ch: 11, q: 6, t: '擋住進口，|出口也受傷', topic: '進口替代工業化', en: 'Import-substituting industrialization' },
  { id: '24', ch: 11, q: 8, t: '保護了很久，|卻沒長大', topic: '進口替代的結果', en: 'Results of import substitution' },
  { id: '25', ch: 11, q: 9, t: '一起發生，|不等於因果', topic: '東亞奇蹟與出口導向', en: 'Export-oriented growth in East Asia' },

  { id: '26', ch: 12, q: 4, t: '知識被白用，|社會卻賺到', topic: '技術外溢與外部性', en: 'Technology and externalities' },
  { id: '27', ch: 12, q: 2, t: '補貼一點點，|嚇退對手', topic: '策略性貿易政策', en: 'Strategic trade policy (Brander–Spencer)' },
  { id: '28', ch: 12, q: 8, t: '貿易之後，|誰的薪水受傷', topic: '全球化與低技術勞工', en: 'Globalization and low-wage labor' },
  { id: '29', ch: 12, q: 10, t: '勞動標準，|也可能是保護', topic: '貿易與勞動標準', en: 'Labor standards and trade' }
];
