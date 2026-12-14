/* js/shared/world-state.js — Shared cross-room state (zj_world_v1) and smooth scene veil transitions.
 * Zero dependencies, safe try/catch JSON fallback, never modifies existing tarot_* or zj_* keys.
 */
(function (global) {
  'use strict';

  var KEY = 'zj_world_v1';

  function todayId() {
    // UTC+8 (Malaysia) date id matching tarot/config.js RESET_UTC_OFFSET_HOURS
    return new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  }

  function defaults() {
    return {
      v: 1,
      lastRoom: 'room',
      tarot: { day: '', cards: [], reversed: [], aura: '' },
      pet: { mood: 'cozy', pats: 0, lastPetAt: 0 },
      radio: { trackIndex: 0, playing: false },
      visitedHotspots: []
    };
  }

  function read() {
    var base = defaults();
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) return base;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return base;
      return {
        v: 1,
        lastRoom: typeof d.lastRoom === 'string' ? d.lastRoom : base.lastRoom,
        tarot: {
          day: d.tarot && typeof d.tarot.day === 'string' ? d.tarot.day : '',
          cards: d.tarot && Array.isArray(d.tarot.cards) ? d.tarot.cards.slice(0, 3).map(String) : [],
          reversed: d.tarot && Array.isArray(d.tarot.reversed) ? d.tarot.reversed.slice(0, 3).map(Boolean) : [],
          aura: d.tarot && typeof d.tarot.aura === 'string' ? d.tarot.aura : ''
        },
        pet: {
          mood: d.pet && typeof d.pet.mood === 'string' ? d.pet.mood : 'cozy',
          pats: d.pet && Number.isFinite(d.pet.pats) ? Math.max(0, Math.floor(d.pet.pats)) : 0,
          lastPetAt: d.pet && Number.isFinite(d.pet.lastPetAt) ? d.pet.lastPetAt : 0
        },
        radio: {
          trackIndex: d.radio && Number.isFinite(d.radio.trackIndex) ? Math.max(0, Math.floor(d.radio.trackIndex)) : 0,
          playing: Boolean(d.radio && d.radio.playing)
        },
        visitedHotspots: Array.isArray(d.visitedHotspots) ? d.visitedHotspots.slice(0, 20).map(String) : []
      };
    } catch (e) {
      return base;
    }
  }

  function write(state) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function update(mutator) {
    var st = read();
    mutator(st);
    write(st);
    return st;
  }

  function deriveAura(cards, reversed) {
    var revCount = (reversed || []).filter(Boolean).length;
    var text = (cards || []).join(' ').toLowerCase();
    if (/star|moon|high priestess|hermit|world/.test(text)) return 'starlight';
    if (/sun|strength|empress|chariot|lovers|magician/.test(text) || revCount === 0) return 'warm';
    return 'mystic';
  }

  function recordTarot(cards, reversed) {
    var day = todayId();
    var aura = deriveAura(cards, reversed);
    var tarot = {
      day: day,
      cards: (cards || []).slice(0, 3).map(String),
      reversed: (reversed || []).slice(0, 3).map(Boolean),
      aura: aura
    };
    update(function (st) { st.tarot = tarot; });
    return tarot;
  }

  function recordPetPat() {
    var out = null;
    update(function (st) {
      st.pet.pats += 1;
      st.pet.lastPetAt = Date.now();
      st.pet.mood = st.pet.pats >= 5 ? 'happy' : 'cozy';
      out = st.pet;
    });
    return out;
  }

  function recordRadio(trackIndex, playing) {
    update(function (st) {
      if (Number.isFinite(trackIndex)) st.radio.trackIndex = Math.max(0, Math.floor(trackIndex));
      if (typeof playing === 'boolean') st.radio.playing = playing;
    });
  }

  function recordHotspot(id) {
    if (!id) return;
    update(function (st) {
      if (st.visitedHotspots.indexOf(id) === -1) st.visitedHotspots.push(id);
    });
  }

  function hasTodayTarot(st) {
    var s = st || read();
    return Boolean(s.tarot && s.tarot.day === todayId() && s.tarot.cards.length > 0);
  }

  /* ---------- Smooth cross-page scene veil ---------- */
  function attachVeil() {
    if (!document.body || document.getElementById('sceneVeil')) return;
    var reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    if (!document.getElementById('sceneVeilStyle')) {
      var st = document.createElement('style');
      st.id = 'sceneVeilStyle';
      st.textContent = '.scene-veil{position:fixed;inset:0;z-index:9999;background:#060a13;opacity:0;pointer-events:none;transition:opacity .22s ease}.scene-veil.on{opacity:1;pointer-events:auto}';
      document.head.appendChild(st);
    }

    var veil = document.createElement('div');
    veil.id = 'sceneVeil';
    veil.className = 'scene-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);

    // Ensure veil clears when returning via browser back/forward cache
    global.addEventListener('pageshow', function () { veil.classList.remove('on'); });

    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      var href = a.getAttribute('href') || '';
      if (!/^(?:room\.html|index\.html|tarot\/index\.html)(?:[?#]|$)/.test(href)) return;
      e.preventDefault();
      veil.classList.add('on');
      setTimeout(function () { global.location.href = a.href; }, 180);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachVeil);
  } else {
    attachVeil();
  }

  global.ZiJunWorld = {
    KEY: KEY,
    todayId: todayId,
    read: read,
    write: write,
    update: update,
    recordTarot: recordTarot,
    recordPetPat: recordPetPat,
    recordRadio: recordRadio,
    recordHotspot: recordHotspot,
    hasTodayTarot: hasTodayTarot
  };
})(window);
