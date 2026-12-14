/* 國貿通關 — 首頁：把這台裝置上的通關紀錄畫到貨櫃上 */
(function () {
  'use strict';
  var GM = window.GM;
  if (!GM) return;
  var $ = GM.$, $$ = GM.$$, stops = GM.stops;

  function paint() {
    var saved = GM.Store.read().stops || {};
    var cleared = 0, next = null;

    stops.forEach(function (s) {
      var ok = !!(saved[s.id] && saved[s.id].cleared);
      if (ok) cleared += 1; else if (!next) next = s;
      $$('[data-stop="' + s.id + '"]').forEach(function (el) {
        el.classList.toggle('is-cleared', ok);
        el.classList.remove('is-next');
      });
    });
    if (next) {
      $$('[data-stop="' + next.id + '"]').forEach(function (el) { el.classList.add('is-next'); });
    }

    stops.forEach(function (s) {
      var name = '第 ' + (+s.id) + ' 關：' + GM.flat(s.t);
      var ok = !!(saved[s.id] && saved[s.id].cleared);
      var isNext = next && next.id === s.id;
      var tail = ok ? '（已放行）' : isNext ? (cleared ? '（下一關）' : '（從這裡開始）') : '';
      $$('.yard__box[data-stop="' + s.id + '"]').forEach(function (a) { a.setAttribute('aria-label', name + tail); a.title = name + tail; });
      $$('.box[data-stop="' + s.id + '"] .box__state').forEach(function (st) {
        st.textContent = ok ? '放行' : isNext ? (cleared ? '下一關' : '從這裡開始') : '';
      });
    });

    var n = $('#n-cleared');
    if (n) n.textContent = cleared;
    $$('.bay').forEach(function (b) {
      var c = $('.bay__count b', b);
      if (c) c.textContent = $$('.box.is-cleared', b).length;
    });

    var go = $('#go-btn'), label = $('#go-label');
    if (go && label) {
      if (!next) { go.href = 'exam2025.html'; label.textContent = '29 關全部放行，去做 2025 期末考'; }
      else if (!cleared) { go.href = next.id + '.html'; label.textContent = '從第 1 關開始'; }
      else { go.href = next.id + '.html'; label.textContent = '繼續第 ' + (+next.id) + ' 關'; }
    }

    var examDone = $('#exam-done');
    if (examDone) examDone.hidden = !(saved.x25 && saved.x25.cleared);

    var reset = $('#reset');
    if (reset) {
      var any = false, k;
      for (k in saved) if (Object.prototype.hasOwnProperty.call(saved, k)) any = true;
      reset.hidden = !any;
      if (!any) disarm();
    }
  }

  /* 清除紀錄：按第一下先問，按第二下才清 */
  var ask = $('#reset-ask'), yes = $('#reset-yes'), no = $('#reset-no'), note = $('#reset-note');
  function disarm() {
    if (!ask) return;
    ask.hidden = false; yes.hidden = true; no.hidden = true;
    note.textContent = '通關紀錄只存在這台裝置的瀏覽器裡。';
  }
  if (ask && yes && no && note) {
    ask.addEventListener('click', function () {
      ask.hidden = true; yes.hidden = false; no.hidden = false;
      note.textContent = '清掉之後，所有貨櫃都會變回還沒放行。';
      yes.focus();
    });
    no.addEventListener('click', function () { disarm(); ask.focus(); });
    yes.addEventListener('click', function () {
      try { localStorage.removeItem(GM.Store.key); } catch (e) {}
      disarm();
      paint();
    });
  }

  paint();
  window.addEventListener('pageshow', paint);
  window.addEventListener('storage', paint);
})();
