/**
 * Tarot 3D table: bridge to the existing Backend.
 * Load AFTER backend.js and oracle-access.js, BEFORE the 3D page script.
 * The 3D page never talks to Google itself. It only calls what is listed here,
 * so changes to Backend (models, tokens, prompts, languages) keep working.
 */
(function () {
  'use strict';
  var B = window.Backend, A = window.OracleAccess;
  if (!B) return;
  window.TAROT3D_ORACLE = {
    live: true,
    get categories() { return B.getCategories(); },
    mode: function () { return B.getMode(); },
    needsChoice: function () { return !B.getMode(); },
    pillText: function () {
      var m = B.getMode();
      if (m === 'owner') { var t = B.getTokens(); return t.left + '/' + t.max + ' daily tokens'; }
      if (m === 'own') return 'My key ' + B.maskedKey();
      if (m === 'local') return 'Basic reading';
      return 'Choose your Oracle';
    },
    openAccess: function () { if (A) A.open(); },
    onChange: function (fn) { B.on('change', fn); },
    setMode: function (m) { B.setMode(m); },
    saveKey: async function (k) {
      if (!B.isValidKeyFormat(k)) return { ok: false, message: 'That does not look like a Google key.' };
      var r = await B.verifyKey(k);
      if (r.ok) B.saveOwnKey(k);
      return r;
    },
    // cards: [{...masterTarotDatabase entry, isReversed}] in Past, Present, Future order
    // question: null or { categoryId, text }
    read: function (cards, question) {
      var q = question ? { categoryId: question.categoryId, text: B.sanitizeQuestion(question.text) } : null;
      return B.fireNarrator(cards, q);
    }
  };
})();
