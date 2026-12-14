/* 國貿通關 — 全站共用：主題、閱讀進度、路線標示、進場、做題引擎 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;

  /* ── 儲存 ── */
  var Store = {
    key: 'gm29.v1',
    read: function () {
      try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; }
    },
    stop: function (id) { return (this.read().stops || {})[id] || null; },
    saveStop: function (id, data) {
      var all = this.read();
      all.stops = all.stops || {};
      all.stops[id] = data;
      try { localStorage.setItem(this.key, JSON.stringify(all)); } catch (e) {}
    }
  };

  /* ── 首圖大標：算出最長那一行有幾個字，CSS 依字數縮字級（頁面自己寫了 --h1n 就不算） ── */
  var heroH1 = $('.boxhero h1');
  if (heroH1 && !heroH1.style.getPropertyValue('--h1n')) {
    var longest = 0;
    heroH1.innerHTML.split(/<br\s*\/?>/i).forEach(function (line) {
      longest = Math.max(longest, line.replace(/<[^>]+>/g, '').replace(/\s+/g, '').length);
    });
    if (longest) heroH1.style.setProperty('--h1n', longest);
  }

  /* ── 深淺色 ── */
  var themeBtn = $('#theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('gm29.theme', next); } catch (e) {}
    });
  }

  /* ── 閱讀進度條 ── */
  var ticking = false;
  function readProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty('--read', p.toFixed(4));
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(readProgress); }
  }, { passive: true });
  window.addEventListener('resize', readProgress);
  readProgress();

  /* ── 目前讀到哪一段 ── */
  var parts = $$('.part');
  var routeLinks = $$('.route a');
  var barPart = $('#bar-part');
  var baseLabel = barPart ? barPart.textContent : '';

  function markPart() {
    var line = window.innerHeight * 0.38;
    var current = -1;
    parts.forEach(function (p, i) {
      if (p.getBoundingClientRect().top <= line) current = i;
    });
    routeLinks.forEach(function (a, i) {
      a.classList.toggle('is-now', i === current);
      a.classList.toggle('is-done', i < current);
      if (i === current) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    if (barPart) barPart.textContent = current >= 0 ? parts[current].dataset.label : baseLabel;
  }
  if (parts.length) {
    window.addEventListener('scroll', function () { requestAnimationFrame(markPart); }, { passive: true });
    markPart();
  }

  /* ── 進場 ── */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    root.classList.add('rv-on');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── 滑桿填色 ── */
  function paintRange(input) {
    var min = +input.min, max = +input.max;
    input.style.setProperty('--p', ((+input.value - min) / (max - min) * 100).toFixed(2) + '%');
  }
  $$('.rng').forEach(function (r) {
    paintRange(r);
    r.addEventListener('input', function () { paintRange(r); });
  });

  /* ── 分段按鈕 ── */
  function segment(group, onPick) {
    var btns = $$('button', group);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        onPick(b);
      });
    });
  }

  /* ── 做題引擎 ── */
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function shuffled(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function Quiz(host, cfg) {
    this.host = host;
    this.cfg = cfg;
    this.first = {};          // 每題第一次作答對不對
    this.showZh = false;
    this.round = 0;
  }

  Quiz.prototype.start = function (ids) {
    var self = this;
    this.round += 1;
    this.queue = ids || this.cfg.questions.map(function (q) { return q.id; });
    this.pos = 0;
    this.roundResult = {};
    this.host.hidden = false;
    this.render();
  };

  Quiz.prototype.q = function (id) {
    return this.cfg.questions.filter(function (q) { return q.id === id; })[0];
  };

  Quiz.prototype.render = function () {
    var self = this;
    var id = this.queue[this.pos];
    var q = this.q(id);
    var opts = this.round > 1 ? shuffled(q.options) : q.options.slice();

    var steps = this.queue.map(function (qid, i) {
      var cls = i === self.pos ? 'is-now' : '';
      if (qid in self.roundResult) cls = self.roundResult[qid] ? 'is-right' : 'is-wrong';
      return '<i class="' + cls + '"></i>';
    }).join('');

    var optHtml = opts.map(function (o, i) {
      return '<button type="button" class="q__opt" data-i="' + i + '">' +
        '<span class="k">' + LETTERS[i] + '</span>' +
        '<span class="en" lang="en">' + esc(o.en) + '</span>' +
        '<span class="zh"' + (self.showZh ? '' : ' hidden') + '>' + esc(o.zh) + '</span>' +
        '<span class="why">' + o.why + '</span>' +
        '</button>';
    }).join('');

    this.host.innerHTML =
      '<div class="quiz__steps" aria-hidden="true">' + steps + '</div>' +
      '<article class="q" tabindex="-1">' +
        '<div class="q__meta">' +
          '<span class="src src--' + q.kind + '">' + esc(q.source) + '</span>' +
          (q.twist ? '<span class="src">' + esc(q.twist) + '</span>' : '') +
          '<span class="q__count">' + (this.pos + 1) + ' / ' + this.queue.length + '</span>' +
        '</div>' +
        '<p class="q__stem" lang="en">' + esc(q.en) + '</p>' +
        '<p class="q__zh"' + (self.showZh ? '' : ' hidden') + '>' + esc(q.zh) + '</p>' +
        '<button type="button" class="q__toggle" aria-pressed="' + self.showZh + '">' + (self.showZh ? '收起中文' : '看中文對照') + '</button>' +
        '<div class="q__opts">' + optHtml + '</div>' +
        '<div class="q__after" aria-live="polite">' +
          '<p class="q__verdict"></p>' +
          '<p class="q__explain">' + q.explain + '</p>' +
          '<div class="q__nav">' +
            (q.back ? '<a href="' + q.back.href + '">回去看：' + esc(q.back.label) + '</a>' : '<span></span>') +
            '<button type="button" class="btn q__next">' + (this.pos + 1 < this.queue.length ? '下一題' : '看結果') + ARROW + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';

    var card = $('.q', this.host);
    var toggle = $('.q__toggle', card);
    toggle.addEventListener('click', function () {
      self.showZh = !self.showZh;
      $('.q__zh', card).hidden = !self.showZh;
      $$('.q__opt .zh', card).forEach(function (z) { z.hidden = !self.showZh; });
      toggle.textContent = self.showZh ? '收起中文' : '看中文對照';
      toggle.setAttribute('aria-pressed', String(self.showZh));
    });

    $$('.q__opt', card).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (card.classList.contains('is-done')) return;
        var picked = opts[+btn.dataset.i];
        var right = !!picked.correct;
        card.classList.add('is-done');
        $$('.q__opt', card).forEach(function (b) {
          var o = opts[+b.dataset.i];
          b.disabled = true;
          if (o.correct) b.classList.add('is-right');
          if (b === btn) { b.classList.add('is-picked'); if (!right) b.classList.add('is-wrong'); }
        });
        /* 解析打開時一律顯示中文，選項的中文對照也一起打開 */
        $$('.q__opt .zh', card).forEach(function (z) { z.hidden = false; });
        $('.q__zh', card).hidden = false;
        toggle.hidden = true;

        var v = $('.q__verdict', card);
        v.textContent = right ? '答對了' : '這題答錯了，正確答案已經標成綠色';
        v.classList.add(right ? 'is-right' : 'is-wrong');

        self.roundResult[id] = right;
        if (!(id in self.first)) self.first[id] = right;
        var stepEls = $$('.quiz__steps i', self.host);
        stepEls[self.pos].className = right ? 'is-right' : 'is-wrong';
      });
    });

    $('.q__next', card).addEventListener('click', function () {
      if (self.pos + 1 < self.queue.length) {
        self.pos += 1;
        self.render();
        self.focusTop();
      } else {
        self.finish();
      }
    });
  };

  Quiz.prototype.focusTop = function () {
    var top = this.host.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: top, behavior: 'smooth' });
    var card = $('.q, .result', this.host);
    if (card) card.focus({ preventScroll: true });
  };

  Quiz.prototype.finish = function () {
    var self = this;
    var all = this.cfg.questions;
    var firstRight = all.filter(function (q) { return self.first[q.id]; }).length;
    var wrongNow = this.queue.filter(function (id) { return !self.roundResult[id]; });
    /* 這一輪之外、先前已答對的題目不用再做 */
    var cleared = wrongNow.length === 0;
    var today = new Date();
    var stamp = today.getFullYear() + '.' + ('0' + (today.getMonth() + 1)).slice(-2) + '.' + ('0' + today.getDate()).slice(-2);

    if (cleared) {
      Store.saveStop(this.cfg.stop, { cleared: true, first: firstRight, total: all.length, at: stamp });
    }

    var list = all.map(function (q) {
      var ok = self.first[q.id];
      return '<li class="' + (ok ? '' : 'is-wrong') + '"><i>' + (ok ? '✓' : '✕') + '</i>' + esc(q.source) + (q.twist ? '（' + esc(q.twist) + '）' : '') + '</li>';
    }).join('');

    var head = cleared
      ? '<div class="stamp" role="img" aria-label="放行"><b>放行</b><span>CLEARED · ' + esc(this.cfg.code) + ' · ' + stamp + '</span></div>' +
        '<h3>' + esc(this.cfg.clearTitle || ('第 ' + (+this.cfg.stop) + ' 關通關')) + '</h3>' +
        '<p>第一次作答答對 ' + firstRight + ' / ' + all.length + ' 題' + (firstRight < all.length ? '，答錯的也都補回來了。' : '。') + '</p>'
      : '<p class="result__score">' + (all.length - wrongNow.length) + '<small> / ' + all.length + '</small></p>' +
        '<h3>還差 ' + wrongNow.length + ' 題就通關</h3>' +
        '<p>答錯的題目再做一次，選項的順序會換過。</p>';

    var btns = cleared
      ? '<button type="button" class="btn btn--ghost" data-act="again">全部重做一次</button>'
      : '<button type="button" class="btn" data-act="retry">重做答錯的 ' + wrongNow.length + ' 題' + ARROW + '</button>' +
        '<button type="button" class="btn btn--ghost" data-act="again">全部重做</button>';

    var nx = neighbour(this.cfg.stop, 1);
    var next = this.cfg.next === false ? '' : this.cfg.next
      ? '<a class="next" href="' + this.cfg.next.href + '"><p>' + esc(this.cfg.next.kicker) + '</p><h4>' + esc(this.cfg.next.title) + '</h4><span class="src">' + esc(this.cfg.next.note) + '</span></a>'
      : nx
      ? '<a class="next" href="' + nx.id + '.html"><p>下一關</p><h4>' + esc(flat(nx.t)) + '</h4><span class="src">Ch' + nx.ch + ' 第 ' + nx.q + ' 題・' + esc(nx.topic) + '</span></a>'
      : '<a class="next" href="exam2025.html"><p>29 關都走完了</p><h4>去做 2025 期末考</h4><span class="src">20 題選擇、5 個名詞、2 題畫圖</span></a>';

    this.host.innerHTML =
      '<section class="result" tabindex="-1">' + head +
        '<ul class="result__list">' + list + '</ul>' +
        '<div class="result__btns">' + btns + '</div>' +
        (cleared ? next : '') +
      '</section>';

    $$('[data-act]', this.host).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.act === 'retry') {
          self.start(wrongNow);
        } else {
          self.first = {};
          self.round = 0;
          self.start();
        }
        self.focusTop();
      });
    });
    this.focusTop();
  };

  /* ── 關卡清單（js/stops.js） ── */
  var STOPS = window.GM_STOPS || [];
  function flat(t) { return String(t).replace(/\|/g, ''); }
  function stopIndex(id) {
    for (var i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return i;
    return -1;
  }
  function neighbour(id, step) {
    var i = stopIndex(id);
    return i < 0 ? null : (STOPS[i + step] || null);
  }

  /* ── 頁尾：上一關、下一關 ── */
  var here = document.body.dataset.stop;
  var foot = $('.foot');
  if (here && foot && stopIndex(here) >= 0) {
    var pv = neighbour(here, -1), nxt = neighbour(here, 1);
    var cell = function (s, dir) {
      if (!s) {
        return dir < 0
          ? '<span class="stopnav__a stopnav__a--none"></span>'
          : '<a class="stopnav__a stopnav__a--next" href="exam2025.html"><span>走完 29 關之後</span><b>2025 期末考</b></a>';
      }
      return '<a class="stopnav__a stopnav__a--' + (dir < 0 ? 'prev' : 'next') + '" href="' + s.id + '.html" data-ch="' + s.ch + '">' +
        '<span>' + (dir < 0 ? '上一關' : '下一關') + '・第 ' + (+s.id) + ' 關</span><b>' + esc(flat(s.t)) + '</b></a>';
    };
    var nav = document.createElement('nav');
    nav.className = 'stopnav';
    nav.setAttribute('aria-label', '上一關和下一關');
    nav.innerHTML = cell(pv, -1) + '<a class="stopnav__home" href="index.html">全部 29 關</a>' + cell(nxt, 1);
    foot.parentNode.insertBefore(nav, foot);
  }

  /* ── 做題的入口：讀完才開始 ── */
  function gate(cfg) {
    var box = $('#gate'), btn = $('#gate-btn'), host = $('#quiz');
    if (!box || !btn || !host) return null;
    var quiz = new Quiz(host, cfg);
    window.GM.quizCfg = cfg;
    var saved = Store.stop(cfg.stop);
    if (saved && saved.cleared) {
      $('h3', box).textContent = '這一關你已經通關';
      $('p', box).innerHTML = '<span class="nb">' + esc(saved.at) + ' 放行，</span><span class="nb">第一次作答答對 ' + (+saved.first) + ' / ' + (+saved.total) + ' 題。</span><span class="nb">想複習可以再做一次。</span>';
      btn.firstChild.nodeValue = '再做一次';
    }
    btn.addEventListener('click', function () {
      box.hidden = true;
      quiz.first = {};
      quiz.round = 0;
      quiz.start();
      quiz.focusTop();
    });
    return quiz;
  }

  window.GM = {
    $: $, $$: $$, Store: Store, segment: segment, paintRange: paintRange, Quiz: Quiz,
    gate: gate, stops: STOPS, neighbour: neighbour, flat: flat, esc: esc
  };
})();
