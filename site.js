/* Hysteric - behaviour for both the hub and the executor pages.
   Every piece is defensive about missing markup so one file works for all. */

(function (w, d) {
  'use strict';

  var root = d.documentElement;
  var THEME_KEY = 'robrun_theme';

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function reduceMotion() {
    try { return w.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  /* -------- theme toggle -------- */
  (function theme() {
    var btn = $('#themeToggle');
    if (!btn) return;

    function current() {
      var set = root.getAttribute('data-theme');
      if (set === 'light' || set === 'dark') return set;
      try { return w.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
      catch (e) { return 'light'; }
    }
    function label() {
      var next = current() === 'dark' ? 'light' : 'dark';
      btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    }
    function chrome(mode) {
      var c = mode === 'dark' ? '#0A0A0A' : '#FFFFFF';
      $$('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', c); });
    }

    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-swap');
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      chrome(next);
      label();
      var done = function () { root.classList.remove('theme-swap'); };
      w.requestAnimationFrame(function () { w.requestAnimationFrame(done); });
      w.setTimeout(done, 120);
    });
    label();
  })();

  /* -------- sticky header hairline -------- */
  (function stuck() {
    var hdr = $('.hdr');
    var sentinel = $('.sentinel');
    if (!hdr || !sentinel || !w.IntersectionObserver) return;
    new w.IntersectionObserver(function (entries) {
      hdr.classList.toggle('is-stuck', !entries[0].isIntersecting);
    }).observe(sentinel);
  })();

  /* -------- mobile nav -------- */
  (function nav() {
    var btn = $('#navToggle');
    var list = $('#navList');
    if (!btn || !list) return;

    function open() { return list.dataset.open === 'true'; }
    function set(o) {
      list.dataset.open = o ? 'true' : 'false';
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      d.body.classList.toggle('is-locked', o);
    }
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'navList');
    btn.addEventListener('click', function () { set(!open()); });
    list.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });

    d.addEventListener('keydown', function (e) {
      if (open() && e.key === 'Escape') set(false);
    });

    try {
      w.matchMedia('(min-width: 761px)').addEventListener('change', function (ev) {
        if (ev.matches && open()) set(false);
      });
    } catch (e) {}
  })();

  /* -------- FAQ (hub) -------- */
  (function faq() {
    $$('.faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.closest('.faq-item');
        var o = item.dataset.open !== 'true';
        item.dataset.open = o ? 'true' : 'false';
        q.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
    });
  })();

  /* -------- copy password (executor pages) -------- */
  d.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    var lbl = btn.querySelector('.pw-copy-label');
    var orig = lbl ? lbl.textContent : '';

    function done(ok) {
      if (w.toast) w.toast(ok ? 'Command copied — press Win+X, open Terminal or PowerShell, Ctrl+V, Enter.' : 'Copy failed, select manually.', ok ? '' : 'error');
      if (ok && lbl) {
        lbl.textContent = 'Copied';
        w.setTimeout(function () { lbl.textContent = orig; }, 1600);
      }
    }
    function fallback() {
      try {
        var ta = d.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        d.body.appendChild(ta); ta.select();
        var ok = d.execCommand('copy');
        d.body.removeChild(ta);
        return ok;
      } catch (err) { return false; }
    }
    if (w.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallback()); });
    } else {
      done(fallback());
    }
  });

  /* -------- toasts -------- */
  (function () {
    var MAX = 3;
    w.toast = function (message, kind) {
      var wrap = $('#toasts');
      if (!wrap) return;
      var dup = $$('.toast', wrap).some(function (t) {
        return t.dataset.msg === message && !t.classList.contains('is-out');
      });
      if (dup) return;
      while (wrap.children.length >= MAX) wrap.removeChild(wrap.firstElementChild);
      var el = d.createElement('div');
      el.className = 'toast';
      el.dataset.kind = kind === 'error' ? 'error' : 'ok';
      el.dataset.msg = message;
      el.textContent = message;
      wrap.appendChild(el);
      w.setTimeout(function () {
        el.classList.add('is-out');
        w.setTimeout(function () { if (el.parentNode) el.remove(); }, 200);
      }, 3200);
    };
  })();

  /* -------- catalogue filter (hub) -------- */
  (function filter() {
    var catalogue = $('#catalogue');
    if (!catalogue) return;

    var groups  = $$('.group');
    var tools   = $$('.tool');
    var chips   = $$('[data-filter]');
    var inputs  = $$('.js-q');
    var clears  = $$('.search-clear');
    var countEl = $('#barCount');
    var resetEl = $('#barReset');
    var emptyEl = $('#empty');
    var total   = tools.length;

    var state = { game: 'all', q: '' };

    function matches(tool, terms) {
      if (!terms.length) return true;
      var hay = (tool.getAttribute('data-search') || '').toLowerCase();
      for (var i = 0; i < terms.length; i++) {
        if (hay.indexOf(terms[i]) === -1) return false;
      }
      return true;
    }

    function apply() {
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var shownTotal = 0;

      groups.forEach(function (group) {
        var gameOk = state.game === 'all' || group.getAttribute('data-game') === state.game;
        var shown = 0;
        $$('.tool', group).forEach(function (tool) {
          var ok = gameOk && matches(tool, terms);
          tool.hidden = !ok;
          if (ok) shown++;
        });
        group.hidden = shown === 0;
        shownTotal += shown;
      });

      if (countEl) {
        countEl.textContent = shownTotal === total
          ? 'Showing all ' + total + ' modules'
          : 'Showing ' + shownTotal + ' of ' + total + (shownTotal === 1 ? ' module' : ' modules');
      }
      var filtered = state.game !== 'all' || state.q !== '';
      if (resetEl) resetEl.hidden = !filtered;
      if (emptyEl) emptyEl.classList.toggle('is-on', shownTotal === 0);
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-filter') === state.game ? 'true' : 'false');
      });
      clears.forEach(function (c) { c.hidden = state.q === ''; });
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        state.game = c.getAttribute('data-filter');
        apply();
      });
    });

    inputs.forEach(function (input) {
      input.addEventListener('input', function () {
        state.q = input.value.trim();
        if (state.q !== '') state.game = 'all';
        inputs.forEach(function (o) { if (o !== input && o.value !== input.value) o.value = input.value; });
        apply();
      });
    });

    clears.forEach(function (c) {
      c.addEventListener('click', function () {
        state.q = '';
        inputs.forEach(function (i) { i.value = ''; });
        apply();
        if (inputs[0]) inputs[0].focus();
      });
    });

    function resetAll() {
      state.game = 'all'; state.q = '';
      inputs.forEach(function (i) { i.value = ''; });
      apply();
    }
    if (resetEl) resetEl.addEventListener('click', resetAll);
    var er = $('#emptyReset');
    if (er) er.addEventListener('click', resetAll);

    /* /#g-roblox → roblox filter pre-selected */
    (function fromHash() {
      var h = (w.location.hash || '').replace('#', '');
      if (!h) return;
      var want = h.indexOf('g-') === 0 ? h.slice(2) : '';
      if (want && chips.some(function (c) { return c.getAttribute('data-filter') === want; })) {
        state.game = want;
      }
    })();

    apply();
  })();

  /* -------- reveal on scroll -------- */
  (function reveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (!w.IntersectionObserver || reduceMotion()) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var seen = [];
    items.forEach(function (el) {
      var parent = el.parentNode;
      var idx = seen.indexOf(parent);
      if (idx === -1) { seen.push(parent); }
      var within = $$('.reveal', parent).indexOf(el);
      el.style.setProperty('--i', String(Math.min(within, 8)));
    });
    var io = new w.IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  })();

  /* -------- hero 3D stack parallax -------- */
  (function heroParallax() {
    var stage = $('#hvStage');
    if (!stage) return;
    if (!w.matchMedia('(pointer: fine)').matches || reduceMotion()) return;

    var hero = stage.closest('.hero') || stage.parentNode;
    var frame = null, tx = 0, ty = 0;

    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 10;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 8;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = null;
        stage.style.transform = 'rotateY(' + tx.toFixed(2) + 'deg) rotateX(' + (-ty).toFixed(2) + 'deg)';
      });
    }, { passive: true });

    hero.addEventListener('mouseleave', function () {
      if (frame) { cancelAnimationFrame(frame); frame = null; }
      stage.style.transform = '';
    });
  })();

  /* -------- card radial glow + 3D tilt follow cursor -------- */
  (function cardGlow() {
    if (!w.matchMedia('(pointer: fine)').matches) return;
    if (reduceMotion()) return;
    var TILT = 4; // max deg
    $$('.tool').forEach(function (card) {
      var frame = null;
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var mx = (e.clientX - r.left) / r.width;
        var my = (e.clientY - r.top) / r.height;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          card.style.setProperty('--mx', (mx * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (my * 100).toFixed(1) + '%');
          card.style.setProperty('--rx', ((mx - 0.5) * TILT).toFixed(2) + 'deg');
          card.style.setProperty('--ry', ((0.5 - my) * TILT).toFixed(2) + 'deg');
        });
      }, { passive: true });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  })();

  /* -------- year -------- */
  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());


  /* -------- hero 'Signed Install' choreography -------- */
  (function heroSignedInstall() {
    var root = d.querySelector('.hero-visual');
    if (!root) return;
    var reduce = reduceMotion();

    /* Count-up for the downloads/wk chip */
    var counters = $$('.hv-counter', root);
    function countUp(el) {
      var target = parseInt(el.getAttribute('data-target'), 10) || 0;
      if (reduce) { el.textContent = target.toLocaleString(); return; }
      var dur = 1800, start = null;
      function tick(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(target * eased).toLocaleString();
        if (p < 1) w.requestAnimationFrame(tick);
      }
      w.requestAnimationFrame(tick);
    }
    w.setTimeout(function () {
      counters.forEach(countUp);
    }, 400);

    /* Progress bar + percentage label + Installed state flip */
    var fill = $('.hv-progress-fill', root);
    var value = $('.hv-progress-value', root);
    var front = $('.hv-card-front', root);
    if (fill && value && front) {
      if (reduce) {
        value.textContent = '100%';
        front.classList.add('is-installed');
      } else {
        var pStart = null, pDur = 2400, pDelay = 500, done = false;
        function pTick(ts) {
          if (pStart === null) pStart = ts;
          var t = ts - pStart - pDelay;
          if (t < 0) { w.requestAnimationFrame(pTick); return; }
          var p = Math.min(1, t / pDur);
          value.textContent = Math.round(p * 100) + '%';
          if (p < 1) w.requestAnimationFrame(pTick);
          else if (!done) { done = true; front.classList.add('is-installed'); }
        }
        w.requestAnimationFrame(pTick);
      }
    }

    /* Cycle three card slots every 6s so each game takes a turn in front */
    var cards = $$('.hv-card', root);
    if (!reduce && cards.length === 3) {
      w.setInterval(function () {
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          var cur = c.getAttribute('data-slot');
          var next = cur === 'back' ? 'front' : cur === 'front' ? 'mid' : 'back';
          c.classList.remove('hv-card-' + cur);
          c.classList.add('hv-card-' + next);
          c.setAttribute('data-slot', next);
        }
      }, 6000);
    }
  })();


  /* -------- hero panel cycle every 3s with cross-fade -------- */
  (function heroPanelCycle() {
    var panels = $$('.hvm-panel');
    if (panels.length < 2 || reduceMotion()) return;
    var i = 0;
    w.setInterval(function () {
      panels[i].classList.remove('is-active');
      i = (i + 1) % panels.length;
      panels[i].classList.add('is-active');
    }, 3000);
  })();

})(window, document);
