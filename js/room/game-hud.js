/* js/room/game-hud.js — Diegetic inspect tags, gyro parallax, micro-SFX, and Tempest V3 desk companion.
 * Exposes window.RoomHUD and window.RoomParallax. Zero external deps, static GitHub Pages safe.
 */
(function (global) {
  'use strict';

  var META = {
    gallery: { code: '01', name: 'GALLERY', sub: 'Works & Clips', color: '#42e8d4' },
    radio:   { code: '02', name: 'RADIO',   sub: 'OST Deck',      color: '#ffb25c' },
    lumie:   { code: '03', name: 'LUMIE',   sub: 'AI Guide',      color: '#b9f27c' },
    tarot:   { code: '04', name: 'TAROT',   sub: '3D Oracle',     color: '#b48cff' },
    server:  { code: '05', name: 'SYSTEMS', sub: 'Dev Rack',      color: '#7aa7ff' },
    phone:   { code: '06', name: 'CONTACT', sub: 'Signal Online', color: '#ff7a9c' },
    mug:     { code: '07', name: 'KO-FI',   sub: 'Warm Mug',      color: '#ff6a4d' },
    lamp:    { code: '08', name: 'SEASON',  sub: 'Tap to switch',  color: '#ff4f62' }
  };

  /* ---------- Diegetic RPG inspect tag (#label) ---------- */
  var labelEl = null;
  var dockTimer = 0;

  function ensureLabel() {
    if (!labelEl) labelEl = document.getElementById('label');
    return labelEl;
  }

  function renderTag(el, id) {
    var m = META[id];
    if (!m) return false;
    el.style.setProperty('--tc', m.color);
    el.innerHTML =
      '<span class="tag-code">' + m.code + '</span>' +
      '<span class="tag-copy">' +
        '<span class="tag-name">' + m.name + '</span>' +
        '<span class="tag-sub">' + m.sub + '</span>' +
      '</span>';
    return true;
  }

  function setTag(id, x, y, isTouch) {
    var el = ensureLabel();
    if (!el || !renderTag(el, id)) { clearTag(); return; }
    clearTimeout(dockTimer);
    if (isTouch) {
      el.classList.add('docked');
      el.style.transform = '';
      el.classList.add('on');
      dockTimer = setTimeout(clearTag, 2200);
    } else {
      el.classList.remove('docked');
      var tx = Math.min(Math.max(12, Math.round(x + 16)), Math.max(12, global.innerWidth - 190));
      var ty = Math.min(Math.max(12, Math.round(y + 16)), Math.max(12, global.innerHeight - 64));
      el.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      el.classList.add('on');
    }
  }

  function clearTag() {
    clearTimeout(dockTimer);
    var el = ensureLabel();
    if (el) el.classList.remove('on', 'docked');
  }

  /* ---------- Synthesized Web Audio micro-SFX ---------- */
  var audioCtx = null;
  var lastTick = 0;

  function unlockAudio() {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    } catch (e) {}
  }

  function sfx(kind) {
    try {
      if (localStorage.getItem('zj_lumie_voice_muted') === '1') return;
    } catch (e) {}
    if (!audioCtx || audioCtx.state !== 'running') return;
    var now = audioCtx.currentTime;
    if (kind === 'hover' && now - lastTick < 0.09) return;
    lastTick = now;

    try {
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (kind === 'hover') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(860, now + 0.035);
        gain.gain.setValueAtTime(0.025, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.start(now); osc.stop(now + 0.045);
      } else if (kind === 'tap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.start(now); osc.stop(now + 0.065);
      } else if (kind === 'open') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.start(now); osc.stop(now + 0.12);
      } else if (kind === 'close') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.08);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.start(now); osc.stop(now + 0.1);
      } else if (kind === 'pet') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.start(now); osc.stop(now + 0.15);
      } else if (kind === 'season') {
        /* A tiny sleigh-like rise: chimes plus a soft filtered whoosh. */
        var notes = [523.25, 659.25, 783.99];
        notes.forEach(function (hz, i) {
          var ch = audioCtx.createOscillator(), cg = audioCtx.createGain();
          ch.type = 'sine'; ch.frequency.setValueAtTime(hz, now + i * .08);
          cg.gain.setValueAtTime(.0001, now + i * .08); cg.gain.exponentialRampToValueAtTime(.045, now + i * .08 + .015); cg.gain.exponentialRampToValueAtTime(.0001, now + i * .08 + .28);
          ch.connect(cg); cg.connect(audioCtx.destination); ch.start(now + i * .08); ch.stop(now + i * .08 + .3);
        });
        var whoosh = audioCtx.createOscillator(), wg = audioCtx.createGain();
        whoosh.type = 'sawtooth'; whoosh.frequency.setValueAtTime(180, now); whoosh.frequency.exponentialRampToValueAtTime(720, now + .72);
        wg.gain.setValueAtTime(.0001, now); wg.gain.exponentialRampToValueAtTime(.018, now + .08); wg.gain.exponentialRampToValueAtTime(.0001, now + .75);
        whoosh.connect(wg); wg.connect(audioCtx.destination); whoosh.start(now); whoosh.stop(now + .78);
      }
    } catch (e) {}
  }

  /* ---------- Gyro Parallax (with iOS 13+ user-gesture permission) ---------- */
  var parallax = {
    active: false,
    requested: false,
    x: 0,
    y: 0,
    baseBeta: null,
    baseGamma: null
  };

  function onOrient(e) {
    if (e.beta == null && e.gamma == null) return;
    if (parallax.baseBeta === null) {
      parallax.baseBeta = e.beta || 0;
      parallax.baseGamma = e.gamma || 0;
    }
    var dg = (e.gamma || 0) - parallax.baseGamma;
    var db = (e.beta || 0) - parallax.baseBeta;
    var clamp = function (v) { return Math.max(-1, Math.min(1, v)); };
    parallax.x = clamp(dg / 22);
    parallax.y = clamp(db / 22);
    parallax.active = true;
  }

  function startGyroListener() {
    if (parallax.requested) return;
    parallax.requested = true;
    global.addEventListener('deviceorientation', onOrient, { passive: true });
  }

  function requestGyro() {
    if (typeof global.DeviceOrientationEvent === 'undefined') return Promise.resolve(false);
    if (typeof global.DeviceOrientationEvent.requestPermission === 'function') {
      if (parallax.requested) return Promise.resolve(parallax.active);
      return global.DeviceOrientationEvent.requestPermission()
        .then(function (state) {
          if (state === 'granted') { startGyroListener(); return true; }
          return false;
        })
        .catch(function () { return false; });
    }
    startGyroListener();
    return Promise.resolve(true);
  }

  /* ---------- Dock scroll affordance (edge fade + chevron hints) ---------- */
  function initDockScroll() {
    var dock = document.getElementById('dock');
    if (!dock) return;

    var wrap = document.createElement('div');
    wrap.id = 'dockWrap';
    dock.parentNode.insertBefore(wrap, dock);
    wrap.appendChild(dock);

    var prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'dock-arrow dock-prev';
    prev.setAttribute('aria-label', 'Scroll menu left');
    prev.innerHTML = '<i class="fas fa-chevron-left"></i>';

    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'dock-arrow dock-next';
    next.setAttribute('aria-label', 'Scroll menu right');
    next.innerHTML = '<i class="fas fa-chevron-right"></i>';

    wrap.append(prev, next);

    function sync() {
      var max = Math.max(0, dock.scrollWidth - dock.clientWidth);
      var hasLeft = dock.scrollLeft > 4;
      var hasRight = dock.scrollLeft < max - 4;
      dock.classList.toggle('has-left', hasLeft);
      dock.classList.toggle('has-right', hasRight);
      wrap.classList.toggle('has-left', hasLeft);
      wrap.classList.toggle('has-right', hasRight);
    }

    prev.addEventListener('click', function () {
      unlockAudio(); sfx('hover');
      dock.scrollBy({ left: -160, behavior: 'smooth' });
    });
    next.addEventListener('click', function () {
      unlockAudio(); sfx('hover');
      dock.scrollBy({ left: 160, behavior: 'smooth' });
    });

    dock.addEventListener('scroll', sync, { passive: true });
    global.addEventListener('resize', sync);
    setTimeout(sync, 120);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDockScroll);
  } else {
    initDockScroll();
  }

  global.RoomParallax = parallax;
  global.RoomHUD = {
    META: META,
    setTag: setTag,
    clearTag: clearTag,
    sfx: sfx,
    unlockAudio: unlockAudio,
    requestGyro: requestGyro
  };
})(window);
