/* Header, mobile menu, open-now status, mobile order bar, photo unveils, hero film. No network calls. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header hairline once scrolled
  var header = $('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menu = $('#menu');
  if (menu && menu.showModal) {
    $('.menu-btn').addEventListener('click', function () { menu.showModal(); });
    $('.menu-close').addEventListener('click', function () { menu.close(); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.close(); }); });
  }

  // Open-now status, computed in the shops' own time zone. Public holidays are ignored in the demo.
  var HOURS = {
    antibes: function () { return [360, 1200]; },                                  // every day 6:00 to 20:00
    valbonne: function (day) { return day === 'Sun' ? [390, 780] : [390, 1170]; }  // 6:30 to 19:30, Sunday until 13:00
  };
  function paris(date) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(date).forEach(function (x) { p[x.type] = x.value; });
    return { day: p.weekday, minutes: (+p.hour % 24) * 60 + +p.minute };
  }
  function isOpen(shop, date) {
    var now = paris(date), h = HOURS[shop](now.day);
    return now.minutes >= h[0] && now.minutes < h[1];
  }
  function paintStatus() {
    $$('.status[data-shop]').forEach(function (el) {
      var open = isOpen(el.getAttribute('data-shop'), new Date());
      el.textContent = window.JR.t(open ? 'home.shops.open_now' : 'home.shops.closed_now');
      el.classList.toggle('is-open', open);
      el.hidden = false;
    });
  }
  paintStatus();
  // On the home strip, keep only today's hours line
  var today = paris(new Date()).day === 'Sun' ? 'sun' : 'week';
  $$('.shop--mini [data-day]').forEach(function (el) { var d = el.getAttribute('data-day'); el.hidden = d !== 'all' && d !== today; });
  document.addEventListener('jr:lang', paintStatus);
  // Photographs are unveiled once as they enter
  var prints = $$('.unveil'), root = document.documentElement, observerAlive = false;
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      observerAlive = true;
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    prints.forEach(function (el) { io.observe(el); });
  } else {
    prints.forEach(function (el) { el.classList.add('in'); });
    observerAlive = true;
  }
  // Watchdog: if the opening animation has not ended, or the observer never reported, show everything as is.
  var opening = $('.hero h1'), openingDone = !opening;
  if (opening) opening.addEventListener('animationend', function () { openingDone = true; });
  setTimeout(function () { if (!openingDone || (prints.length && !observerAlive)) root.classList.add('no-anim'); }, 2500);

  // Mobile order bar: appears once the top of the page has scrolled out, leaves when the footer arrives
  var bar = $('.orderbar'), top = $('main > section'), footer = $('.footer');
  if (bar && top && 'IntersectionObserver' in window) {
    bar.hidden = false;
    var seen = { top: true, footer: false };
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[e.target === top ? 'top' : 'footer'] = e.isIntersecting; });
      var on = !seen.top && !seen.footer;
      bar.classList.toggle('is-on', on);
      bar.inert = !on;
    });
    watch.observe(top); watch.observe(footer);
  }

  // Hero: slow cross-fade between workshop frames. The extra frames load after the page; nothing moves with reduced motion.
  var heroFrame = $('.hero-frame'), extra = $$('.hero-alt');
  if (heroFrame && extra.length && !reduced) {
    window.addEventListener('load', function () {
      extra.forEach(function (img) { img.srcset = img.getAttribute('data-srcset'); img.src = img.getAttribute('data-src'); });
      var frames = [$('.hero-main', heroFrame)].concat(extra), current = 0;
      setInterval(function () {
        var next = (current + 1) % frames.length;
        if (document.hidden || !frames[next].complete || !frames[next].naturalWidth) return;
        if (!heroFrame.classList.contains('is-cycling')) { frames[current].classList.add('is-on'); heroFrame.classList.add('is-cycling'); }
        frames[current].classList.remove('is-on'); frames[next].classList.add('is-on');
        current = next;
      }, 6000);
    });
  }

  // Carte galleries: arrow buttons scroll the strip by about one screen of photos; swipe and keyboard scrolling stay native
  $$('.gal-track').forEach(function (track) {
    var buttons = $$('.gal-btn', track.parentNode);
    function state() {
      var max = track.scrollWidth - track.clientWidth - 4;
      buttons.forEach(function (b) { b.disabled = b.getAttribute('data-dir') === '-1' ? track.scrollLeft <= 4 : track.scrollLeft >= max; });
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: +b.getAttribute('data-dir') * track.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('scroll', state, { passive: true });
    window.addEventListener('resize', state);
    state();
  });

  // Films (data-video on a frame that already shows its poster photo): loaded and played only once in view,
  // never with reduced motion or data saving, paused when out of view or when the tab is hidden.
  var conn = navigator.connection || {};
  if ('IntersectionObserver' in window && !reduced && !conn.saveData && !/2g/.test(conn.effectiveType || '')) {
    $$('[data-video]').forEach(function (frame) {
      var v, poster = $('img', frame);
      new IntersectionObserver(function (e) {
        var visible = e[0].isIntersecting;
        if (visible && !v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
          v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
          v.poster = poster.currentSrc || poster.src;
          v.src = (window.innerWidth < 768 && frame.getAttribute('data-video-small')) || frame.getAttribute('data-video');
          v.addEventListener('playing', function () { frame.appendChild(v); }, { once: true });  // the photo stays if play is refused
          document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); });
        }
        if (v) { if (visible && !document.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      }, { threshold: 0.35 }).observe(frame);
    });
  }
})();
