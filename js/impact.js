/* IMPACTUS — behaviour for the "Make your work known" content (runs after main.js) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smooth = reduce ? 'auto' : 'smooth';
  var seen = function (el, fn, thr) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fn(); io.disconnect(); } }, { threshold: thr || 0.35 });
    io.observe(el);
  };

  /* words float in, one by one, when scrolled into view */
  $$('.words').forEach(function (el) {
    var i = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--i', i++); s.textContent = w; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(el);
    seen(el, function () { el.classList.add('in'); }, 0.2);
  });

  /* count-up numbers: data-to="270" data-suffix="K+" (data-from-to="67-73" for a range) */
  function count(el) {
    var range = el.dataset.range, to = +el.dataset.to, suf = el.dataset.suffix || '';
    var a = range ? range.split('-').map(Number) : null;
    if (reduce) { el.textContent = a ? a[0] + '–' + a[1] + suf : to + suf; return; }
    var t0 = null;
    (function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1700, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = a ? Math.round(a[0] * e) + '–' + Math.round(a[1] * e) + suf : Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  $$('[data-to],[data-range]').forEach(function (el) {
    if (el.closest('.tarot')) return; // tarot cards count after they flip
    seen(el, function () { count(el); }, 0.5);
  });

  /* tarot cards: flip face-up when they come into view, then count */
  $$('.tarot').forEach(function (card, k) {
    var show = function () {
      if (card.classList.contains('is-shown')) return;
      card.classList.add('is-shown');
      var n = $('[data-to],[data-range]', card);
      setTimeout(function () { if (n) count(n); }, reduce ? 0 : 700);
    };
    seen(card, function () { setTimeout(show, reduce ? 0 : 250 + k * 450); }, 0.3);
    card.addEventListener('click', function (e) { if (!e.target.closest('a')) show(); });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });

  /* "Find out now" and "Explore our path" scroll */
  $$('[data-scrollto]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var t = document.getElementById(b.dataset.scrollto);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: smooth, block: 'start' }); }
    });
  });

  /* who would you invite? */
  var mark = function (el, group) {
    $$(group + ' .cand').forEach(function (b) { b.classList.toggle('is-picked', b === el); b.setAttribute('aria-pressed', String(b === el)); });
  };
  window.hireChoice = function (el, c) {
    mark(el, '#hirechoices');
    $('#hirefeedback').textContent = c === 'B'
      ? 'Morgan makes it easier to discover their skills, understand their work and start a conversation. Now think about your own professional presence.'
      : 'Jordan has the same qualifications as Morgan. The difference is that Morgan makes their abilities visible and actively builds professional relationships. Now think about your own approach.';
    $('#selfstage').hidden = false; $('#homeoutcome').hidden = true;
    $$('#selfchoices .cand').forEach(function (b) { b.classList.remove('is-picked'); b.setAttribute('aria-pressed', 'false'); });
    $('#selfstage').scrollIntoView({ behavior: smooth, block: 'start' });
  };
  window.selfChoice = function (el, c) {
    mark(el, '#selfchoices');
    var o = $('#homeoutcome');
    o.innerHTML = c === 'B'
      ? '<h2>You\'re all set for this stage.</h2><p>If your personal brand is visible, your network is active and you are approaching suitable opportunities with relevant evidence, you may not need IMPACTUS right now. Keep putting those strengths to work.</p><a class="btn btn--outline" href="check.html">Double-check my readiness</a>'
      : '<h2>Your skills deserve to be seen.</h2><p>Build practical experience, showcase your work and activate a digital presence that opens professional doors. IMPACTUS helps you take that next step.</p><a class="btn btn--primary" href="impact.html">Explore my next steps →</a>';
    o.hidden = false; o.scrollIntoView({ behavior: smooth, block: 'start' });
  };

  /* readiness check */
  var qbox = $('#questions');
  if (qbox) {
    var qs = ['Have you completed practical projects in your chosen field?', 'Do you have a professional portfolio showcasing your project experience?', 'Are your professional profiles active and easy to discover?', 'Do you regularly share your work and connect with relevant professionals?', 'Can you explain why your skills fit a specific opportunity?', 'Do you have a system to track opportunities, applications and follow-ups?'];
    qbox.innerHTML = qs.map(function (q, i) {
      return '<fieldset><legend>' + (i + 1) + '. ' + q + '</legend><div class="opts">' + ['Not yet', 'Partly', 'Yes'].map(function (v, j) {
        return '<label><input required type="radio" name="q' + i + '" value="' + j + '">' + v + '</label>';
      }).join('') + '</div></fieldset>';
    }).join('');
    $('#quiz').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(e.target), a = qs.map(function (_, i) { return Number(f.get('q' + i)); });
      var s = [a[0] + a[1], a[2] + a[3], a[4] + a[5]];
      var names = ['Building your portfolio', 'Activating your digital presence', 'Career opportunity readiness'];
      var low = s.indexOf(Math.min.apply(null, s));
      var tips = ['Build practical experience and turn your projects into a visible portfolio.', 'Activate your professional profiles, share your work and engage with people in your field.', 'Choose an opportunity and prepare a proposal with evidence of your skills.'];
      var all = s.every(function (v) { return v === 4; });
      $('#result').innerHTML = '<div class="card"><h2>' + s.reduce(function (x, y) { return x + y; }, 0) + '/12</h2>' +
        s.map(function (v, i) { return '<div style="margin:12px 0"><strong>' + names[i] + ' · ' + v + '/4</strong><div class="bar"><span style="width:' + v * 25 + '%"></span></div></div>'; }).join('') +
        '<h3>' + (all ? 'Keep putting your readiness into practice.' : 'Your next focus: ' + names[low]) + '</h3><p>' + (all ? 'Choose a real opportunity and put your evidence to work.' : tips[low]) + '</p>' +
        '<a class="btn btn--primary" style="margin-top:18px" href="impact.html">Explore our IMPACT</a></div>';
      $('#result').scrollIntoView({ behavior: smooth, block: 'start' });
    });
  }

  /* register interest (not connected yet — nothing is sent or stored) */
  var interest = $('#interest');
  if (interest) interest.addEventListener('submit', function (e) {
    e.preventDefault();
    $('#interestResult').textContent = 'Your details have not been submitted. Registration is not open yet.';
  });
})();

/* video chapters: jump to a part of the explainer */
(function () {
  var v = document.getElementById('promoVideo');
  if (!v) return;
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-seek]'));
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      v.currentTime = +b.dataset.seek; v.muted = false; v.volume = 1;
      var s = document.getElementById('promoSound'); if (s) s.hidden = true;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  v.addEventListener('timeupdate', function () {
    var on = null;
    chips.forEach(function (b) { if (v.currentTime + 0.3 >= +b.dataset.seek) on = b; });
    chips.forEach(function (b) { b.classList.toggle('is-on', b === on); });
  });
})();
