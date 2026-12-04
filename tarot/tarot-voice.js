/**
 * Tarot Divination: voice module (v0.9.5).
 * Ported unchanged in behaviour from the old 2D controller: unlock audio, welcome greeting, Major Arcana name clips,
 * and the spoken final reading (English AI readings only, through TAROT_CONFIG.TTS_PROXY_URL).
 * Load AFTER config.js and backend.js, BEFORE the 3D page. API: window.TarotVoice.
 */
(function () {
  'use strict';
  const B = window.Backend;
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  let muted = false;
  let noteSink = function () { };
  let audioCtx = null;
  let activeVoiceSource = null;
  const activeVoiceSources = new Set();
  let activeFinalVoiceAudio = null;
  let activeFinalVoiceUrl = '';
  let finalVoiceBlob = null;
  let finalVoiceArrayBuffer = null;
  let finalVoiceText = '';
  let finalVoiceRequest = null;
  let voiceAudio = null;
  let voiceUnlocked = false;
  let welcomeVoiceBufferPromise = null;
  let welcomeVoiceAttempt = null;
  let welcomeVoicePlayed = false;
  const majorVoiceBuffers = new Map();

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => { });
    return audioCtx;
  }

  function stopVoicePlayback() {
    if (activeVoiceSource) try { activeVoiceSource.stop(); } catch (e) { /* already stopped */ }
    activeVoiceSource = null;
    activeVoiceSources.forEach(source => { try { source.stop(); } catch (e) { /* already stopped */ } });
    activeVoiceSources.clear();
    if (voiceAudio) {
      voiceAudio.pause();
      voiceAudio.currentTime = 0;
    }
    if (activeFinalVoiceAudio) {
      activeFinalVoiceAudio.pause();
      activeFinalVoiceAudio.removeAttribute('src');
      activeFinalVoiceAudio.load();
      activeFinalVoiceAudio = null;
    }
    if (activeFinalVoiceUrl) {
      URL.revokeObjectURL(activeFinalVoiceUrl);
      activeFinalVoiceUrl = '';
    }
  }

  async function playVoiceBuffer(buffer) {
    let ctx;
    try { ctx = getAudioContext(); } catch (error) { return false; }
    if (!ctx || !buffer) return false;
    if (ctx.state === 'suspended') {
      try { await ctx.resume(); } catch (e) { return false; }
    }
    if (ctx.state !== 'running') return false;

    stopVoicePlayback();
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = 0.95;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.addEventListener('ended', () => {
      activeVoiceSources.delete(source);
      if (activeVoiceSource === source) activeVoiceSource = null;
      source.disconnect();
      gain.disconnect();
    }, { once: true });
    activeVoiceSource = source;
    activeVoiceSources.add(source);
    source.start(ctx.currentTime + 0.035);
    return true;
  }

  function loadMajorVoice(cardId) {
    if (!Number.isInteger(cardId) || cardId < 0 || cardId > 21) return Promise.resolve(null);
    if (majorVoiceBuffers.has(cardId)) return majorVoiceBuffers.get(cardId);
    let ctx;
    try { ctx = getAudioContext(); } catch (error) { return Promise.resolve(null); }
    if (!ctx) return Promise.resolve(null);

    const pending = fetch(`assets/voices/major/${cardId}.ogg`, { cache: 'force-cache' })
      .then(response => {
        if (!response.ok) throw new Error(`Major Arcana voice ${cardId} failed to load (${response.status})`);
        return response.arrayBuffer();
      })
      .then(data => ctx.decodeAudioData(data));
    majorVoiceBuffers.set(cardId, pending);
    pending.catch(() => majorVoiceBuffers.delete(cardId));
    return pending;
  }

  function loadWelcomeVoice() {
    if (welcomeVoiceBufferPromise) return welcomeVoiceBufferPromise;
    let ctx;
    try { ctx = getAudioContext(); } catch (error) { return Promise.resolve(null); }
    if (!ctx) return Promise.resolve(null);

    welcomeVoiceBufferPromise = fetch('assets/voices/welcome.ogg', { cache: 'force-cache' })
      .then(response => {
        if (!response.ok) throw new Error(`Tarot welcome voice failed to load (${response.status})`);
        return response.arrayBuffer();
      })
      .then(data => ctx.decodeAudioData(data));
    welcomeVoiceBufferPromise.catch(() => { welcomeVoiceBufferPromise = null; });
    return welcomeVoiceBufferPromise;
  }

  async function startWelcomeVoice() {
    if (welcomeVoicePlayed) return true;
    if (muted) return false;
    let ctx;
    try { ctx = getAudioContext(); } catch (error) { return false; }
    if (!ctx) return false;
    if (welcomeVoiceAttempt) return welcomeVoiceAttempt;

    welcomeVoiceAttempt = (async () => {
      try {
        const buffer = await loadWelcomeVoice();
        if (!buffer) return false;
        if (ctx.state === 'suspended') {
          try { await ctx.resume(); } catch (error) { return false; }
        }
        if (ctx.state !== 'running') return false;
        const played = await playVoiceBuffer(buffer);
        if (played) welcomeVoicePlayed = true;
        return played;
      } catch (error) {
        console.warn('[Tarot voice] Welcome clip unavailable:', error);
        return false;
      }
    })();

    try { return await welcomeVoiceAttempt; }
    finally { welcomeVoiceAttempt = null; }
  }

  function unlockAudio() {
    try { getAudioContext(); } catch (error) { }
    if (!voiceAudio) {
      voiceAudio = new Audio();
      voiceAudio.preload = 'auto';
    }
    if (!voiceUnlocked) {
      voiceUnlocked = true;
      try {
        voiceAudio.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        const p = voiceAudio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => { voiceAudio.pause(); voiceAudio.currentTime = 0; }).catch(() => { voiceUnlocked = false; });
        }
      } catch (e) { }
    }
  }

  function unlockWelcomeVoice() {
    document.removeEventListener('pointerdown', unlockWelcomeVoice, true);
    document.removeEventListener('keydown', unlockWelcomeVoice, true);
    unlockAudio();
    void startWelcomeVoice();
  }

  async function playMajorVoice(cardData, voicePromise) {
    if (muted || !cardData || !(cardData.id >= 0 && cardData.id <= 21) || !voicePromise) return;
    try {
      const buffer = await voicePromise;
      if (buffer) {
        await sleep(1000); // Give the card flip a beat before its name is spoken.
        await playVoiceBuffer(buffer);
      }
    } catch (error) {
      console.warn('[Tarot voice] Major Arcana clip unavailable:', cardData.name, error);
    }
  }

  async function getFinalReadingVoice(text) {
    if (B.getLanguage() !== 'en' || !text) return null;
    const endpoint = window.TAROT_CONFIG.TTS_PROXY_URL;
    if (!endpoint) return null;

    // Clean markdown syntax (*, #, **, URLs) so Gradium reads clean, natural speech
    const clean = String(text)
      .replace(/\*\([^*]*\)\*/g, '')
      .replace(/[*_#`~>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return null;
    const ttsText = clean.slice(0, 1000);

    if (finalVoiceText === ttsText && finalVoiceBlob) {
      return { format: 'wav', blob: finalVoiceBlob, arrayBuffer: finalVoiceArrayBuffer };
    }

    if (finalVoiceRequest) finalVoiceRequest.abort();
    const controller = new AbortController();
    finalVoiceRequest = controller;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: ttsText }),
        signal: controller.signal
      });
      if (!response.ok) {
        let detail = '';
        try {
          const body = await response.json();
          if (body?.error === 'empty_audio') detail = ': no audio data was returned';
          else if (body?.error === 'tts_upstream_error') detail = ': voice generation failed';
          else if (body?.error === 'tts_not_configured') detail = ': voice is not configured';
          else if (body?.error === 'tts_timeout') detail = ': voice generation timed out';
          if (Number.isInteger(body?.upstream_status)) detail += ` (voice service HTTP ${body.upstream_status})`;
        } catch (error) { /* Keep the HTTP status if the proxy response is not JSON. */ }
        throw new Error(`Final reading voice request failed (HTTP ${response.status}${detail})`);
      }
      const audioData = await response.arrayBuffer();
      if (controller.signal.aborted || B.getLanguage() !== 'en') return null;
      if (!audioData.byteLength) throw new Error('The voice service returned no audio data');
      finalVoiceBlob = new Blob([audioData], { type: 'audio/wav' });
      finalVoiceArrayBuffer = audioData;
      finalVoiceText = ttsText;
      return { format: 'wav', blob: finalVoiceBlob, arrayBuffer: audioData };
    } catch (error) {
      if (error.name !== 'AbortError' && finalVoiceRequest === controller) {
        console.warn('[Tarot voice] Final reading audio unavailable:', error);
        const detail = error?.message ? ` ${error.message}` : '';
        noteSink(`English voice is unavailable right now.${detail}`);
      }
      return null;
    } finally {
      if (finalVoiceRequest === controller) finalVoiceRequest = null;
    }
  }

  async function playFinalReadingVoice(text) {
    if (muted || B.getLanguage() !== 'en' || !text) return false;
    stopVoicePlayback();
    const voice = await getFinalReadingVoice(text);
    if (!voice || B.getLanguage() !== 'en') return false;

    // 1. Try unlocked HTMLAudioElement (matching Lumie)
    if (voice.blob) {
      try {
        if (!voiceAudio) {
          voiceAudio = new Audio();
          voiceAudio.preload = 'auto';
        }
        const url = URL.createObjectURL(voice.blob);
        activeFinalVoiceUrl = url;
        voiceAudio.pause();
        voiceAudio.src = url;
        voiceAudio.currentTime = 0;
        await voiceAudio.play();
        return true;
      } catch (audioErr) {
        console.warn('[Tarot voice] HTMLAudioElement blocked or failed, attempting Web Audio fallback:', audioErr);
      }
    }

    // 2. Resilient fallback: decode WAV into Web Audio buffer (already unlocked by card taps)
    if (voice.arrayBuffer) {
      try {
        const ctx = getAudioContext();
        if (ctx) {
          if (ctx.state === 'suspended') await ctx.resume();
          const buffer = await ctx.decodeAudioData(voice.arrayBuffer.slice(0));
          const played = await playVoiceBuffer(buffer);
          if (played) return true;
        }
      } catch (webAudioErr) {
        console.warn('[Tarot voice] Web Audio fallback decode failed:', webAudioErr);
      }
    }

    noteSink('English voice is unavailable right now. The audio could not be played.');
    return false;
  }

  function clearFinalReadingVoice() {
    if (finalVoiceRequest) finalVoiceRequest.abort();
    finalVoiceRequest = null;
    finalVoiceBlob = null;
    finalVoiceArrayBuffer = null;
    finalVoiceText = '';
    stopVoicePlayback();
  }

  // =========================================================================
  // High-Entropy Selection Engine
  // =========================================================================

  // Uniform [0,1) from the OS CSPRNG, then mixed with the high-resolution timer


  window.TarotVoice = {
    unlock: unlockAudio,
    start: function () {
      document.addEventListener('pointerdown', unlockWelcomeVoice, true);
      document.addEventListener('keydown', unlockWelcomeVoice, true);
      void startWelcomeVoice();
    },
    major: function (id) { return playMajorVoice({ id: id }, loadMajorVoice(id)); },
    preloadMajor: function (id) { return loadMajorVoice(id); },
    stop: stopVoicePlayback,
    speak: playFinalReadingVoice,
    clear: clearFinalReadingVoice,
    setMuted: function (m) { muted = !!m; if (muted) stopVoicePlayback(); },
    setNoteSink: function (fn) { noteSink = typeof fn === 'function' ? fn : function () { }; },
    audioContext: getAudioContext
  };
})();
