/* ==========================================================================
   Ankit Mohan Biswas — Magnum Opus
   --------------------------------------------------------------------------
   Vanilla JavaScript only. No dependencies, no build step.

   1. Capybara pet: idle blink is pure CSS; this adds a replayable happy burst
      on click / tap / Enter / Space (hover and keyboard focus are pure CSS).
   2. Project chain: on wide, tall desktop windows and tall phones/tablets, a
      pinned scroll-driven sequence. Opening shows only project 01. As the
      page scrolls, each next project emerges from behind the previous item,
      settles below it without overlapping, and becomes the single highlighted
      item. Earlier projects stay visible. Short windows, tiny phones, reduced
      motion and no-JS get the plain vertical chain with every project readable.
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var compactQuery = window.matchMedia('(max-width: 999px)');
  var deckQuery = window.matchMedia(
    '(min-width: 1000px) and (min-height: 600px), ' +
    '(min-width: 360px) and (max-width: 999px) and (min-height: 780px)'
  );

  /* ------------------------------------------------------------------------
     1. Capybara pet
     ------------------------------------------------------------------------ */
  var pet = document.getElementById('pet');

  if (pet) {
    var petTimer = 0;

    var wakePet = function () {
      window.clearTimeout(petTimer);
      pet.classList.remove('is-happy');
      // Force a reflow so removing and re-adding the class restarts the
      // animations when the pet is pressed repeatedly.
      void pet.offsetWidth;
      pet.classList.add('is-happy');
      petTimer = window.setTimeout(function () {
        pet.classList.remove('is-happy');
      }, 1300);
    };

    pet.addEventListener('pointerdown', wakePet);
    pet.addEventListener('click', wakePet);

    // If the tab is hidden mid-animation, clean up when it comes back.
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) return;
      window.clearTimeout(petTimer);
      pet.classList.remove('is-happy');
    });
  }

  /* ------------------------------------------------------------------------
     2. Project chain deck
     ------------------------------------------------------------------------ */
  var runway = document.getElementById('projects-runway');
  var chain = document.querySelector('.project-chain');
  var currentEl = document.getElementById('project-current');
  var totalEl = document.getElementById('project-total');
  var hintTextEl = document.querySelector('.hint-text');
  var items = chain ? Array.prototype.slice.call(chain.children).filter(function (el) {
    return el.classList && el.classList.contains('chain-item');
  }) : [];
  var connectors = items.map(function (item) {
    return item.querySelector('.chain-connector path');
  });

  var motionOn = false;
  var slots = [];
  var enterDist = [];
  var clearAt = [];
  var connectorHeights = [];
  var runwayTop = 0;
  var runwaySpan = 1;
  var targetP = 0;
  var currentP = 0;
  var rafId = 0;
  var lastTs = 0;
  var resizeRaf = 0;
  var activeIndex = -1;

  var STEP_VH = 0.78;       // scroll distance per project, in viewport heights (desktop)
  var COMPACT_STEP_VH = 0.6; // same, on phones/tablets: a shorter runway feels lighter
  var SCROLL_USE = 0.88;     // reveal over 88% of the pinned distance; rest is a hold
  var BEHIND = 28;          // px of each incoming project that starts tucked behind the previous one

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function clearItem(item) {
    item.style.transform = '';
    item.style.opacity = '';
    item.style.visibility = '';
    item.style.zIndex = '';
  }

  function clearDeckStyles() {
    items.forEach(function (item) {
      clearItem(item);
      item.classList.remove('is-active', 'is-past');
    });
    connectors.forEach(function (path) {
      if (!path) return;
      path.style.strokeDasharray = '';
      path.style.strokeDashoffset = '';
      if (path.parentNode) path.parentNode.style.opacity = '';
    });
    if (runway) runway.style.height = '';
    if (hintTextEl) hintTextEl.textContent = 'scroll to read';
  }

  /* Measure the natural (untransformed) slot of each item and reserve the
     scroll runway. Inline transforms do not affect offsetTop / offsetHeight. */
  function measureDeck() {
    if (!motionOn || !runway) return;

    items.forEach(clearItem);

    /* Measure in fractional pixels: rounded offsetTop/offsetHeight can be off
       by a pixel, which is enough to clip an opaque item against the previous. */
    var rects = items.map(function (item) {
      var r = item.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, height: r.height };
    });
    slots = rects;

    connectorHeights = connectors.map(function (path) {
      return path && path.parentNode ? path.parentNode.getBoundingClientRect().height : 0;
    });

    /* Earlier items paint above later ones. Computed here (after clearItem and
       measuring) so it survives resizes and works for any number of projects. */
    items.forEach(function (item, index) {
      item.style.zIndex = String(items.length - index + 1);
    });

    /* How far each incoming item travels to clear the previous one: the natural
       gap between their slots plus BEHIND pixels that start underneath it. */
    enterDist = [];
    clearAt = [];
    for (var k = 0; k < items.length; k++) {
      if (k === 0) {
        enterDist.push(0);
        clearAt.push(0);
        continue;
      }
      var gap = Math.max(0, rects[k].top - rects[k - 1].bottom);
      var dist = gap + BEHIND;
      enterDist.push(dist);
      /* The share of this item's travel spent overlapping the previous item
         (y = -dist * (1 - easeOutCubic(raw)) clears when |y| = gap). */
      clearAt.push(dist > gap ? 1 - Math.cbrt(gap / dist) : 0);
    }

    var vh = window.innerHeight;
    var steps = Math.max(1, items.length - 1);
    var stepVh = compactQuery.matches ? COMPACT_STEP_VH : STEP_VH;
    var extra = Math.round(steps * stepVh * vh);

    runway.style.height = (vh + extra) + 'px';
    runwayTop = runway.getBoundingClientRect().top + window.pageYOffset;
    runwaySpan = Math.max(1, runway.offsetHeight - vh);
  }

  function targetFromScroll() {
    var y = window.pageYOffset || window.scrollY || 0;
    var p = clamp((y - runwayTop) / (runwaySpan * SCROLL_USE), 0, 1);
    /* Snap the ends so a sub-pixel offset never starts revealing project 02. */
    if (p < 0.0008) return 0;
    if (p > 0.9992) return 1;
    return p;
  }

  function renderDeck(progress) {
    if (!slots.length) return;

    var n = items.length;
    var steps = Math.max(1, n - 1);
    var scaled = progress * steps;

    /* Switch the highlight exactly when the incoming item has cleared the
       previous one, so the active item is never tucked underneath it. */
    var active = 0;
    for (var a = 1; a < n; a++) {
      if (scaled >= (a - 1) + (clearAt[a] || 0)) active = a;
    }

    if (active !== activeIndex) {
      activeIndex = active;
      for (var c = 0; c < n; c++) {
        items[c].classList.toggle('is-active', c === active);
        items[c].classList.toggle('is-past', c < active);
      }
      if (currentEl) currentEl.textContent = pad2(active + 1);
    }

    if (hintTextEl) {
      var hintLabel = progress >= 0.999 ? 'scroll on' : 'scroll to read';
      if (hintTextEl.textContent !== hintLabel) hintTextEl.textContent = hintLabel;
    }

    for (var i = 0; i < n; i++) {
      var item = items[i];
      var raw = i === 0 ? 1 : clamp(scaled - (i - 1), 0, 1);
      var eased = easeOutCubic(raw);
      var dist = enterDist[i] || 0;
      var y = i === 0 ? 0 : -dist * (1 - eased);
      var scale = i === 0 ? 1 : 0.94 + 0.06 * eased;
      var overlapShare = clearAt[i] || 0.0001;
      var opacity = i === 0 ? 1 : Math.min(1, raw / overlapShare);
      var visible = raw > 0.003;

      item.style.visibility = visible ? 'visible' : 'hidden';
      item.style.opacity = visible ? opacity.toFixed(3) : '0';
      item.style.transform = (y === 0 && scale === 1)
        ? 'translate3d(0, 0, 0)'
        : 'translate3d(0, ' + y.toFixed(2) + 'px, 0) scale(' + scale.toFixed(4) + ')';

      var path = connectors[i];
      if (path) {
        var linkRaw = i + 1 < n ? clamp(scaled - i, 0, 1) : 0;
        var linkEased = easeOutCubic(linkRaw);
        var linkLen = connectorHeights[i] || 1;
        var nextDist = enterDist[i + 1] || 0;
        /* Keep the tip of the squiggle on the arriving node as it moves. */
        var linkFrac = clamp(1 - (nextDist * (1 - linkEased)) / linkLen, 0, 1);
        path.style.strokeDasharray = '1';
        path.style.strokeDashoffset = (1 - linkFrac).toFixed(4);
        if (path.parentNode) {
          path.parentNode.style.opacity = linkRaw > 0.0005
            ? (0.72 * Math.min(1, linkRaw / 0.08)).toFixed(2)
            : '0';
        }
      }
    }
  }

  function tick(ts) {
    rafId = 0;
    if (!motionOn) return;

    var dt = lastTs ? Math.min(50, Math.max(1, ts - lastTs)) : 16;
    lastTs = ts;

    var diff = targetP - currentP;
    if (Math.abs(diff) < 0.0004) {
      currentP = targetP;
    } else {
      // Time-based easing: smooth, frame-rate independent, quick to settle.
      currentP += diff * (1 - Math.exp(-dt / 85));
    }

    renderDeck(currentP);

    if (currentP !== targetP) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      lastTs = 0;
    }
  }

  function onScroll() {
    if (!motionOn) return;
    targetP = targetFromScroll();
    if (!rafId) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function prepareConnectors() {
    connectors.forEach(function (path) {
      if (path) path.setAttribute('pathLength', '1');
    });
  }

  function enableDeck() {
    if (motionOn || !runway || items.length < 2) return;

    motionOn = true;
    activeIndex = -1;
    root.classList.add('has-motion');
    prepareConnectors();
    measureDeck();

    targetP = targetFromScroll();
    currentP = targetP;
    renderDeck(currentP);

    if (totalEl) totalEl.textContent = pad2(items.length);
  }

  function disableDeck() {
    if (!motionOn) return;

    motionOn = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTs = 0;
    activeIndex = -1;
    root.classList.remove('has-motion');
    clearDeckStyles();
    slots = [];
    enterDist = [];
    clearAt = [];
    connectorHeights = [];
  }

  function shouldAnimate() {
    return !reduceMotion.matches && deckQuery.matches;
  }

  function syncDeck() {
    if (shouldAnimate()) {
      if (!motionOn) enableDeck();
    } else if (motionOn) {
      disableDeck();
    } else {
      clearDeckStyles();
    }
  }

  function refreshDeck() {
    if (!motionOn) return;
    measureDeck();
    targetP = targetFromScroll();
    currentP = targetP;
    renderDeck(currentP);
  }

  if (items.length > 1) {
    window.addEventListener('scroll', onScroll, { passive: true });

    window.addEventListener('resize', function () {
      if (!motionOn || resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(function () {
        resizeRaf = 0;
        refreshDeck();
      });
    }, { passive: true });

    window.addEventListener('load', refreshDeck);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshDeck);
    }

    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', syncDeck);
    } else if (typeof reduceMotion.addListener === 'function') {
      reduceMotion.addListener(syncDeck);
    }

    if (typeof deckQuery.addEventListener === 'function') {
      deckQuery.addEventListener('change', syncDeck);
    } else if (typeof deckQuery.addListener === 'function') {
      deckQuery.addListener(syncDeck);
    }

    syncDeck();
  }
})();
