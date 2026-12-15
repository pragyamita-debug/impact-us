/* IMPACTUS — rotating dotted globe for page backgrounds.
   <canvas class="globe" data-mode="light|navy"></canvas> inside a .has-globe section. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PTS = [], N = 1500, ga = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < N; i++) { var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), th = ga * i; PTS.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  function land(p) { var lat = Math.asin(p[1]), lon = Math.atan2(p[2], p[0]);
    var v = Math.sin(lon * 2 + 1.1) * Math.cos(lat * 3) + .6 * Math.sin(lon * 3.3 - .7 + lat * 2.2) + .35 * Math.cos(lon * 5.1 + lat * 4.3); return v > .25 && Math.abs(lat) < 1.3; }
  var DOTS = PTS.filter(land);
  var CITY = [[.2, .5], [1.3, .35], [2.6, -.2], [-1.9, .6], [-.9, -.4], [3.0, .75], [-2.6, -.55], [.7, -.65]];
  var ARCS = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 5], [4, 6], [1, 7], [5, 6], [0, 4]];
  function sph(lon, lat) { return [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]; }
  function rot(p, a, tl) { var x = p[0], y = p[1], z = p[2], c = Math.cos(a), s = Math.sin(a), x2 = x * c + z * s, z2 = -x * s + z * c, c2 = Math.cos(tl), s2 = Math.sin(tl); return [x2, y * c2 - z2 * s2, y * s2 + z2 * c2]; }
  function line(c, pts, gx, gy, R) { var pen = false; c.beginPath(); pts.forEach(function (p) { if (p[2] < 0) { pen = false; return; } var X = gx + p[0] * R, Y = gy - p[1] * R; if (pen) c.lineTo(X, Y); else c.moveTo(X, Y); pen = true; }); c.stroke(); }

  function draw(cv, t) {
    var c = cv.getContext('2d'), dpr = cv._dpr, W = cv.width / dpr, H = cv.height / dpr, nav = cv.dataset.mode === 'navy';
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    var gx = W / 2, gy = H / 2, R = Math.min(W, H) / 2 * .78, a = t * .22, tl = -.38, k = R / 330;
    var h = c.createRadialGradient(gx, gy, R * .7, gx, gy, R * 1.28);
    h.addColorStop(0, 'rgba(230,21,122,0)'); h.addColorStop(.35, nav ? 'rgba(255,90,168,.22)' : 'rgba(244,123,41,.12)'); h.addColorStop(1, 'rgba(230,21,122,0)');
    c.fillStyle = h; c.beginPath(); c.arc(gx, gy, R * 1.28, 0, 7); c.fill();
    var b = c.createRadialGradient(gx - R * .35, gy - R * .35, R * .1, gx, gy, R);
    b.addColorStop(0, nav ? 'rgba(160,50,120,.35)' : 'rgba(255,255,255,.6)'); b.addColorStop(1, nav ? 'rgba(50,20,56,.45)' : 'rgba(246,213,229,.5)');
    c.fillStyle = b; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.fill();
    c.strokeStyle = nav ? 'rgba(255,179,214,.35)' : 'rgba(207,40,125,.28)'; c.lineWidth = 1.2; c.stroke();
    c.lineWidth = .8; c.strokeStyle = nav ? 'rgba(255,179,214,.12)' : 'rgba(89,36,166,.10)';
    for (var q = -2; q <= 2; q++) { var L = []; for (var j = 0; j <= 72; j++) L.push(rot(sph(j / 72 * 6.2832, q * .5), a, tl)); line(c, L, gx, gy, R); }
    for (q = 0; q < 12; q++) { L = []; for (j = 0; j <= 48; j++) L.push(rot(sph(q / 12 * 6.2832, -1.57 + j / 48 * 3.1416), a, tl)); line(c, L, gx, gy, R); }
    DOTS.forEach(function (p0) { var p = rot(p0, a, tl); if (p[2] < -.05) return; var d = Math.max(0, p[2]);
      c.fillStyle = nav ? 'rgba(255,' + (150 + 60 * d | 0) + ',' + (200 + 30 * d | 0) + ',' + (.25 + .75 * d) + ')' : 'rgba(' + (207 - 80 * (1 - d) | 0) + ',' + (40 + 10 * (1 - d) | 0) + ',' + (125 + 41 * (1 - d) | 0) + ',' + (.2 + .65 * d) + ')';
      c.beginPath(); c.arc(gx + p[0] * R, gy - p[1] * R, (1.2 + 1.3 * d) * k, 0, 7); c.fill(); });
    ARCS.forEach(function (ar, n) { var A = sph(CITY[ar[0]][0], CITY[ar[0]][1]), B = sph(CITY[ar[1]][0], CITY[ar[1]][1]), ph = ((t + n * 1.7) % 6) / 6, grow = Math.min(1, ph * 2.2), fade = ph > .75 ? 1 - (ph - .75) / .25 : 1, P = [], last = null;
      for (var s = 0; s <= 40 * grow; s++) { var u = s / 40, v = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u], l = Math.hypot(v[0], v[1], v[2]), lift = 1 + .18 * Math.sin(Math.PI * u);
        var p = rot([v[0] / l * lift, v[1] / l * lift, v[2] / l * lift], a, tl); P.push(p); if (p[2] >= 0) last = p; }
      c.strokeStyle = nav ? 'rgba(255,170,110,' + .9 * fade + ')' : 'rgba(244,123,41,' + .7 * fade + ')'; c.lineWidth = 1.8 * k; line(c, P, gx, gy, R);
      if (last) { c.fillStyle = nav ? 'rgba(255,220,240,' + fade + ')' : 'rgba(244,123,41,' + .9 * fade + ')'; c.beginPath(); c.arc(gx + last[0] * R, gy - last[1] * R, 3 * k, 0, 7); c.fill(); } });
    CITY.forEach(function (cc, n) { var p = rot(sph(cc[0], cc[1]), a, tl); if (p[2] < .05) return; var X = gx + p[0] * R, Y = gy - p[1] * R, ph = (t * .8 + n * .37) % 1;
      c.strokeStyle = nav ? 'rgba(255,179,214,' + (1 - ph) * .8 + ')' : 'rgba(207,40,125,' + (1 - ph) * .55 + ')'; c.lineWidth = 1.5; c.beginPath(); c.arc(X, Y, (4 + 16 * ph) * k, 0, 7); c.stroke();
      c.fillStyle = nav ? '#ffe6f5' : 'rgba(207,40,125,.9)'; c.beginPath(); c.arc(X, Y, 2.6 * k, 0, 7); c.fill(); });
  }

  var list = Array.prototype.slice.call(document.querySelectorAll('canvas.globe'));
  function size(cv) { var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); cv._dpr = d; cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); }
  list.forEach(function (cv) { size(cv); cv._vis = true; draw(cv, 2); });
  window.addEventListener('resize', function () { list.forEach(function (cv) { size(cv); draw(cv, cv._t || 2); }); });
  if (reduce || !list.length) return;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { e.target._vis = e.isIntersecting; }); });
    list.forEach(function (cv) { io.observe(cv); });
  }
  var t0 = performance.now();
  (function loop(now) { var t = (now - t0) / 1000 + 2; list.forEach(function (cv) { if (cv._vis) { cv._t = t; draw(cv, t); } }); requestAnimationFrame(loop); })(t0);
})();
