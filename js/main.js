/* ImpactUs — interactions (shared by every page) */
(function () {
  'use strict';

  /* ---------------- CONFIG ----------------
     FORM_ENDPOINT: paste a Formspree / Google Apps Script / any POST URL here
     to receive applications. Leave empty to just show the success message. */
  var FORM_ENDPOINT = '';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(location.search);

  /* ---------- single-line auto carousel (Home "Explore") ----------
     One row of cards that moves by itself; the centre card is highlighted.
     Runs before the theme/link code so the cloned cards get the same link handling. */
  var car = $('#carousel'), track = $('#carTrack');
  if (car && track) {
    var orig = $$('.xcard', track), n = orig.length;
    // three copies (before / real / after) so it can loop forever without jumping back
    [0, 1].forEach(function (pass) {
      orig.forEach(function (c) {
        var cl = c.cloneNode(true); cl.setAttribute('aria-hidden', 'true'); cl.setAttribute('tabindex', '-1');
        if (pass === 0) track.insertBefore(cl, orig[0]); else track.appendChild(cl);
      });
    });
    var all = $$('.xcard', track), idx = n, timer = null, dotsWrap = $('#carDots');
    dotsWrap.innerHTML = orig.map(function (_, i) { return '<button class="car-dot" aria-label="Show card ' + (i + 1) + '" data-i="' + i + '"></button>'; }).join('');
    var dots = $$('.car-dot', dotsWrap);
    var place = function (animate) {
      track.style.transition = animate ? '' : 'none';
      var c = all[idx], x = car.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
      track.style.transform = 'translateX(' + x + 'px)';
      all.forEach(function (el, i) { el.classList.toggle('is-active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx % n); });
      if (!animate) { void track.offsetWidth; track.style.transition = ''; }
    };
    var go = function (to) { idx = to; place(true); };
    track.addEventListener('transitionend', function (e) {
      if (e.target !== track) return;
      if (idx >= 2 * n) { idx -= n; place(false); }
      else if (idx < n) { idx += n; place(false); }
    });
    var start = function () { stop(); if (!reduceMotion) timer = setInterval(function () { go(idx + 1); }, 2600); };
    var stop = function () { clearInterval(timer); };
    $('#carNext').addEventListener('click', function () { go(idx + 1); start(); });
    $('#carPrev').addEventListener('click', function () { go(idx - 1); start(); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(n + +d.dataset.i); start(); }); });
    car.addEventListener('mouseenter', stop); car.addEventListener('mouseleave', start);
    car.addEventListener('focusin', stop); car.addEventListener('focusout', start);
    // swipe on phones
    var sx = null;
    car.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; stop(); }, { passive: true });
    car.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); start();
    });
    window.addEventListener('resize', function () { place(false); });
    window.addEventListener('load', function () { place(false); });
    place(false); start();
  }

  /* ---------- single light theme ---------- */
  root.setAttribute('data-theme', 'lavender');
  try { localStorage.removeItem('impactus-theme'); } catch (e) {}

  /* ---------- nav ---------- */
  var nav = $('#nav'), burger = $('#burger'), links = $('#navLinks');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- page-leave fade (feels like a new page opening) ---------- */
  if (!reduceMotion) {
    $$('a[href]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href) || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        document.body.classList.add('is-leaving');
        setTimeout(function () { location.href = a.href; }, 220);
      });
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('is-leaving'); });
  }

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target, sib = Array.prototype.indexOf.call(el.parentNode.children, el);
          el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
          el.classList.add('in'); io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- count-up numbers ---------- */
  function countUp(el, to, dur) {
    if (reduceMotion) { el.textContent = to.toLocaleString(); return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cEl = $('[data-count]');
  if (cEl) {
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { countUp(cEl, +cEl.dataset.count, 1800); cio.disconnect(); }
      }, { threshold: 0.5 });
      cio.observe(cEl);
    } else { cEl.textContent = cEl.dataset.count; }
  }

  /* ---------- word-by-word scroll highlight ---------- */
  $$('[data-scrub]').forEach(function (el) {
    var keys = ['none.', 'activate', 'all', '3?'];
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (keys.indexOf(w) > -1 ? ' key' : '') + '">' + w + '</span>';
    }).join(' ');
    var words = $$('.w', el);
    function update() {
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (vh * 0.45);
      var n = Math.round(Math.max(0, Math.min(1, p)) * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
    if (reduceMotion) words.forEach(function (w) { w.classList.add('on'); });
    else { window.addEventListener('scroll', update, { passive: true }); update(); }
  });

  /* ---------- story modal (Success Stories page) ---------- */
  var modal = $('#storyModal');
  if (modal) {
    var stories = {
      smith: {
        tag: 'Story 01 · The applicant', title: 'Smith applied to 1,000+ jobs. Didn’t get a single response.',
        img: 'assets/img/smith.jpg',
        text: 'Smith had the degree and the skills. He sent his CV everywhere — job portals, careers pages, cold emails. But a PDF CV in a pile of thousands is invisible. No one could search for him, see his work, or trust what he could do.',
        points: ['No proof of work online', 'Not visible when recruiters search', 'No network to vouch for him']
      },
      sandra: {
        tag: 'Story 02 · The hustler', title: 'Sandra did more. She sent personal follow-ups with clients. Yet silence stayed.',
        img: 'assets/img/sandra.jpg',
        text: 'Sandra went further: personalised messages, follow-ups, freelance pitches. But when clients looked her up, there was nothing to find — no portfolio, no presence, no reason to reply.',
        points: ['Effort without visibility', 'Clients couldn’t verify her skills', 'Outreach with no system behind it']
      },
      kabir: {
        tag: 'Story 03 · The discovered', title: 'Kabir flipped the script. He stopped searching & started getting discovered.',
        img: 'assets/img/kabir.jpg',
        text: 'Kabir joined ImpactUs. His CV became a personal website, his expert ranked it on Google with SEO and digital marketing, and his LinkedIn started working for him. Instead of chasing opportunities, employers and clients started finding him — and he landed his first interview.',
        points: ['Proof: a portfolio website that ranks', 'Visibility: found on Google for his name & role', 'Network: outreach CRM + expert coaching']
      }
    };
    var lastFocus = null;
    var openStory = function (key) {
      var s = stories[key]; if (!s) return;
      $('#storyImg').src = s.img; $('#storyImg').alt = key;
      $('#storyTag').textContent = s.tag; $('#storyTitle').textContent = s.title; $('#storyText').textContent = s.text;
      $('#storyPoints').innerHTML = s.points.map(function (p) { return '<li>' + p + '</li>'; }).join('');
      lastFocus = document.activeElement;
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      $('.modal__x', modal).focus();
    };
    var closeModal = function () {
      modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    $$('[data-story]').forEach(function (b) { b.addEventListener('click', function () { openStory(b.dataset.story); }); });
    $$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
  }

  /* ---------- How-it-works walkthrough player ---------- */
  var player = $('#player');
  if (player) {
    var scenes = $$('.scene', player), stepEls = $$('#steps li');
    var captions = [
      'We build your personal website',
      'Optimize it with SEO & digital marketing',
      'Get it ranked on Google',
      'Drive the right traffic (employers & clients)',
      'Land your first interview. Guaranteed.'
    ];
    var SCENE = 5000, TOTAL = SCENE * scenes.length;
    var t = 0, playing = false, last = 0, cur = -1, typeTimer = null;
    var fmt = function (ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };

    var enterScene = function (i) {
      if (i === cur) return;
      cur = i;
      scenes.forEach(function (s, k) {
        s.classList.remove('on');
        if (k === i) { void s.offsetWidth; s.classList.add('on'); }
      });
      stepEls.forEach(function (li, k) { li.classList.toggle('is-active', k === i); });
      $('#caption').textContent = captions[i];
      var sc = scenes[i];
      var ring = $('[data-ring]', sc); if (ring) countUp(ring, 96, 3000);
      $$('[data-num]', sc).forEach(function (n) { countUp(n, +n.dataset.num, 2600); });
      var typer = $('[data-type]', sc);
      clearInterval(typeTimer);
      if (typer) {
        var full = typer.dataset.type, k = 0; typer.textContent = '';
        typeTimer = setInterval(function () { typer.textContent = full.slice(0, ++k); if (k >= full.length) clearInterval(typeTimer); }, 60);
      }
    };
    var render = function () {
      $('#barFill').style.width = (t / TOTAL * 100) + '%';
      $('#time').textContent = fmt(t) + ' / ' + fmt(TOTAL);
      enterScene(Math.min(scenes.length - 1, Math.floor(t / SCENE)));
    };
    var pause = function () {
      playing = false;
      player.classList.remove('is-playing');
      $('#playBtn').textContent = t >= TOTAL - 1 ? '↻' : '▶';
      $('#playBtn').setAttribute('aria-label', 'Play');
    };
    var loop = function (ts) {
      if (!playing) return;
      if (!last) last = ts;
      t += ts - last; last = ts;
      if (t >= TOTAL) { t = TOTAL - 1; render(); pause(); return; }
      render();
      requestAnimationFrame(loop);
    };
    var play = function () {
      if (t >= TOTAL - 1) { t = 0; cur = -1; }
      playing = true; last = 0;
      player.classList.add('is-playing', 'has-started');
      $('#playBtn').textContent = '❚❚'; $('#playBtn').setAttribute('aria-label', 'Pause');
      requestAnimationFrame(loop);
    };
    var seekScene = function (i) { t = i * SCENE; cur = -1; render(); if (!playing) play(); };

    $('#bigPlay').addEventListener('click', play);
    $('#playBtn').addEventListener('click', function () { playing ? pause() : play(); });
    $('#screen').addEventListener('click', function (e) { if (e.target.id !== 'bigPlay' && player.classList.contains('has-started')) { playing ? pause() : play(); } });
    $('#bar').addEventListener('click', function (e) {
      var r = this.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
      t = Math.max(0, Math.min(TOTAL - 1, p * TOTAL)); cur = -1; render(); if (!playing) play();
    });
    stepEls.forEach(function (li, i) {
      li.setAttribute('tabindex', '0');
      li.addEventListener('click', function () { seekScene(i); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seekScene(i); } });
    });
    render();

    // "Watch 2-Min Overview" on Home scrolls to the player and starts it
    $$('[data-play]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var sec = document.getElementById('how');
        if (sec) sec.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        t = 0; cur = -1; render(); setTimeout(play, reduceMotion ? 0 : 600);
      });
    });

    if (params.get('play')) { setTimeout(play, 500); }
    else if ('IntersectionObserver' in window && !reduceMotion) {
      var pio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !player.classList.contains('has-started')) { play(); pio.disconnect(); }
      }, { threshold: 0.6 });
      pio.observe(player);
    }
  }

  /* ---------- ImpactUs explainer video ---------- */
  var promo = $('#promoVideo');
  if (promo) {
    var playPromo = function () { var p = promo.play(); if (p && p.catch) p.catch(function () {}); };
    var soundBtn = $('#promoSound');
    var withSound = function () {
      promo.muted = false; promo.volume = 1; promo.currentTime = +(promo.dataset.start || 0); playPromo();
      if (soundBtn) soundBtn.hidden = true;
    };
    if (soundBtn) soundBtn.addEventListener('click', withSound);
    promo.addEventListener('volumechange', function () { if (!promo.muted && soundBtn) soundBtn.hidden = true; });
    $$('[data-play]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        promo.muted = false; if (soundBtn) soundBtn.hidden = true;
        promo.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        promo.currentTime = +(promo.dataset.start || 0); setTimeout(playPromo, reduceMotion ? 0 : 600);
      });
    });
    if (params.get('play')) { setTimeout(playPromo, 500); }
    else if ('IntersectionObserver' in window && !reduceMotion) {
      var vio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (promo.paused) playPromo(); vio.disconnect(); }
      }, { threshold: 0.6 });
      vio.observe(promo);
    }
  }

  /* ---------- application form (Apply page) ---------- */
  var form = $('#applyForm');
  if (form) {
    var msg = $('#formMsg'), planSel = $('#planSelect');
    if (planSel && params.get('plan')) planSel.value = params.get('plan');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('input, select', form).forEach(function (f) {
        var bad = f.required && (!f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)) || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 7));
        f.classList.toggle('invalid', bad); if (bad) ok = false;
      });
      if (!ok) { msg.className = 'form__msg err'; msg.textContent = 'Please fill in all fields correctly.'; return; }

      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var btn = $('button[type="submit"]', form); btn.disabled = true;
      var done = function () {
        btn.disabled = false; form.reset();
        msg.className = 'form__msg ok';
        msg.textContent = 'Thank you, ' + (data.name || '').split(' ')[0] + '! Your application is in — our team will contact you shortly.';
      };
      if (!FORM_ENDPOINT) { setTimeout(done, 500); return; }
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
        .catch(function () { btn.disabled = false; msg.className = 'form__msg err'; msg.textContent = 'Something went wrong. Please try again.'; });
    });
  }

  /* ---------- flip-book (Home) ----------
     Pages are written flat in the HTML (.bpage, in reading order).
     Here they are paired into leaves: leaf i = page 2i (front) + page 2i+1 (back).
     Desktop: leaves turn in 3D. Phones (<=820px): CSS turns it into swipeable pages. */
  var bookEl = $('#bookEl'), stage = $('#bookStage');
  if (bookEl && stage) {
    var pages = $$('.bpage', stage), leaves = [];
    for (var i = 0; i < pages.length; i += 2) {
      var leaf = document.createElement('div'); leaf.className = 'leaf';
      stage.appendChild(leaf);
      leaf.appendChild(pages[i]);
      if (pages[i + 1]) { pages[i + 1].classList.add('bpage--back'); leaf.appendChild(pages[i + 1]); }
      leaves.push(leaf);
    }
    var L = leaves.length, flipped = 0, labels = ['Cover', 'Start here', 'Our IMPACT', 'Your first visit', 'See it in action', 'FAQ & Join us', 'The end'];
    var isPhone = function () { return window.matchMedia('(max-width: 820px)').matches; };
    var tabs = $$('.book-tabs [data-goto]');
    var mobilePage = 0;

    var paint = function () {
      leaves.forEach(function (lf, k) {
        var f = k < flipped;
        lf.classList.toggle('is-flipped', f);
        if (!lf._moving) lf.style.zIndex = f ? k + 1 : L - k;
        // hide links on the hidden side of a leaf from keyboard users
        $$('a, button, summary', lf).forEach(function (el) {
          var onBack = el.closest('.bpage--back');
          var visible = isPhone() || (onBack ? f : !f) && (k === flipped || k === flipped - 1);
          el.tabIndex = visible ? 0 : -1;
        });
      });
      bookEl.classList.toggle('is-closed', flipped === 0);
      bookEl.classList.toggle('is-end', flipped === L);
      var cnt = $('#bookCount');
      if (isPhone()) {
        cnt.textContent = (mobilePage + 1) + ' / ' + pages.length;
        $('#bookPrev').disabled = mobilePage === 0; $('#bookNext').disabled = mobilePage === pages.length - 1;
      } else {
        cnt.textContent = labels[flipped] || '';
        $('#bookPrev').disabled = flipped === 0; $('#bookNext').disabled = flipped === L;
      }
      var cur = isPhone() ? mobilePage : flipped * 2 - 1;
      tabs.forEach(function (t) {
        var p = +t.dataset.goto;
        t.classList.toggle('is-active', isPhone() ? Math.abs(p - cur) < 1 : Math.ceil(p / 2) === flipped);
      });
    };

    var flipTo = function (target) {
      target = Math.max(0, Math.min(L, target));
      if (target === flipped) return;
      var dir = target > flipped ? 1 : -1, order = [];
      for (var k = flipped; k !== target; k += dir) order.push(dir > 0 ? k : k - 1);
      order.forEach(function (k, n) {
        setTimeout(function () {
          var lf = leaves[k]; lf._moving = true; lf.style.zIndex = 100 + n;
          flipped += dir; paint();
          setTimeout(function () { lf._moving = false; paint(); }, reduceMotion ? 0 : 1000);
        }, reduceMotion ? 0 : n * 160);
      });
    };

    var showPhonePage = function (p) {
      mobilePage = Math.max(0, Math.min(pages.length - 1, p));
      stage.scrollTo({ left: pages[mobilePage].offsetLeft - stage.offsetLeft - 4, behavior: reduceMotion ? 'auto' : 'smooth' });
      paint();
    };
    var goPage = function (p) { if (isPhone()) showPhonePage(p); else flipTo(Math.ceil(p / 2)); };

    $('#bookNext').addEventListener('click', function () { isPhone() ? showPhonePage(mobilePage + 1) : flipTo(flipped + 1); });
    $('#bookPrev').addEventListener('click', function () { isPhone() ? showPhonePage(mobilePage - 1) : flipTo(flipped - 1); });
    $$('[data-next]', stage).forEach(function (b) { b.addEventListener('click', function () { isPhone() ? showPhonePage(1) : flipTo(1); }); });
    $$('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () {
        goPage(+b.dataset.goto);
        if (b.closest('.book-tabs')) bookEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    });
    // click anywhere on a page to turn it: right page → forward, left page → back
    stage.addEventListener('click', function (e) {
      if (e.target.closest('a, button, summary, details')) return;
      var pg = e.target.closest('.bpage'); if (!pg) return;
      if (isPhone()) { showPhonePage(mobilePage + 1); return; }
      if (pg.classList.contains('bpage--back')) flipTo(flipped - 1); else flipTo(flipped + 1);
    });
    document.addEventListener('keydown', function (e) {
      var r = bookEl.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); $('#bookNext').click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); $('#bookPrev').click(); }
    });

    /* automatic page turning: runs while the book is on screen; any click/tap/key
       restarts the countdown, an open FAQ answer holds the page, the ❚❚ button stops it. */
    var AUTO_MS = 4500, autoOn = !reduceMotion, inView = false, autoTimer = null, autoBtn = $('#bookAuto');
    var autoTick = function () {
      if (!autoOn || !inView || document.hidden || $('details[open]', stage)) return scheduleAuto();
      if (isPhone()) showPhonePage(mobilePage >= pages.length - 1 ? 0 : mobilePage + 1);
      else flipTo(flipped >= L ? 0 : flipped + 1);
      scheduleAuto();
    };
    var scheduleAuto = function (delay) { clearTimeout(autoTimer); if (autoOn) autoTimer = setTimeout(autoTick, delay || AUTO_MS); };
    var paintAuto = function () {
      if (!autoBtn) return;
      autoBtn.textContent = autoOn ? '❚❚' : '▶';
      autoBtn.setAttribute('aria-label', autoOn ? 'Stop automatic page turning' : 'Start automatic page turning');
      autoBtn.title = autoOn ? 'Pause auto-turn' : 'Play auto-turn';
    };
    if (autoBtn) autoBtn.addEventListener('click', function () { autoOn = !autoOn; paintAuto(); autoOn ? scheduleAuto(1200) : clearTimeout(autoTimer); });
    ['click', 'touchstart', 'keydown'].forEach(function (ev) {
      (ev === 'keydown' ? document : bookEl.parentNode).addEventListener(ev, function (e) {
        if (autoBtn && e.target === autoBtn) return;
        if (autoOn) scheduleAuto(AUTO_MS * 2);
      }, { passive: true });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) scheduleAuto(2500); }, { threshold: 0.45 }).observe(bookEl);
    } else { inView = true; }
    paintAuto();
    var st;
    stage.addEventListener('scroll', function () {
      if (!isPhone()) return;
      clearTimeout(st);
      st = setTimeout(function () { mobilePage = Math.round(stage.scrollLeft / (pages[0].offsetWidth + 14)); paint(); }, 80);
    }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
