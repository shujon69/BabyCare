/* হালকা 3D টিল্ট: হিরো প্লেট + পেজের সব কার্ড */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CARDS = '.pcard,.stage-card,.tip,.sum,.src,.side-box,.check,.chip,.callout,.notice,.warn,' +
    '.track-item,.ms-item,.ms-group,.rem-item,.chart-card,.recipe,.track-shell,.ms-shell,.rem-shell';
  var wrap = document.querySelector('.hero .plate-wrap');
  /* অনেক ফোন hover সাপোর্ট দেখায়, তাই টাচ পয়েন্ট দিয়েও চেনা হয় */
  var touch = navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (touch) document.documentElement.classList.add('t3d-touch');
  var gx = 0; /* ফোন কতটা ডানে-বামে কাত */
  var active = null, queued = false;

  function clamp(v) { return Math.max(-0.5, Math.min(0.5, v)); }

  function set(el, rx, ry) {
    el.classList.add('t3d-on');
    /* important না দিলে পেজের reveal অ্যানিমেশন transform আটকে রাখে */
    el.style.setProperty('transform', 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)', 'important');
  }
  function clear(el) { el.style.removeProperty('transform'); /* t3d-on থাকলে ধীরে সোজা হয় */ }

  function tiltHero(px, py) {
    wrap.style.setProperty('--ry', (px * 14) + 'deg');
    wrap.style.setProperty('--rx', (-py * 14) + 'deg');
  }

  /* মাউস/আঙুল যেদিকে, কার্ড সেদিকে হেলে */
  function move(e) {
    var el = e.target.closest && e.target.closest(CARDS);
    if (el !== active && active) clear(active);
    active = el;
    if (el) {
      var r = el.getBoundingClientRect();
      var max = r.width > 500 || r.height > 400 ? 2 : 8;
      set(el, -clamp((e.clientY - r.top) / r.height - 0.5) * max, clamp((e.clientX - r.left) / r.width - 0.5) * max);
    }
    if (wrap && e.pointerType === 'mouse') {
      var h = wrap.getBoundingClientRect();
      if (h.bottom > 0) tiltHero(clamp((e.clientX - h.left - h.width / 2) / window.innerWidth),
                                 clamp((e.clientY - h.top - h.height / 2) / window.innerHeight));
    }
  }
  function release() {
    if (active) clear(active);
    active = null;
  }

  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerdown', move, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.pointerType !== 'mouse') { release(); queue(); }
    }, { passive: true });
  });
  document.documentElement.addEventListener('pointerleave', function () {
    release();
    if (wrap) tiltHero(0, 0);
  });

  /* মোবাইলে স্ক্রল করলে ছোট কার্ডগুলো 3D-তে ঘোরে */
  function onScroll() {
    queued = false;
    var vh = window.innerHeight;
    var i = 0;
    [].forEach.call(document.querySelectorAll(CARDS), function (el) {
      var r = el.getBoundingClientRect();
      if (el === active || !r.height || r.bottom < 0 || r.top > vh) return;
      var d = clamp((r.top + r.height / 2 - vh / 2) / vh);
      var side = i++ % 2 ? -1 : 1;
      /* বড় বক্সে খুব হালকা, ছোট কার্ডে স্পষ্ট */
      if (r.height > vh * 0.6) set(el, -d * 3, gx * 3);
      else set(el, -d * 24, side * 6 + gx * 14);
    });
  }
  function queue() {
    if (touch && !queued) { queued = true; window.requestAnimationFrame(onScroll); }
  }
  window.addEventListener('scroll', queue, { passive: true });
  document.addEventListener('click', function () { setTimeout(queue, 100); });
  queue();

  /* ফোন কাত করলে কার্ডও কাত হয় */
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    var v = clamp(e.gamma / 60);
    if (Math.abs(v - gx) > 0.03) { gx = v; queue(); }
  });
})();
