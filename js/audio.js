/* 키 이름, 손가락 녹음, 효과음. 녹음이 없으면 브라우저 음성합성을 사용한다. */
'use strict';

const Sound = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let voiceGain = null, sfxGain = null;
  const clips = { ko: new Map(), en: new Map() };
  const loads = {};
  let lang = 'ko';
  let current = null;
  let pending = [];
  let timer;

  function ensureCtx() {
    if (ctx || !AC) return ctx;
    try {
      ctx = new AC();
      voiceGain = ctx.createGain(); voiceGain.gain.value = 1.0; voiceGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.35; sfxGain.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  function unlock() {
    ensureCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  async function fetchOne(l, id) {
    const version = id.startsWith('f-') ? '?v=22' : '';
    const res = await fetch(`audio/${l}/${id}.wav${version}`);
    if (!res.ok) throw new Error(res.status);
    return ctx.decodeAudioData(await res.arrayBuffer());
  }

  // 미리 읽는 중에 같은 안내를 요청해도 다운로드는 한 번만 한다.
  function clip(l, id) {
    const cache = clips[l];
    if (!cache.has(id)) {
      const promise = fetchOne(l, id).catch(() => {
        cache.delete(id);
        return null;
      });
      cache.set(id, promise);
    }
    return cache.get(id);
  }

  function load(l) {
    if (loads[l]) return loads[l];
    if (!ensureCtx() || location.protocol === 'file:') return Promise.resolve();
    const ids = [...new Set(['f-l2', 'f-r2', 'f', 'j', 'f-r1', 'f-l1', ...KEY_NAME_TABLE.map(r => r[1])])];
    let i = 0;
    const worker = async () => {
      while (i < ids.length) await clip(l, ids[i++]);
    };
    loads[l] = Promise.all(Array.from({ length: 6 }, worker));
    return loads[l];
  }

  function clearPending() {
    clearTimeout(timer);
    pending = [];
  }

  // 연습 종료, 음성 끄기 등 명시적인 중단에서만 현재 단어를 멈춘다.
  function stop() {
    clearPending();
    const player = current;
    current = null;
    if (!player) return;
    if (player.stop) player.stop();
    else window.speechSynthesis.cancel();
  }

  function play(player) {
    current = player;
    function done() {
      if (current !== player) return;
      current = null;
      pump();
    }
    if (player.start) {
      player.onended = done;
      player.start();
    } else {
      player.onend = player.onerror = done;
      window.speechSynthesis.speak(player);
    }
  }

  async function pump() {
    if (current || !pending.length) return;
    const item = pending[0];
    const delay = item.after - performance.now();
    if (delay > 1) {
      timer = setTimeout(pump, delay);
      return;
    }
    let buffer;
    if (ctx && location.protocol !== 'file:') {
      // 첫 입력 때 네트워크가 늦어도 다음 키 입력은 바로 처리한다.
      let timeout;
      buffer = await Promise.race([
        clip(lang, item.info.id),
        new Promise(resolve => { timeout = setTimeout(resolve, 400); }),
      ]);
      clearTimeout(timeout);
      if (item !== pending[0]) return;
    }
    pending.shift();
    if (buffer) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(voiceGain);
      play(src);
    } else if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(item.info[lang]);
      u.lang = lang === 'ko' ? 'ko-KR' : 'en-US';
      u.voice = speechSynthesis.getVoices().find(v => v.lang?.toLowerCase().startsWith(lang)) || null;
      u.rate = 1.15;
      play(u);
    } else {
      pump();
    }
  }

  // 이미 시작한 한 단어는 끝까지 읽고, 이후에는 가장 최근 입력의 안내만 남긴다.
  // 손 안내를 먼저 읽을 때 20 WPM(600ms/타)에서 다음 입력이 오면 글자 이름은 생략한다.
  function say(keys, deferName = false) {
    unlock();
    clearPending();
    const now = performance.now();
    for (const key of Array.isArray(keys) ? keys : [keys]) {
      const info = KEY_NAMES[key];
      if (!info) continue;
      const wait = deferName && !key.startsWith('#f-') ? 700 : 0;
      pending.push({ info, after: now + wait });
    }
    pump();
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
    load, unlock, say, sfx, stop, clearPending,
  };
})();
