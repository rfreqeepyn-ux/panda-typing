/* 소리: 키 이름 음성(미리 만든 wav) + 효과음(Web Audio로 합성).
   wav를 못 읽으면 브라우저 음성합성(speechSynthesis)으로 대신 읽는다. */
'use strict';

const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let voiceGain = null, sfxGain = null;
  const buffers = { ko: new Map(), en: new Map() };
  const loadState = { ko: null, en: null }; // null | Promise
  const failed = { ko: false, en: false };
  let current = null;
  let lang = 'ko';

  function ensureCtx() {
    if (ctx || !AC) return ctx;
    try {
      ctx = new AC();
      voiceGain = ctx.createGain(); voiceGain.gain.value = 1.0; voiceGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.35; sfxGain.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  async function fetchOne(l, id) {
    const res = await fetch(`audio/${l}/${id}.wav`);
    if (!res.ok) throw new Error(res.status);
    const data = await res.arrayBuffer();
    const buf = await new Promise((ok, bad) => {
      const p = ctx.decodeAudioData(data, ok, bad);
      if (p && p.then) p.then(ok, bad);
    });
    buffers[l].set(id, buf);
  }

  function load(l) {
    if (loadState[l]) return loadState[l];
    if (!ensureCtx() || location.protocol === 'file:') { failed[l] = true; return Promise.resolve(); }
    const ids = KEY_NAME_TABLE.map(r => r[1]);
    // 자주 쓰는 글자부터
    let i = 0, errors = 0;
    const worker = async () => {
      while (i < ids.length) {
        const id = ids[i++];
        try { await fetchOne(l, id); } catch (e) { errors++; }
      }
    };
    loadState[l] = Promise.all(Array.from({ length: 6 }, worker)).then(() => {
      if (errors > ids.length / 2) failed[l] = true;
    });
    return loadState[l];
  }

  function unlock() {
    ensureCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  /* --- 브라우저 음성합성 (예비) --- */
  let ttsVoices = [];
  function refreshVoices() { if (window.speechSynthesis) ttsVoices = speechSynthesis.getVoices(); }
  if (window.speechSynthesis) {
    refreshVoices();
    speechSynthesis.onvoiceschanged = refreshVoices;
  }
  function ttsSpeak(texts, l) {
    if (!window.speechSynthesis) return;
    const v = ttsVoices.find(v => v.lang && v.lang.toLowerCase().startsWith(l));
    speechSynthesis.cancel();
    for (const text of texts) {
      const u = new SpeechSynthesisUtterance(text);
      if (v) u.voice = v;
      u.lang = l === 'ko' ? 'ko-KR' : 'en-US';
      u.rate = 1.1;
      speechSynthesis.speak(u);
    }
  }

  function stopCurrent() {
    for (const src of current || []) { try { src.stop(); } catch (e) {} }
    current = null;
  }

  /* 글자(또는 'Enter' 같은 키 이름, '#good' 같은 말)를 읽는다.
     배열을 주면 차례대로 이어서 읽는다. 새로 읽으면 앞의 말은 끊는다. */
  function say(keys) {
    const list = (Array.isArray(keys) ? keys : [keys]).map(k => KEY_NAMES[k]).filter(Boolean);
    if (!list.length) return;
    unlock();
    stopCurrent();
    if (window.speechSynthesis) speechSynthesis.cancel();
    const bufs = list.map(info => buffers[lang].get(info.id));
    if (ctx && bufs.every(Boolean)) {
      let t = ctx.currentTime + 0.01;
      current = bufs.map(buf => {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(voiceGain);
        src.start(t);
        t += buf.duration + 0.06;
        return src;
      });
      return;
    }
    // 아직 못 불러왔거나 실패 → 브라우저 음성으로
    ttsSpeak(list.map(info => lang === 'ko' ? info.ko : info.en), lang);
  }

  /* --- 효과음 --- */
  function tone(freq, start, dur, type = 'sine', vol = 1, freqEnd = null) {
    const t0 = ctx.currentTime + start;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function sfx(kind) {
    if (!ensureCtx()) return;
    unlock();
    switch (kind) {
      case 'ok': tone(1320, 0, 0.07, 'sine', 0.35); break;
      case 'bad':
        tone(220, 0, 0.12, 'square', 0.18, 160);
        tone(150, 0.1, 0.16, 'square', 0.18, 110);
        break;
      case 'combo':
        [784, 988, 1175].forEach((f, i) => tone(f, i * 0.07, 0.14, 'triangle', 0.5));
        break;
      case 'finish':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.55));
        tone(1568, 0.48, 0.5, 'sine', 0.3);
        break;
      case 'click': tone(880, 0, 0.05, 'sine', 0.25); break;
    }
  }

  return {
    setLang(l) { lang = l; load(l); },
    getLang() { return lang; },
    load, unlock, say, sfx,
    stop() {
      stopCurrent();
      if (window.speechSynthesis) speechSynthesis.cancel();
    },
    isReady(l = lang) { return buffers[l].size > 0; },
  };
})();
