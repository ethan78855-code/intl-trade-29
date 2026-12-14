/* 國貿通關 — 名詞總表：搜尋和只看某一章 */
(function () {
  'use strict';
  var GM = window.GM;
  if (!GM) return;
  var $ = GM.$, $$ = GM.$$;

  var input = $('#tx-q'), seg = $('#tx-ch'), count = $('#tx-count'), none = $('#tx-none'), clear = $('#tx-clear');
  var groups = $$('.tx-group');
  var pick = 'all';

  function norm(s) { return String(s).toLowerCase().replace(/\s+/g, ' ').trim(); }

  function apply() {
    var q = norm(input.value);
    var shown = 0;
    groups.forEach(function (g) {
      var inGroup = 0;
      $$('.term', g).forEach(function (t) {
        var ok = true;
        if (pick === 'exam') ok = t.dataset.exam === '1';
        else if (pick !== 'all') ok = g.dataset.ch === pick;
        if (ok && q) ok = t.dataset.key.indexOf(q) >= 0;
        t.hidden = !ok;
        if (ok) inGroup += 1;
      });
      g.hidden = inGroup === 0;
      shown += inGroup;
    });
    count.innerHTML = '顯示<b>' + shown + '</b>個';
    none.hidden = shown > 0;
  }

  input.addEventListener('input', apply);
  GM.segment(seg, function (b) { pick = b.dataset.v; apply(); });
  clear.addEventListener('click', function () {
    input.value = '';
    pick = 'all';
    $$('button', seg).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === 'all' ? 'true' : 'false'); });
    apply();
    input.focus();
  });
  apply();
})();
