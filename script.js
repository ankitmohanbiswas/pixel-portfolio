/* ==========================================================================
   Ankit Mohan Biswas — pixel-art notebook portfolio
   --------------------------------------------------------------------------
   Vanilla JavaScript only. No dependencies, no build step.

   1. Capybara pet: idle blink is pure CSS; this adds a replayable happy burst
      on click / tap / Enter / Space (hover and keyboard focus are pure CSS).
   2. Parallax: the pixel stars and the orbit ring drift while scrolling.
      All transforms are vertical (or rotation), so they never cause sideways
      scrolling.
   3. Stack-unfold project chain: the projects start as a pile of index-card
      layers, project 01 at the front and the rest stacked behind it. As the
      page scrolls the pile peels off from the front, one layer per step:
      02 slides straight down out of the stack and locks into the slot below
      01 while 03-04 ride along stacked behind it; then 03 drops out below
      02 with 04 tucked behind; then 04 drops into the last slot. Every move
      is a vertical drop, only one layer leaves the stack at a time, and
      settled cards never overlap.

      Two deck modes, chosen from the viewport:
      - pin   (desktops ≥ 1000 × 880 px, or tall tablets where the compact
              panel fits whole): the orbit sticks inside a tall runway so the
              whole stack-to-chain sequence plays in place.
      - scrub (narrow or short windows): the rounded orbit scrolls normally
              and progress follows its trip through the viewport.

      Keyboard focus: when Tab lands on a project link while the stack is
      folded, the deck snaps fully open and stays open while focus remains
      inside the chain, so every project link is visible and reachable;
      leaving the chain or pressing the pointer returns control to scroll.

      With JavaScript disabled no deck class is added and every project is a
      plain visible card in the vertical chain. With prefers-reduced-motion:
      reduce, ambient motion (parallax, ring drift, CSS animations, the landing
      wobble and catch-up smoothing) is switched off, but the stack unfold
      itself stays on because the visitor drives every step by scrolling.
      Forced colors / print also fall back via CSS.
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function getScrollY() {
    return window.pageYOffset || root.scrollTop || 0;
  }

  function pad2(number) {
    return number < 10 ? '0' + number : String(number);
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* Inverse of easeInOutCubic (monotonic on 0..1): which raw progress lands
     the eased value on `target`? Used to time text/nodes with emergence. */
  function rawForEase(target) {
    var lo = 0;
    var hi = 1;
    for (var i = 0; i < 18; i++) {
      var mid = (lo + hi) / 2;
      if (easeInOutCubic(mid) < target) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return (lo + hi) / 2;
  }

  /* ------------------------------------------------------------------------
     1. Capybara pet
     Hover / keyboard focus / :active are styled in CSS. A click (mouse,
     touch tap, Enter or Space on the focused button) adds .is-happy for a
     moment so the reaction also plays after a quick tap and can replay.
     ------------------------------------------------------------------------ */
  var pet = document.getElementById('pet');

  if (pet) {
    var petTimer = 0;

    var wakePet = function () {
      window.clearTimeout(petTimer);
      pet.classList.remove('is-happy');
      // Force a reflow so removing and re-adding the class restarts the CSS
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
     2. Parallax (pixel stars + orbit ring)
     ------------------------------------------------------------------------ */
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var orbit = document.getElementById('orbit');
  var ring = document.querySelector('.orbit-ring');

  var PARALLAX_STRENGTH = 20; // px at the top/bottom of the viewport for factor 1
  var MAX_PARALLAX = 42;      // px safety cap
  var RING_ROTATION = 9;      // degrees across the full viewport pass

  var parallaxRaf = 0;
  var parallaxBases = [];
  var parallaxOn = false;

  /* Natural document top of the orbit, even while #projects-pin is stuck.
     Measured from the non-sticky runway so remeasuring mid-scroll never
     shifts the parallax origin. */
  function getOrbitDocTop() {
    if (!orbit) return 0;
    if (runway) {
      return runway.getBoundingClientRect().top + getScrollY() + orbit.offsetTop;
    }
    return orbit.getBoundingClientRect().top + getScrollY();
  }

  /* Measure each element's untransformed centre in document coordinates. */
  function measureParallax() {
    parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var orbitRect = orbit ? orbit.getBoundingClientRect() : null;
    var orbitTopDoc = getOrbitDocTop();

    parallaxBases = parallaxItems.map(function (el) {
      el.style.removeProperty('--parallax-y');
      var rect = el.getBoundingClientRect();
      // Stars live inside the orbit, so their offset from its current on-screen
      // top stays correct even when the orbit is pinned.
      var relativeTop = orbitRect ? rect.top - orbitRect.top : 0;
      return {
        el: el,
        center: orbitTopDoc + relativeTop + rect.height / 2,
        factor: parseFloat(el.getAttribute('data-parallax')) || 0
      };
    });
    if (orbit) {
      orbit.style.removeProperty('--orbit-rot');
      parallaxBases.orbit = {
        center: orbitTopDoc + orbit.offsetHeight / 2
      };
    }
  }

  /* Apply parallax for the current scroll position. Reads/writes are batched. */
  function paintParallax() {
    parallaxRaf = 0;
    if (!parallaxOn) return;

    var scrollY = getScrollY();
    var viewportH = window.innerHeight || root.clientHeight;

    for (var i = 0; i < parallaxBases.length; i++) {
      var item = parallaxBases[i];
      var offset = (item.center - scrollY - viewportH / 2) / viewportH; // -1..1 approx
      var y = clamp(-offset * PARALLAX_STRENGTH * item.factor, -MAX_PARALLAX, MAX_PARALLAX);
      item.el.style.setProperty('--parallax-y', y.toFixed(2) + 'px');
    }

    if (ring && parallaxBases.orbit) {
      var orbitOffset = (parallaxBases.orbit.center - scrollY - viewportH / 2) / viewportH;
      var rotation = clamp(-orbitOffset * RING_ROTATION, -RING_ROTATION, RING_ROTATION);
      ring.style.setProperty('--orbit-rot', rotation.toFixed(2) + 'deg');
    }
  }

  function requestParallax() {
    if (!parallaxOn || parallaxRaf) return;
    parallaxRaf = window.requestAnimationFrame(paintParallax);
  }

  function clearParallaxStyles() {
    parallaxItems.forEach(function (el) {
      el.style.removeProperty('--parallax-y');
    });
    if (ring) ring.style.removeProperty('--orbit-rot');
  }

  /* ------------------------------------------------------------------------
     3. Stack-unfold project chain
     ------------------------------------------------------------------------ */
  var chain = document.querySelector('.project-chain');
  var items = chain ? Array.prototype.slice.call(chain.querySelectorAll('.chain-item')) : [];
  var runway = document.getElementById('projects-runway');
  var pin = document.getElementById('projects-pin');
  var currentEl = document.getElementById('project-current');
  var totalEl = document.getElementById('project-total');

  /* Tuning ---------------------------------------------------------------- */
  var PIN_MIN_W = 1000;       // px — desktop pin only on wide windows
  var PIN_MIN_H = 880;        // px — ...and only when the circle fits vertically
  var COMPACT_PIN_MIN_H = 860; // tall tablets: pin the compact panel if it fits whole
  var PIN_TRAVEL_VH = 1.9;    // scroll runway added while pinned (× viewport height)
  var SCRUB_START_VH = 0.5;   // scrub mode: progress 0 once the orbit's top reaches here
  var SCRUB_END_VH = 0.88;    // ...and 1 once its bottom rises to here
  var SCRUB_MIN_TRAVEL_VH = 0.9; // ...but never unfold in less than this much scroll
  var STEP_LEAD = 0.08;       // progress share before the first layer moves
  var STEP_TAIL = 0.06;       // progress share held after the last layer lands
  var STEP_DUTY = 0.72;       // share of each phase spent moving (rest = settle beat)
  var STACK_SHRINK = 0.016;   // each layer further back in the pile is 1.6% smaller
  var LANDING_WOBBLE = 1.2;   // degrees of settle wobble as a layer lands

  var reduceMq = reduceMotion;
  var calmDeck = false;       // prefers-reduced-motion: direct scroll mapping, no wobble

  var deckOn = false;
  var activeMode = '';        // 'pin' | 'scrub'
  var geo = null;             // measured geometry: [{ card, node, connector, ... }]
  var progressStart = 0;      // scrollY at which progress is 0
  var progressTravel = 1;     // px of scroll for progress 0 → 1
  var targetP = 0;
  var displayP = 0;
  var deckRaf = 0;
  var deckLastTs = 0;
  var deckActive = -1;
  var deckCounter = '';
  var focusOpen = false;      // Tab focus is inside the chain: hold it fully unfolded
  var stackDx = 12;           // px each stacked layer peeks out to the right (read from CSS)
  var stackDy = 14;           // px each stacked layer peeks out at the bottom (read from CSS)

  function getMode() {
    var vw = window.innerWidth || root.clientWidth;
    var vh = window.innerHeight || root.clientHeight;
    if (vw >= PIN_MIN_W && vh >= PIN_MIN_H) return 'pin';
    // Tall tablets: the compact rounded panel pins too when it fits whole.
    if (orbit && vh >= COMPACT_PIN_MIN_H && orbit.offsetHeight <= vh - 24) return 'pin';
    return 'scrub';
  }

  /* One unfold window per layer after 01, laid out back to back across the
     progress range with a small hold at each end. */
  function stepWindow(layerIndex) {
    var steps = Math.max(1, items.length - 1);
    var phase = (1 - STEP_LEAD - STEP_TAIL) / steps;
    var start = STEP_LEAD + (layerIndex - 1) * phase;
    return { start: start, dur: phase * STEP_DUTY };
  }

  /* Measure natural card geometry (transforms do not affect offsetTop/Left,
     offsetWidth or offsetHeight) and the stack offsets read from CSS. */
  function measureGeometry() {
    if (!chain || !orbit || !items.length) {
      geo = null;
      return;
    }

    var chainStyle = window.getComputedStyle(chain);
    stackDx = parseFloat(chainStyle.getPropertyValue('--stack-dx'));
    stackDy = parseFloat(chainStyle.getPropertyValue('--stack-dy'));
    if (!(stackDx >= 0)) stackDx = 12;
    if (!(stackDy >= 0)) stackDy = 14;
    var stackRot = parseFloat(chainStyle.getPropertyValue('--stack-rot'));
    if (isNaN(stackRot)) stackRot = 1.8;

    var measured = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var card = item.querySelector('.project');
      if (!card) {
        geo = null;
        return;
      }
      var left = item.offsetLeft + card.offsetLeft;
      var top = item.offsetTop + card.offsetTop;
      var width = card.offsetWidth;
      var height = card.offsetHeight;
      measured.push({
        card: card,
        node: item.querySelector('.chain-node'),
        connector: item.querySelector('.chain-connector'),
        left: left,
        top: top,
        right: left + width,
        bottom: top + height,
        width: width,
        height: height
      });
    }

    var rotPattern = [1, -0.8, 1.25, -1.05, 1.15];

    for (var k = 1; k < measured.length; k++) {
      var g = measured[k];
      var prev = measured[k - 1];

      g.rot0 = stackRot * rotPattern[(k - 1) % rotPattern.length];
      g.scale0 = 1 - STACK_SHRINK * k;

      // When does this layer's scaled top edge finally clear the settled card
      // above it? Until then it is sliding out from underneath that card. That
      // moment times the node stamp, the highlight handover and the readout:
      // the node fades in over [switchRaw - 0.24, switchRaw], so the orange
      // node is always visible by the time the layer is marked current.
      var shrink = 1 - g.scale0;
      var gapY = g.top - prev.bottom;
      var span = g.height + gapY - stackDy - g.height * shrink;
      var clearFrac = span > 1 ? 1 - gapY / span : 0.5;
      g.clearRaw = rawForEase(clamp(clearFrac, 0.05, 0.985));
      g.switchRaw = Math.max(g.clearRaw, 0.86);
      g.nodeFrom = g.switchRaw - 0.24;
    }

    geo = measured;
  }

  function readTarget() {
    if (!deckOn) return 0;
    // Keyboard focus inside the chain keeps every layer open, even if the page
    // scrolls to bring the focused link into view.
    if (focusOpen) return 1;
    return clamp((getScrollY() - progressStart) / progressTravel, 0, 1);
  }

  /* Lay out the runway (pin mode) or the scroll window (scrub mode), then
     measure cards. Sticky offsets and scrub bounds both come from layout. */
  function measureDeck() {
    if (!orbit || !runway || !pin) return;

    var vh = window.innerHeight || root.clientHeight;

    if (activeMode === 'pin') {
      var orbitH = orbit.offsetHeight;
      var pinTop = Math.max(8, Math.min(28, Math.round((vh - orbitH) / 2)));
      var travel = Math.max(240, Math.round(vh * PIN_TRAVEL_VH));

      pin.style.setProperty('--pin-top', pinTop + 'px');
      runway.style.height = (orbitH + travel) + 'px';

      var runwayTopDoc = runway.getBoundingClientRect().top + getScrollY();
      progressStart = runwayTopDoc - pinTop;
      progressTravel = travel;
    } else {
      runway.style.removeProperty('height');
      pin.style.removeProperty('--pin-top');

      var orbitRect = orbit.getBoundingClientRect();
      var topDoc = orbitRect.top + getScrollY();
      var h = orbit.offsetHeight;
      var maxScroll = Math.max(0, root.scrollHeight - vh);

      // Stack stays put while the orbit's top is still below the middle of the
      // viewport; it then unfolds as the orbit travels up and its bottom nears
      // the lower edge. A short window gets a minimum scroll distance (down to
      // the end of the page) so all three layers still play at a readable pace.
      var a = Math.max(0, topDoc - vh * SCRUB_START_VH);
      var b = topDoc + h - vh * SCRUB_END_VH;
      a = Math.min(a, maxScroll);
      b = Math.min(b, maxScroll);

      var minTravel = vh * SCRUB_MIN_TRAVEL_VH;
      if (b - a < minTravel) {
        b = Math.min(maxScroll, a + minTravel);
        if (b - a < minTravel) a = Math.max(0, b - minTravel);
      }

      progressStart = a;
      progressTravel = Math.max(1, b - a);
    }

    measureGeometry();
  }

  function paintDeck(p) {
    if (!geo || !items.length) return;

    var n = items.length;
    var raws = [1]; // layer 01 is the front card and never unfolds

    for (var k = 1; k < n; k++) {
      var win = stepWindow(k);
      raws[k] = clamp((p - win.start) / win.dur, 0, 1);
    }

    var activeIndex = 0;
    var rx = 0; // right-edge offset (px) of the card being processed, from its natural edge
    var ry = 0; // bottom-edge offset (px) of the card being processed, from its natural edge

    for (var i = 0; i < n; i++) {
      var item = items[i];
      var g = geo[i];
      var raw = raws[i];
      var nextRaw = i + 1 < n ? raws[i + 1] : 0;
      var nextGeo = i + 1 < n ? geo[i + 1] : null;

      // Connector i belongs to the layer below: it draws in as that layer
      // comes out of the stack and lands in its slot.
      var conn = nextGeo ? smoothstep(Math.min(0.9, nextGeo.clearRaw + 0.02), 0.99, nextRaw) : 0;
      item.style.setProperty('--conn', conn.toFixed(3));

      if (i === 0) {
        rx = 0;
        ry = 0;
        item.style.setProperty('--tx', '0px');
        item.style.setProperty('--ty', '0px');
        item.style.setProperty('--rot', '0deg');
        item.style.setProperty('--scale', '1');
        item.style.setProperty('--layer-content', '1');
        item.style.setProperty('--layer-z', '30');
        item.style.setProperty('--node', '1');
        item.style.setProperty('--node-scale', '1');
        item.classList.remove('is-stacked');
      } else {
        var e = easeInOutCubic(raw);
        var prev = geo[i - 1];

        // The waiting pile trails the front layer. If this card is waiting
        // (raw = 0) it tucks (stackDx, stackDy) behind the scaled bottom-right
        // corner of the card in front of it, riding along when that card
        // drops. Once it is this card's turn, its offsets shrink to zero:
        // it slides straight down and lands on its natural slot, while the
        // cards behind it keep trailing in the stack. tx/ty compensate the
        // scale around the centre so the visible bottom/right edges follow
        // rx/ry exactly.
        var baseRx = rx + (prev.right - g.right) + stackDx;
        var baseRy = ry + (prev.bottom - g.bottom) + stackDy;
        rx = baseRx * (1 - e);
        ry = baseRy * (1 - e);

        var scale = g.scale0 + (1 - g.scale0) * e;
        var tx = (g.width / 2) * (1 - scale) + rx;
        var ty = (g.height / 2) * (1 - scale) + ry;
        var wobble = calmDeck ? 0 : LANDING_WOBBLE;
        var rot = g.rot0 * (1 - e) + wobble * Math.sin(Math.PI * 2 * e) * (1 - e);

        // The text is already printed on the card and slides out with it from
        // under the layer above (that layer occludes the covered part). It
        // fades in right at the start of the drop, so no large blank card
        // shows while the layer is emerging.
        var content = smoothstep(0.04, 0.32, raw);
        var node = smoothstep(g.nodeFrom, g.switchRaw, raw);
        var stacked = raw <= 0;

        // Z-order: settled cards sit on top (card 01 highest), the layer that
        // is dropping stays above the layers still tucked behind it, and the
        // whole waiting pile stays behind every settled card.
        var layerZ = raw >= 1 ? 20 : 10 - i;

        item.style.setProperty('--tx', tx.toFixed(2) + 'px');
        item.style.setProperty('--ty', ty.toFixed(2) + 'px');
        item.style.setProperty('--rot', rot.toFixed(3) + 'deg');
        item.style.setProperty('--scale', scale.toFixed(4));
        item.style.setProperty('--layer-content', content.toFixed(3));
        item.style.setProperty('--layer-z', String(layerZ));
        item.style.setProperty('--node', node.toFixed(3));
        item.style.setProperty('--node-scale', (0.5 + 0.5 * node).toFixed(3));
        item.classList.toggle('is-stacked', stacked);

        if (raw >= g.switchRaw) activeIndex = i;
      }
    }

    if (activeIndex !== deckActive) {
      for (var j = 0; j < n; j++) {
        items[j].classList.toggle('is-current', j === activeIndex);
      }
      deckActive = activeIndex;
    }

    var counter = pad2(activeIndex + 1);
    if (currentEl && counter !== deckCounter) {
      currentEl.textContent = counter;
      deckCounter = counter;
    }
  }

  /* Ease the painted progress toward the scroll target so jumps (keyboard
     PageDown, anchor landings, fast wheel flicks) play as one smooth unfold. */
  function deckTick(ts) {
    deckRaf = 0;
    if (!deckOn) return;

    targetP = readTarget();

    if (!deckLastTs) {
      deckLastTs = ts - 16.67;
    }
    var dt = clamp(ts - deckLastTs, 8, 50);
    deckLastTs = ts;

    var diff = targetP - displayP;
    // Reduced motion: follow scroll directly — no catch-up easing, no wobble.
    if (calmDeck || Math.abs(diff) < 0.0005) {
      displayP = targetP;
      paintDeck(displayP);
      deckLastTs = 0;
      return;
    }

    var follow = 1 - Math.pow(1 - 0.18, dt / 16.67);
    displayP += diff * follow;
    paintDeck(displayP);

    deckRaf = window.requestAnimationFrame(deckTick);
  }

  function queueDeckFrame() {
    if (!deckOn || deckRaf) return;
    deckLastTs = 0;
    deckRaf = window.requestAnimationFrame(deckTick);
  }

  /* Re-check the mode, re-measure and snap to the current scroll position. */
  function syncDeck() {
    if (!deckOn) return;

    var mode = getMode();
    if (mode !== activeMode) {
      root.classList.remove('deck-pin', 'deck-scrub');
      runway.style.removeProperty('height');
      pin.style.removeProperty('--pin-top');
      activeMode = mode;
      root.classList.add(mode === 'pin' ? 'deck-pin' : 'deck-scrub');
    }

    if (deckRaf) {
      window.cancelAnimationFrame(deckRaf);
      deckRaf = 0;
    }
    deckLastTs = 0;

    measureDeck();

    targetP = readTarget();
    displayP = targetP;
    deckActive = -1; // force the highlight + counter to repaint
    deckCounter = '';
    paintDeck(displayP);
  }

  function enableDeck() {
    if (deckOn || !chain || !orbit || !runway || !pin || items.length < 2) return;
    deckOn = true;
    activeMode = '';
    root.classList.add('has-deck');
    syncDeck();
  }

  if (totalEl) totalEl.textContent = pad2(items.length);

  /* Keyboard tabbing into the chain. The waiting layers hide their links, so a
     Tab visitor would otherwise jump from card 01 straight to the footer. When
     a project link takes focus from the Tab key, snap the whole deck open and
     hold it open while focus stays in the chain (readTarget() returns 1), even
     as the browser scrolls each focused link into view. Leaving the chain or
     pressing the pointer releases the hold and the deck follows scroll again.
     Script focus / pointer clicks do not trigger the hold. */
  var tabbing = false;

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Tab') tabbing = true;
  }, true);

  document.addEventListener('keyup', function (event) {
    if (event.key === 'Tab') tabbing = false;
  }, true);

  document.addEventListener('pointerdown', function () {
    tabbing = false;
    releaseFocusOpen();
  }, true);

  function releaseFocusOpen() {
    if (!focusOpen) return;
    focusOpen = false;
    if (!deckOn) return;
    targetP = readTarget();
    queueDeckFrame();
  }

  function unfoldForFocus() {
    if (!deckOn || !progressTravel || !geo) return;
    focusOpen = true;
    if (deckRaf) {
      window.cancelAnimationFrame(deckRaf);
      deckRaf = 0;
    }
    deckLastTs = 0;
    targetP = 1;
    displayP = 1;
    paintDeck(1);
  }

  if (chain) {
    chain.addEventListener('focusin', function (event) {
      var target = event.target;
      if (!tabbing || !target || !target.classList || !target.classList.contains('project-link')) return;
      unfoldForFocus();
    });

    chain.addEventListener('focusout', function (event) {
      if (!focusOpen) return;
      var next = event.relatedTarget;
      if (next && chain.contains(next)) return;
      releaseFocusOpen();
    });
  }

  /* ------------------------------------------------------------------------
     Motion preferences + events
     ------------------------------------------------------------------------ */
  function enableParallax() {
    if (parallaxOn) return;
    parallaxOn = true;
    measureParallax();
    paintParallax();
  }

  function disableParallax() {
    parallaxOn = false;
    if (parallaxRaf) {
      window.cancelAnimationFrame(parallaxRaf);
      parallaxRaf = 0;
    }
    clearParallaxStyles();
  }

  /* prefers-reduced-motion: reduce switches off ambient motion (parallax,
     ring drift, CSS animations, landing wobble, catch-up smoothing). The
     stack unfold stays available because the visitor drives it directly by
     scrolling; the deck simply follows scroll 1:1 instead of easing after it. */
  function syncMotionPreference() {
    calmDeck = reduceMq.matches;
    if (calmDeck) {
      disableParallax();
    } else {
      enableParallax();
    }
    if (deckOn) syncDeck();
  }

  function onScroll() {
    if (parallaxOn) requestParallax();
    if (deckOn) queueDeckFrame();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(function () {
      resizeRaf = 0;
      if (parallaxOn) {
        measureParallax();
        paintParallax();
      }
      if (deckOn) syncDeck();
    });
  }, { passive: true });

  /* Re-measure once the webfonts and everything else have settled. */
  function remeasure() {
    if (parallaxOn) {
      measureParallax();
      paintParallax();
    }
    if (deckOn) syncDeck();
  }

  window.addEventListener('load', remeasure);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(remeasure);
  }

  if (typeof reduceMq.addEventListener === 'function') {
    reduceMq.addEventListener('change', syncMotionPreference);
  } else if (typeof reduceMq.addListener === 'function') {
    reduceMq.addListener(syncMotionPreference);
  }

  // Apply the saved scroll position + motion preference, then start the deck.
  syncMotionPreference();
  enableDeck();
})();
