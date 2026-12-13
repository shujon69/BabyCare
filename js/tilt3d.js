/* হালকা 3D টিল্ট: হিরো প্লেট + পেজের সব কার্ড */
(function () {
  'use strict';
  /* ফোনে অ্যানিমেশন বন্ধ থাকলে 3D শুরুতে বন্ধ থাকে; উপরের 3D বাটনে চালু/বন্ধ করা যায় */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saved = null;
  try { saved = localStorage.getItem('cf_3d'); } catch (e) {}
  var on = saved ? saved === 'on' : !reduce;

  var bar = document.querySelector('.nav-actions');
  if (bar) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-btn t3d-btn';
    btn.textContent = on ? '3D ✓' : '3D ✕';
    btn.setAttribute('aria-label', '3D ইফেক্ট');
    btn.setAttribute('aria-pressed', String(on));
    btn.addEventListener('click', function () {
      try { localStorage.setItem('cf_3d', on ? 'off' : 'on'); } catch (e) {}
      window.location.reload();
    });
    bar.insertBefore(btn, bar.firstChild);
  }
  if (!on) return;
  document.documentElement.classList.add('t3d');

  var CARDS = '.pcard,.stage-card,.tip,.sum,.src,.side-box,.check,.chip,.callout,.notice,.warn,' +
    '.track-item,.ms-item,.ms-group,.rem-item,.chart-card,.recipe,.track-shell,.ms-shell,.rem-shell';
  var wrap = document.querySelector('.hero .plate-wrap');
  /* অনেক ফোন hover সাপোর্ট দেখায়, তাই টাচ পয়েন্ট দিয়েও চেনা হয় */
  var touch = navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (touch) document.documentElement.classList.add('t3d-touch');
  var gx = 0, gy = 0, idle = 0; /* ফোন কতটা ডানে-বামে কাত */
  var active = null;

  function clamp(v) { return Math.max(-0.5, Math.min(0.5, v)); }

  function set(el, rx, ry) {
    el.classList.add('t3d-on');
    /* important না দিলে পেজের reveal অ্যানিমেশন transform আটকে রাখে */
    el.style.setProperty('box-shadow', (-ry * 2).toFixed(1) + 'px ' + (16 + rx * 2).toFixed(1) + 'px 32px -16px rgba(90,30,140,.45)', 'important');
    el.style.setProperty('transform', 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)', 'important');
  }
  function clear(el) { el.style.removeProperty('transform'); el.style.removeProperty('box-shadow'); /* t3d-on থাকলে ধীরে সোজা হয় */ }

  function tiltHero(px, py) {
    wrap.style.setProperty('--ry', (px * 14) + 'deg');
    wrap.style.setProperty('--rx', (-py * 14) + 'deg');
  }

  /* মাউস/আঙুল যেদিকে, কার্ড সেদিকে হেলে */
  function move(e) {
    var el = e.target.closest && e.target.closest(CARDS);
    if (el && el.offsetHeight > 320) el = null;
    if (el !== active && active) clear(active);
    active = el;
    if (el) {
      var r = el.getBoundingClientRect();
      var max = r.width > 500 ? 4 : 10;
      set(el, -clamp((e.clientY - r.top) / r.height - 0.5) * max, clamp((e.clientX - r.left) / r.width - 0.5) * max);
    }
    if (wrap) {
      var h = wrap.getBoundingClientRect();
      if (h.bottom > 0) tiltHero(clamp((e.clientX - h.left - h.width / 2) / window.innerWidth),
                                 clamp((e.clientY - h.top - h.height / 2) / window.innerHeight));
    }
  }
  function release() {
    if (active) clear(active);
    active = null;
  }

  function mouse(e) { if (e.pointerType !== 'touch') move(e); }
  document.addEventListener('pointermove', mouse, { passive: true });

  /* কার্ডে আঙুল ছুঁলে সেদিকে হেলে; স্ক্রল শুরু হলেই সোজা হয়ে যায় */
  var sx = 0, sy = 0, wait = 0;
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    sx = t.clientX; sy = t.clientY;
    var target = e.target;
    clearTimeout(wait);
    wait = setTimeout(function () { move({ target: target, clientX: sx, clientY: sy }); }, 160);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    var t = e.touches[0];
    if (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8) { clearTimeout(wait); release(); }
  }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) {
    document.addEventListener(n, function () { clearTimeout(wait); release(); }, { passive: true });
  });

  /* আঙুল বা ফোন নড়লে প্লেটের নিজের দোল থামে, ৩ সেকেন্ড পর আবার শুরু */
  function hold() {
    var c = document.documentElement.classList;
    c.remove('t3d-touch');
    clearTimeout(idle);
    idle = setTimeout(function () { if (touch) c.add('t3d-touch'); }, 3000);
  }
  document.documentElement.addEventListener('pointerleave', function () {
    release();
    if (wrap) tiltHero(0, 0);
  });

  /* ফোন কাত করলে উপরের প্লেট কাত হয় */
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var x = clamp(e.gamma / 60), y = clamp(((e.beta || 0) - 45) / 60);
    if (Math.abs(x - gx) < 0.02 && Math.abs(y - gy) < 0.02) return;
    gx = x; gy = y;
    hold();
    if (wrap && window.pageYOffset < window.innerHeight) tiltHero(gx, gy);
  });
})();
