/* ==========================================================================
   Ankit Mohan Biswas — pixel-art notebook portfolio
   --------------------------------------------------------------------------
   Vanilla JavaScript only. No dependencies, no build step.

   1. Capybara pet: idle blink is pure CSS; this adds a replayable happy burst
      on click / tap / Enter / Space (hover and keyboard focus are pure CSS).
   2. Scroll reveal: project rows fade and slide in once, when scrolled to.
   3. Parallax: project rows, pixel stars and the orbit ring drift at different
      speeds while scrolling. All transforms are vertical (or rotation), so
      they can never create horizontal scroll.

   With JavaScript disabled — or with prefers-reduced-motion: reduce — every
   project is visible immediately and the page is fully readable/usable.
   ========================================================================== */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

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
     2 + 3. Reveal and parallax
     ------------------------------------------------------------------------ */
  var chainItems = Array.prototype.slice.call(document.querySelectorAll('.chain-item'));
  var parallaxItems = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var orbit = document.getElementById('orbit');
  var ring = document.querySelector('.orbit-ring');

  var PARALLAX_STRENGTH = 20; // px at the top/bottom of the viewport for factor 1
  var MAX_PARALLAX = 42;      // px safety cap
  var RING_ROTATION = 9;      // degrees across the full viewport pass

  var rafId = 0;
  var observer = null;
  var parallaxBases = [];
  var isMotionOn = false;

  /* Measure each element's untransformed centre in document coordinates. */
  function measureParallax() {
    parallaxBases = parallaxItems.map(function (el) {
      el.style.removeProperty('--parallax-y');
      var rect = el.getBoundingClientRect();
      return {
        el: el,
        center: rect.top + window.pageYOffset + rect.height / 2,
        factor: parseFloat(el.getAttribute('data-parallax')) || 0
      };
    });
    if (orbit) {
      orbit.style.removeProperty('--orbit-rot');
      var orbitRect = orbit.getBoundingClientRect();
      parallaxBases.orbit = {
        center: orbitRect.top + window.pageYOffset + orbitRect.height / 2
      };
    }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /* Apply parallax for the current scroll position. Reads/writes are batched. */
  function paintParallax() {
    rafId = 0;
    if (!isMotionOn) return;

    var scrollY = window.pageYOffset;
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
    if (!isMotionOn || rafId) return;
    rafId = window.requestAnimationFrame(paintParallax);
  }

  /* Show a row by default when it is already on screen at load (no flash);
     observe the ones below the fold so they reveal as the user scrolls. */
  function setupReveal() {
    if (!chainItems.length) return;

    var aboveFold = window.innerHeight * 0.92;
    var rest = [];

    chainItems.forEach(function (item, index) {
      item.style.setProperty('--reveal-delay', Math.min(index, 3) * 70 + 'ms');
      if (window.pageYOffset === 0 && item.getBoundingClientRect().top < aboveFold) {
        item.classList.add('is-visible');
      } else {
        rest.push(item);
      }
    });

    if (!('IntersectionObserver' in window)) {
      chainItems.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }

    if (observer) observer.disconnect();

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.12
    });

    rest.forEach(function (item) {
      if (!item.classList.contains('is-visible')) observer.observe(item);
    });
  }

  function showAllProjects(show) {
    chainItems.forEach(function (item) {
      if (show) item.classList.add('is-visible');
    });
  }

  function clearMotionStyles() {
    parallaxItems.forEach(function (el) {
      el.style.removeProperty('--parallax-y');
    });
    if (ring) ring.style.removeProperty('--orbit-rot');
  }

  function enableMotion() {
    if (isMotionOn) return;
    isMotionOn = true;
    setupReveal();
    measureParallax();
    root.classList.add('has-motion');
    paintParallax();
  }

  function disableMotion() {
    isMotionOn = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    root.classList.remove('has-motion');
    clearMotionStyles();
    showAllProjects(true);
  }

  function syncMotionPreference() {
    if (reduceMotion.matches) {
      disableMotion();
    } else {
      enableMotion();
    }
  }

  /* Events (bound once). Each handler checks isMotionOn, so toggling reduced
     motion at runtime works without re-binding. */
  window.addEventListener('scroll', requestParallax, { passive: true });

  var resizeRaf = 0;
  window.addEventListener('resize', function () {
    if (!isMotionOn || resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(function () {
      resizeRaf = 0;
      if (!isMotionOn) return;
      measureParallax();
      paintParallax();
    });
  }, { passive: true });

  window.addEventListener('load', function () {
    if (!isMotionOn) return;
    measureParallax();
    paintParallax();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (!isMotionOn) return;
      measureParallax();
      paintParallax();
    });
  }

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', syncMotionPreference);
  } else if (typeof reduceMotion.addListener === 'function') {
    reduceMotion.addListener(syncMotionPreference);
  }

  // Respect a saved scroll position on reload as well as motion preferences.
  syncMotionPreference();
})();
