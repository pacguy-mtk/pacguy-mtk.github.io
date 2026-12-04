/**
 * Tarot 3D table: bridge to the existing Backend and voice module.
 * Load AFTER config.js, tarot-data.js, backend.js, oracle-access.js and tarot-voice.js, BEFORE the 3D page script.
 * The 3D page never talks to Google or the voice service itself. It only calls what is listed here,
 * so changes to Backend (models, tokens, prompts, languages) keep working without touching the scene code.
 */
(function () {
  'use strict';
  var B = window.Backend, A = window.OracleAccess, C = window.TAROT_CONFIG || {};
  if (!B) return;
  window.TAROT3D_ORACLE = {
    live: true,
    get categories() { return B.getCategories(); },
    mode: function () { return B.getMode(); },
    needsChoice: function () { return !B.getMode(); },
    canStart: function () { return B.canStartReading(); },
    tokens: function () { return B.getTokens(); },
    pillText: function () {
      var m = B.getMode();
      if (m === 'owner') { var t = B.getTokens(); return t.left + '/' + t.max + ' daily tokens'; }
      if (m === 'own') return 'My key ' + B.maskedKey();
      if (m === 'local') return 'Basic reading';
      return 'Choose your Oracle';
    },
    // opts: {} first-run choice, or { reason: 'out' } when the daily tokens are used up
    openAccess: function (opts) { if (A) A.open(opts || {}); },
    onChange: function (fn) { B.on('change', fn); },
    setMode: function (m) { B.setMode(m); },
    languages: function () { return B.getLanguages(); },
    getLanguage: function () { return B.getLanguage(); },
    setLanguage: function (id) { B.setLanguage(id); },
    questionMax: C.QUESTION_MAX_CHARS || 200,
    revealSpeed: C.REVEAL_SPEED || 0.7,
    clean: function (t) { return B.sanitizeQuestion(t); },
    saveKey: async function (k) {
      if (!B.isValidKeyFormat(k)) return { ok: false, message: 'That does not look like a Google key.' };
      var r = await B.verifyKey(k);
      if (r.ok) B.saveOwnKey(k);
      return r;
    },
    // cards: [{...masterTarotDatabase entry, isReversed}] in Past, Present, Future order
    // question: null or { categoryId, text }
    // returns { text, source: 'ai'|'local'|'mock', note? }
    read: function (cards, question) {
      var q = question ? { categoryId: question.categoryId, text: B.sanitizeQuestion(question.text) } : null;
      return B.fireNarrator(cards, q);
    }
  };
})();
