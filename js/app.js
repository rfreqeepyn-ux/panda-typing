/* 판다 타자 교실 - 화면과 연습 진행 */
'use strict';
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

  /* ---------- 저장 ---------- */
  const SAVE_KEY = 'pandaTyping.v1';
  const DEFAULTS = { stars: {}, best: {}, last: null, settings: { voice: 'pressed', lang: 'ko', sfx: 'on', hand: 'on' } };
  let data = (() => {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (d && typeof d === 'object') {
        return { ...JSON.parse(JSON.stringify(DEFAULTS)), ...d, settings: { ...DEFAULTS.settings, ...(d.settings || {}) } };
      }
    } catch (e) { /* 무시 */ }
    return JSON.parse(JSON.stringify(DEFAULTS));
  })();
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* 무시 */ } };
  const S = () => data.settings;

  const CHAPTER_TIPS = {
    home: '👆 양손 집게손가락을 <b>F</b>와 <b>J</b>의 볼록한 돌기 위에 올리고 시작해요.',
    top: '☝️ 윗줄을 친 다음엔 손가락이 다시 <b>기본 자리</b>로 돌아와요.',
    bottom: '👇 아랫줄은 손가락을 살짝 <b>굽혀서</b> 쳐요.',
    caps: '⇧ 대문자는 <b>Shift</b>를 누른 채로 쳐요. 왼쪽·오른쪽 Shift 중 <b>편한 쪽</b>으로!',
    sym: '🔢 숫자는 그냥, 키 위쪽에 작게 있는 기호는 <b>Shift</b>를 누른 채로 쳐요.',
    words: '␣ 단어 사이에는 <b>엄지손가락</b>으로 스페이스!',
    sent: '✍️ 대문자, 띄어쓰기, 마침표까지 <b>꼼꼼하게</b>!',
    explore: '🔍 화면 속 키를 <b>마우스로 눌러도</b> 이름을 알려 줘요.',
  };
  const IDLE_LINES = ['천천히, 정확하게!', '키보드 말고 화면을 봐!', '잘하고 있어!', '손가락은 기본 자리로!', '할 수 있어!'];
  const HERO_LINES = ['안녕! 나랑 타자 연습하자!', '오늘은 몇 단계까지 갈까?', '틀려도 괜찮아, 천천히 하자!', '키를 누르면 내가 읽어 줄게!'];
  const FINGER_COLOR = { L5: '--c5', R5: '--c5', L4: '--c4', R4: '--c4', L3: '--c3', R3: '--c3', L2: '--c2l', R2: '--c2r', L1: '--c1', R1: '--c1', T: '--c1' };

  /* ---------- 화면 크기 맞추기 ---------- */
  function fitLayout() {
    const w = window.innerWidth, h = window.innerHeight;
    const u = Math.max(26, Math.min(60, (w - 32) / 23.8, (h - 70) / 14.6));
    document.documentElement.style.setProperty('--u', u.toFixed(2) + 'px');
  }
  window.addEventListener('resize', fitLayout);
  fitLayout();

  /* ---------- 키보드 그리기 ---------- */
  const keyEls = {};
  function buildKeyboard() {
    const kb = $('#keyboard');
    for (const row of KB_ROWS) {
      const r = el('div', 'kb-row');
      for (const k of row) {
        const d = el('div', 'key');
        d.dataset.code = k.code;
        if (k.f) d.dataset.f = k.f;
        d.style.setProperty('--w', k.w || 1);
        if (k.bump) d.classList.add('bump');
        if (k.code === 'Space') d.innerHTML = '<span class="k-word">space</span>';
        else if (k.base === undefined) d.innerHTML = `<span class="k-word">${esc(k.label)}</span>`;
        else if (/^[a-z]$/.test(k.base)) d.innerHTML = `<span class="k-bot">${k.base.toUpperCase()}</span>`;
        else d.innerHTML = `<span class="k-top">${esc(k.shift)}</span><span class="k-bot">${esc(k.base)}</span>`;
        if (k.note) d.insertAdjacentHTML('beforeend', `<span class="k-note">${esc(k.note)}</span>`);
        d.addEventListener('mousedown', e => { e.preventDefault(); onScreenKey(k); });
        keyEls[k.code] = d;
        r.append(d);
      }
      kb.append(r);
    }
  }

  /* ---------- 손 그리기 ---------- */
  function buildHands() {
    const fingers = side => [
      `<rect class="fg" data-f="${side}5" x="20" y="50" width="34" height="84" rx="17"/>`,
      `<rect class="fg" data-f="${side}4" x="60" y="20" width="36" height="112" rx="18"/>`,
      `<rect class="fg" data-f="${side}3" x="102" y="8" width="36" height="124" rx="18"/>`,
      `<rect class="fg" data-f="${side}2" x="144" y="22" width="36" height="110" rx="18"/>`,
      `<rect class="fg" data-f="${side}1" x="158" y="66" width="36" height="86" rx="18" transform="rotate(38 176 152)"/>`,
    ].join('');
    const hand = side => `
      <rect class="palm" x="16" y="88" width="172" height="110" rx="30"/>
      ${fingers(side)}
      <rect class="palm-cover" x="17.6" y="89.6" width="168.8" height="110" rx="28.5"/>`;
    $('#hands').innerHTML = `
      <svg viewBox="0 -12 520 162" aria-hidden="true">
        <g>${hand('L')}</g>
        <g transform="translate(520 0) scale(-1 1)">${hand('R')}</g>
        <text class="hand-label" x="102" y="136" text-anchor="middle">왼손</text>
        <text class="hand-label" x="418" y="136" text-anchor="middle">오른손</text>
      </svg>`;
  }

  function setFingers(list, list2 = []) {
    $$('#hands .fg').forEach(f => {
      f.classList.toggle('on', list.includes(f.dataset.f));
      f.classList.toggle('on2', list2.includes(f.dataset.f));
    });
  }

  /* ---------- 처음 화면 ---------- */
  function recommendedLesson() {
    return ALL_LESSONS.find(l => !data.stars[l.id]) || ALL_LESSONS.find(l => data.stars[l.id] < 3) || ALL_LESSONS[0];
  }

  function renderHome() {
    const box = $('#chapters');
    box.innerHTML = '';
    const ex = el('button', 'explore-card card');
    ex.innerHTML = `
      <img src="img/panda-think.png" alt="">
      <div>
        <div class="ex-title">0. 키보드 탐험</div>
        <div class="ex-desc">아무 키나 눌러 보면 판다가 이름을 알려 줘요.<br>Shift, Enter, 특수문자… 다 눌러 봐요!</div>
      </div>
      <div class="ex-keys"><span>a</span><span>#</span><span>}</span><span>@</span><span>?</span><span>~</span><span>&amp;</span><span>%</span></div>`;
    ex.addEventListener('click', startExplore);
    box.append(ex);

    const rec = recommendedLesson();
    CHAPTERS.forEach((ch, ci) => {
      const card = el('div', 'chapter card');
      card.style.setProperty('--chap-color', ch.color);
      card.innerHTML = `
        <div class="chapter-head">
          <div class="chapter-num">${ci + 1}</div>
          <div class="chapter-title">${esc(ch.title)}</div>
          <img src="img/${ch.img}.png" alt="">
        </div>
        <div class="chapter-desc">${esc(ch.desc)}</div>
        <div class="lesson-list"></div>`;
      const list = $('.lesson-list', card);
      for (const l of ch.lessons) {
        const s = data.stars[l.id] || 0;
        const b = el('button', 'lesson-btn');
        b.innerHTML = `<span class="lnum">${l.num}</span><span class="lname">${esc(l.title)}</span>` +
          (l === rec ? '<span class="badge">추천</span>' : '') +
          `<span class="lstars">${[1, 2, 3].map(i => `<span class="${i <= s ? 'got' : ''}">★</span>`).join('')}</span>`;
        b.addEventListener('click', () => startLesson(l));
        list.append(b);
      }
      box.append(card);
    });

    const started = Object.keys(data.stars).length > 0;
    $('#btn-continue').innerHTML = `▶ ${started ? '이어서 하기' : '시작하기'} <small style="font-size:15px;opacity:.85;font-family:var(--font)">${rec.num} ${esc(rec.title)}</small>`;
    $('#btn-continue').onclick = () => startLesson(rec);
    $('#hero-bubble').textContent = HERO_LINES[Math.floor(Math.random() * HERO_LINES.length)];
  }

  /* ---------- 설정 ---------- */
  function renderSettings() {
    $$('.seg').forEach(seg => {
      const key = seg.dataset.setting;
      $$('button', seg).forEach(b => b.classList.toggle('on', b.dataset.value === S()[key]));
    });
    const v = S().voice;
    $('#q-voice').textContent = v === 'pressed' ? '🔊' : v === 'next' ? '👉' : '🔇';
    $('#q-voice').title = '읽어주기: ' + (v === 'pressed' ? '누른 키' : v === 'next' ? '다음 글자' : '끄기');
    $('#q-lang').textContent = S().lang === 'ko' ? '한' : 'En';
    $('#q-sfx').classList.toggle('off', S().sfx !== 'on');
    $('#q-hand').classList.toggle('off', S().hand !== 'on');
    $('#q-hand').title = '손 알려주기: ' + (S().hand === 'on' ? '켜기' : '끄기');
  }

  function setSetting(key, value) {
    S()[key] = value;
    save();
    renderSettings();
    if (key === 'lang') {
      Sound.setLang(value);
      if (mode === 'practice' && run) $('#tc-name').textContent = nameOf(run.text[run.pos]);
    }
    if (key === 'sfx' && value === 'on') Sound.sfx('ok');
  }

  /* 설정을 바꾼 뒤 들려줄 예시 소리. 말풍선 글을 돌려준다 */
  function sampleVoice(key) {
    const ch = mode === 'practice' && run ? run.text[run.pos] : 'a';
    if ((key === 'voice' || key === 'lang') && S().voice !== 'off') return talk([ch]);
    if (key === 'hand' && S().hand === 'on') {
      const fi = fingerForChar(ch);
      if (run && fi) run.lastFinger = fi.finger;
      return talk([fi && fingerVoiceKey(fi.finger)]);
    }
    return '';
  }

  $$('.seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    Sound.unlock();
    setSetting(seg.dataset.setting, b.dataset.value);
    const html = sampleVoice(seg.dataset.setting);
    if (html) heroSay(html);
  }));
  function quickSet(key, value, msg) {
    setSetting(key, value);
    const html = sampleVoice(key);
    say(msg + (html ? '<br>' + html : ''));
  }
  $('#q-voice').addEventListener('click', () => {
    const order = ['pressed', 'next', 'off'];
    const v = order[(order.indexOf(S().voice) + 1) % 3];
    quickSet('voice', v, v === 'pressed' ? '이제 <b>누른 키</b>를 읽어 줄게!' : v === 'next' ? '이제 <b>칠 글자</b>를 미리 읽어 줄게!' : '읽어주기를 껐어.');
  });
  $('#q-lang').addEventListener('click', () => {
    const l = S().lang === 'ko' ? 'en' : 'ko';
    quickSet('lang', l, l === 'ko' ? '한국어로 읽어 줄게!' : 'English voice!');
  });
  $('#q-sfx').addEventListener('click', () => {
    const v = S().sfx === 'on' ? 'off' : 'on';
    quickSet('sfx', v, v === 'on' ? '효과음 켰어!' : '효과음 껐어.');
  });
  $('#q-hand').addEventListener('click', () => {
    const v = S().hand === 'on' ? 'off' : 'on';
    quickSet('hand', v, v === 'on' ? '어느 손으로 칠지 <b>말해 줄게!</b>' : '손 알려주기를 껐어.');
  });

  $('#btn-fullscreen').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  });
  $('#btn-reset').addEventListener('click', () => {
    if (confirm('별점과 기록을 모두 지울까요?')) {
      data.stars = {}; data.best = {}; data.last = null;
      save(); renderHome();
    }
  });
  $('#btn-explore').addEventListener('click', startExplore);
  $('#btn-back').addEventListener('click', goHome);

  /* ---------- 판다 친구 ---------- */
  let buddyIdle = 'img/panda-stand.png';
  let buddyState = 'idle';
  let buddyTimer = null;
  function say(html) {
    const b = $('#buddy-bubble');
    b.innerHTML = html;
    restart(b, 'bump');
  }
  function heroSay(html) {
    const b = $('#hero-bubble');
    b.innerHTML = html;
    restart(b, 'bump');
  }

  /* ---------- 목소리 + 말풍선 ----------
     talk(['a', '#f-L5']) → "에이", "왼손 새끼손가락"을 이어서 읽고,
     판다 말풍선에 넣을 글을 돌려준다. null은 건너뛴다. */
  function speechHTML(keys) {
    return keys.map(k => k.startsWith('#f-')
      ? `<span class="say-hand">✋ ${esc(nameOf(k))}</span>`
      : `<span class="say-word">“${esc(nameOf(k))}”</span>`).join('<br>');
  }
  function talk(keys) {
    keys = keys.filter(k => k && KEY_NAMES[k]);
    if (!keys.length) return '';
    Sound.say(keys);
    return speechHTML(keys);
  }
  /* 다음에 칠 글자의 손가락 말 (손 알려주기가 켜져 있을 때).
     같은 손가락이 이어지거나 스페이스면 말하지 않는다. force면 항상. */
  function handHint(ch, force) {
    if (S().hand !== 'on' || !run) return null;
    const fi = fingerForChar(ch);
    if (!fi || !fi.finger) return null;
    if (!force && (fi.finger === 'T' || fi.finger === run.lastFinger)) return null;
    if (fi.finger !== 'T') run.lastFinger = fi.finger;
    return fingerVoiceKey(fi.finger);
  }
  function setBuddy(state, msg) {
    const img = $('#buddy-img');
    const src = state === 'oops' ? 'img/panda-grumpy.png' : state === 'yay' ? 'img/panda-cheer.png' : buddyIdle;
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    if (state !== 'idle' || buddyState !== 'idle') { img.classList.remove('pop', 'shake'); restart(img, state === 'oops' ? 'shake' : 'pop'); }
    if (msg !== undefined) say(msg);
    buddyState = state;
    clearTimeout(buddyTimer);
    if (state !== 'idle') {
      buddyTimer = setTimeout(() => setBuddy('idle', IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)]), state === 'oops' ? 2400 : 1800);
    }
  }

  /* ---------- 화면 전환 ---------- */
  let mode = 'home';
  let run = null;
  let timerId = null;

  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
    fitLayout();
  }

  function goHome() {
    mode = 'home';
    stopTimer();
    run = null;
    hideModal();
    clearHighlights();
    renderHome();
    showScreen('home');
  }

  function clearHighlights() {
    $$('.key').forEach(k => k.classList.remove('target', 'target-shift', 'explored', 'down', 'flash-ok', 'flash-bad', 'dim'));
    setFingers([]);
  }

  /* ---------- 연습 ---------- */
  function startLesson(lesson) {
    Sound.unlock();
    mode = 'practice';
    stopTimer();
    data.last = lesson.id;
    save();
    run = {
      lesson, text: buildLessonText(lesson), pos: 0,
      correct: 0, wrong: 0, start: 0, end: 0, streak: 0, maxStreak: 0, miss: new Set(), els: [],
      lastFinger: null,
    };
    const play = $('#play');
    play.dataset.mode = 'practice';
    $('#lesson-num').textContent = lesson.num;
    $('#lesson-name').textContent = lesson.title;
    $('#play-tip').innerHTML = CHAPTER_TIPS[lesson.chapter.id] || '';
    buddyIdle = `img/${lesson.chapter.img}.png`;
    clearHighlights();
    // 이번 단계에 안 나오는 키는 흐리게
    const used = new Set([...run.text].map(c => CHAR_TO_KEY[c] && CHAR_TO_KEY[c].code).filter(Boolean));
    for (const [code, k] of Object.entries(keyEls)) {
      if (!used.has(code) && !/^Shift/.test(code)) k.classList.add('dim');
    }
    renderText();
    updateTarget();
    updateStats();
    updateTrack();
    hideModal();
    showScreen('play');
    setBuddy('idle', '첫 글자를 누르면 시작해요!');
    const r = run;
    setTimeout(() => {
      if (run !== r || r.pos !== 0) return;
      const html = talk([S().voice === 'next' ? r.text[0] : null, handHint(r.text[0], true)]);
      if (html) say('첫 글자를 누르면 시작해요!<br>' + html);
    }, 250);
  }

  function renderText() {
    const box = $('#text-box');
    box.innerHTML = '';
    run.els = [];
    let word = null;
    for (const c of run.text) {
      const s = el('span', 'ch todo');
      if (c === ' ') {
        s.classList.add('sp');
        s.textContent = '·';
        box.append(s);
        word = null;
      } else {
        if (!word) { word = el('span', 'w'); box.append(word); }
        s.textContent = c;
        word.append(s);
      }
      run.els.push(s);
    }
    markCurrent();
  }

  function markCurrent() {
    run.els.forEach((s, i) => {
      const c = run.text[i];
      s.classList.toggle('done', i < run.pos);
      s.classList.toggle('todo', i > run.pos);
      s.classList.toggle('cur', i === run.pos);
      s.classList.toggle('miss', run.miss.has(i));
      if (c === ' ') s.textContent = i === run.pos ? '␣' : '·';
    });
  }

  function fingerHTML(f) {
    if (f === 'T') return `<span class="fdot" style="background:var(--c1)"></span>엄지손가락`;
    const fi = FINGER_INFO[f];
    return `<span class="fdot" style="background:var(${FINGER_COLOR[f]})"></span>${fi.hand} ${fi.name}`;
  }

  function howHTML(ch) {
    const fi = fingerForChar(ch);
    if (!fi) return '';
    if (ch === ' ') return `${fingerHTML('T')}<br>으로 <span class="kc">Space</span>`;
    const cap = `<span class="kc">${esc(keyCapLabel(fi.code))}</span>`;
    if (fi.shift) return `${fingerHTML(fi.finger)}<br><span class="kc">Shift</span> + ${cap}`;
    return `${fingerHTML(fi.finger)}<br>${cap} 키`;
  }

  function nameOf(key) {
    const n = KEY_NAMES[key];
    if (!n) return '';
    return S().lang === 'ko' ? n.ko : n.en;
  }

  function updateTarget() {
    const ch = run.text[run.pos];
    $('#tc-label').textContent = '이번 글자';
    const c = $('#tc-char');
    c.classList.toggle('word', ch === ' ');
    c.textContent = ch === ' ' ? 'Space' : ch;
    restart(c, 'pop');
    $('#tc-name').textContent = nameOf(ch);
    $('#tc-how').innerHTML = howHTML(ch);
    highlightTarget(ch);
  }

  function highlightTarget(ch) {
    $$('.key.target, .key.target-shift').forEach(k => k.classList.remove('target', 'target-shift'));
    const fi = fingerForChar(ch);
    if (!fi) { setFingers([]); return; }
    keyEls[fi.code].classList.add('target');
    // Shift는 어느 쪽이든 괜찮으니 양쪽 다 표시
    if (fi.shift) { keyEls.ShiftLeft.classList.add('target-shift'); keyEls.ShiftRight.classList.add('target-shift'); }
    setFingers(fi.finger === 'T' ? ['L1', 'R1'] : [fi.finger]);
  }

  function flashKey(code, ok) {
    const k = keyEls[code];
    if (!k) return;
    k.classList.remove('flash-ok', 'flash-bad');
    void k.offsetWidth;
    k.classList.add(ok ? 'flash-ok' : 'flash-bad');
    clearTimeout(k._ft);
    k._ft = setTimeout(() => k.classList.remove('flash-ok', 'flash-bad'), 230);
  }

  function elapsed() {
    if (!run || !run.start) return 0;
    return ((run.end || performance.now()) - run.start) / 1000;
  }
  const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function accOf(r) { const t = r.correct + r.wrong; return t ? Math.round(r.correct / t * 100) : 100; }
  function cpmOf(r) { const s = elapsed(); return s >= 2 ? Math.round(r.correct / s * 60) : 0; }

  function updateStats() {
    if (!run) return;
    $('#st-acc').textContent = accOf(run) + '%';
    $('#st-cpm').textContent = cpmOf(run);
    $('#st-time').textContent = fmtTime(elapsed());
  }
  function startTimer() { stopTimer(); timerId = setInterval(updateStats, 250); }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  function updateTrack() {
    const p = run ? run.pos / run.text.length : 0;
    $('#track-fill').style.width = (p * 100) + '%';
    $('#walker').style.left = `calc(var(--u) * 0.5 + (100% - var(--u) * 1.3) * ${p})`;
  }

  let capsOn = false;
  function oopsMessage(ch, expect) {
    const kc = s => `<span class="kc">${esc(s === ' ' ? 'Space' : s)}</span>`;
    const a = CHAR_TO_KEY[ch], b = CHAR_TO_KEY[expect];
    if (a && b && a.code === b.code) {
      if (b.shift && !a.shift) return `<b>Shift</b>를 누른 채로<br>${kc(keyCapLabel(b.code))} 눌러 봐!`;
      if (!b.shift && a.shift) return capsOn ? '<b>Caps Lock</b>을 꺼 줘!' : '<b>Shift</b>는 떼고 눌러 봐!';
    }
    return `앗! 그건 ${kc(ch)} “${esc(nameOf(ch))}”<br>${kc(expect)} 를 찾아봐!`;
  }

  function typeChar(ch, code) {
    if (!run || run.pos >= run.text.length) return;
    const expect = run.text[run.pos];
    if (!run.start) { run.start = performance.now(); startTimer(); }
    const ok = ch === expect;
    flashKey(code, ok);
    const voice = S().voice, sfxOn = S().sfx === 'on';
    if (ok) {
      run.correct++;
      run.streak++;
      run.maxStreak = Math.max(run.maxStreak, run.streak);
      if (sfxOn) Sound.sfx('ok');
      run.pos++;
      restart($('#walker'), 'hop');
      if (run.pos >= run.text.length) {
        if (voice === 'pressed') Sound.say(ch);
        markCurrent(); updateTrack(); finish();
        return;
      }
      markCurrent();
      updateTarget();
      const next = run.text[run.pos];
      const html = talk([voice === 'pressed' ? ch : voice === 'next' ? next : null, handHint(next)]);
      if (run.streak % 15 === 0) {
        if (sfxOn) Sound.sfx('combo');
        setBuddy('yay', `우와! <b>${run.streak}개</b> 연속!` + (html ? '<br>' + html : ''));
      } else if (html) {
        setBuddy('idle', (buddyState === 'oops' ? '그렇지! ' : '') + html);
      } else if (buddyState === 'oops') {
        setBuddy('idle', '그렇지! 잘했어!');
      }
    } else {
      run.wrong++;
      run.streak = 0;
      run.miss.add(run.pos);
      if (sfxOn) Sound.sfx('bad');
      // 틀리면 칠 글자의 손가락은 꼭 다시 말해 준다
      const hand = handHint(expect, true);
      talk([voice === 'pressed' ? ch : voice === 'next' ? expect : null, hand]);
      const cur = run.els[run.pos];
      cur.classList.add('miss');
      restart(cur, 'miss-now');
      setBuddy('oops', oopsMessage(ch, expect) + (hand ? '<br>' + speechHTML([hand]) : ''));
    }
    updateStats();
    updateTrack();
  }

  /* ---------- 결과 ---------- */
  let modalOpenedAt = 0;
  function finish() {
    run.end = performance.now();
    stopTimer();
    updateStats();
    const secs = Math.max(1, elapsed());
    const cpm = Math.round(run.correct / secs * 60);
    const acc = accOf(run);
    const stars = acc >= 95 ? 3 : acc >= 85 ? 2 : 1;
    const id = run.lesson.id;
    const prevStars = data.stars[id] || 0;
    const prev = data.best[id];
    const isBest = !!prev && (stars > prevStars || (stars >= prevStars && cpm > prev.cpm));
    if (!prev || isBest) data.best[id] = { cpm, acc };
    data.stars[id] = Math.max(prevStars, stars);
    save();

    $('#res-img').src = stars === 3 ? 'img/panda-cheer.png' : stars === 2 ? 'img/panda-wave.png' : 'img/panda-think.png';
    $('#res-title').textContent = stars === 3 ? '완벽해!' : stars === 2 ? '잘했어!' : '조금만 더 연습해 볼까?';
    $('#res-stars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? 'got' : ''}">★</span>`).join('');
    $('#res-cpm').textContent = cpm;
    $('#res-acc').textContent = acc + '%';
    $('#res-time').textContent = fmtTime(secs);
    $('#res-wrong').textContent = run.wrong;
    $('#res-new').classList.toggle('show', isBest);
    const idx = ALL_LESSONS.indexOf(run.lesson);
    const next = ALL_LESSONS[idx + 1];
    $('#res-next').innerHTML = next ? '다음 단계 ▶ <small>Enter</small>' : '처음으로 ▶ <small>Enter</small>';
    $('#result').classList.add('show');
    modalOpenedAt = performance.now();
    setBuddy('yay', '끝까지 했다!');
    if (S().sfx === 'on') Sound.sfx('finish');
    const rb = $('#res-bubble');
    rb.classList.remove('show');
    if (S().voice !== 'off') {
      const r = run;
      setTimeout(() => {
        if (run !== r || !$('#result').classList.contains('show')) return;
        rb.innerHTML = talk([stars === 3 ? '#perfect' : stars === 2 ? '#good' : '#try']);
        restart(rb, 'show');
      }, 550);
    }
    if (stars === 3) confetti();
  }

  function hideModal() { $('#result').classList.remove('show'); }
  function nextLesson() {
    if (!run) return goHome();
    const next = ALL_LESSONS[ALL_LESSONS.indexOf(run.lesson) + 1];
    if (next) startLesson(next); else goHome();
  }
  $('#res-retry').addEventListener('click', () => run && startLesson(run.lesson));
  $('#res-next').addEventListener('click', nextLesson);
  $('#res-home').addEventListener('click', goHome);

  function confetti() {
    const colors = ['#ff6f91', '#ffbe2e', '#3fa564', '#9fd0ff', '#c9baff', '#2b2a28'];
    for (let i = 0; i < 46; i++) {
      const p = el('div');
      const size = 6 + Math.random() * 8;
      Object.assign(p.style, {
        position: 'fixed', zIndex: 70, top: '-20px', left: (Math.random() * 100) + 'vw',
        width: size + 'px', height: (size * 0.6) + 'px', background: colors[i % colors.length],
        borderRadius: '2px', pointerEvents: 'none',
      });
      document.body.append(p);
      const dx = (Math.random() - 0.5) * 200;
      p.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, 105vh) rotate(${Math.random() * 720}deg)`, opacity: 1 },
      ], { duration: 1800 + Math.random() * 1400, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 300 })
        .onfinish = () => p.remove();
    }
  }

  /* ---------- 키보드 탐험 ---------- */
  const SPECIAL = {
    Enter: ['Enter', 'Enter'], NumpadEnter: ['Enter', 'Enter'], Backspace: ['Backspace', 'Backspace'],
    Tab: ['Tab', 'Tab'], ShiftLeft: ['Shift', 'Shift'], ShiftRight: ['Shift', 'Shift'],
    CapsLock: ['CapsLock', 'Caps Lock'], ControlLeft: ['Control', 'Ctrl'], ControlRight: ['Control', 'Ctrl'],
    AltLeft: ['Alt', 'Alt'], AltRight: ['Alt', 'Alt'], MetaLeft: ['Meta', '⊞ Win'], MetaRight: ['Meta', '⊞ Win'],
    Escape: ['Escape', 'Esc'], ContextMenu: ['ContextMenu', '☰ 메뉴'],
    Lang1: ['HangulMode', '한/영'], Lang2: ['HanjaMode', '한자'],
  };
  const history = [];

  function startExplore() {
    Sound.unlock();
    mode = 'explore';
    stopTimer();
    run = null;
    $('#play').dataset.mode = 'explore';
    $('#lesson-num').textContent = '0';
    $('#lesson-name').textContent = '키보드 탐험';
    $('#play-tip').innerHTML = CHAPTER_TIPS.explore;
    buddyIdle = 'img/panda-think.png';
    clearHighlights();
    history.length = 0;
    $('#history').innerHTML = '';
    $('#tc-label').textContent = '방금 누른 키';
    $('#tc-char').textContent = '?';
    $('#tc-char').classList.remove('word');
    $('#tc-name').textContent = '';
    $('#tc-how').innerHTML = '아무 키나<br>눌러 봐!';
    hideModal();
    showScreen('play');
    setBuddy('idle', '아무 키나 눌러 봐!<br>이름을 알려 줄게.');
  }

  function explore(name, display, code, shifted) {
    if (display === '␣') display = 'Space';
    const isWord = display.length > 1;
    const c = $('#tc-char');
    c.textContent = display;
    c.classList.toggle('word', isWord);
    restart(c, 'pop');
    $('#tc-name').textContent = nameOf(name);
    const k = KEY_BY_CODE[code];
    let how = '';
    if (k && k.f) {
      how = fingerHTML(k.f);
      if (shifted) how += `<br><span class="kc">Shift</span> + <span class="kc">${esc(keyCapLabel(code))}</span>`;
      else if (!isWord && k.base !== ' ') how += `<br><span class="kc">${esc(keyCapLabel(code))}</span> 키`;
    }
    $('#tc-how').innerHTML = how || '&nbsp;';
    $$('.key.explored, .key.target-shift').forEach(x => x.classList.remove('explored', 'target-shift'));
    if (keyEls[code]) keyEls[code].classList.add('explored');
    setFingers(k && k.f ? (k.f === 'T' ? ['L1', 'R1'] : [k.f]) : []);
    if (shifted) { keyEls.ShiftLeft.classList.add('target-shift'); keyEls.ShiftRight.classList.add('target-shift'); }
    const hand = S().hand === 'on' && k && k.f ? fingerVoiceKey(k.f) : null;
    talk([S().voice !== 'off' ? name : null, hand]);
    if (S().sfx === 'on' && S().voice === 'off') Sound.sfx('click');

    history.push(display === '␣' ? 'space' : display);
    if (history.length > 16) history.shift();
    const h = $('#history');
    h.innerHTML = '';
    for (const d of history) { const s = el('span'); s.textContent = d; h.append(s); }

    const shown = display === '␣' ? 'Space' : display;
    const handLine = hand ? '<br>' + speechHTML([hand]) : '';
    if (history.length % 12 === 0) setBuddy('yay', `벌써 <b>${history.length}개</b>나 눌렀네!` + handLine);
    else setBuddy('idle', `<span class="kc">${esc(shown)}</span> 는<br><span class="say-word">“${esc(nameOf(name))}”</span>` + handLine);
  }

  function exploreFromEvent(e, code) {
    if (e.key === 'HangulMode' || code === 'Lang1') return explore('HangulMode', '한/영', 'Lang1');
    if (e.key === 'HanjaMode' || code === 'Lang2') return explore('HanjaMode', '한자', 'Lang2');
    const ch = charFromEvent(e);
    if (ch !== null) {
      const info = CHAR_TO_KEY[ch];
      return explore(ch, ch === ' ' ? '␣' : ch, code, info && info.shift);
    }
    if (code.startsWith('Numpad') && e.key.length === 1 && KEY_NAMES[e.key]) {
      return explore(e.key, e.key, CHAR_TO_KEY[e.key] ? CHAR_TO_KEY[e.key].code : code, false);
    }
    const sp = SPECIAL[code];
    if (sp) explore(sp[0], sp[1], code, false);
  }

  /* 화면 키보드를 마우스로 눌렀을 때 */
  function onScreenKey(k) {
    Sound.unlock();
    if (mode === 'explore') {
      if (k.base !== undefined) explore(k.base, k.base === ' ' ? '␣' : k.base, k.code, false);
      else if (SPECIAL[k.code]) explore(SPECIAL[k.code][0], SPECIAL[k.code][1], k.code, false);
    } else if (mode === 'practice') {
      const name = k.base !== undefined ? k.base : k.name;
      const hand = S().hand === 'on' && k.f ? fingerVoiceKey(k.f) : null;
      const html = talk([S().voice !== 'off' ? name : null, hand]);
      if (html) setBuddy('idle', html);
    }
  }

  /* ---------- 키 입력 ---------- */
  function onKeyDown(e) {
    // Alt 단독 → 브라우저 메뉴로 포커스가 넘어가는 것 막기
    if (e.key === 'Alt' || e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault();
    if (e.getModifierState) {
      capsOn = e.getModifierState('CapsLock');
      $('#caps-warn').classList.toggle('show', capsOn && mode === 'practice');
    }
    if ($('#result').classList.contains('show')) return onModalKey(e);
    if (mode === 'home') return;
    if (/^F\d+$/.test(e.key)) return;               // F5, F11, F12 는 그대로
    const code = (e.key === 'HangulMode') ? 'Lang1' : (e.key === 'HanjaMode') ? 'Lang2' : e.code;
    if (keyEls[code]) keyEls[code].classList.add('down');
    const isModifierKey = /^(Control|Meta|Shift|Alt)/.test(code);
    if ((e.ctrlKey || e.metaKey) && !isModifierKey) return; // 브라우저 단축키 (Ctrl+R 등)
    Sound.unlock();

    if (mode === 'explore') {
      e.preventDefault();
      if (e.repeat) return;
      exploreFromEvent(e, code);
      return;
    }
    // practice
    let ch = charFromEvent(e);
    if (ch === null && code.startsWith('Numpad') && e.key.length === 1) ch = e.key;
    if (ch === null) {
      if (/^(Tab|Backspace|Enter|NumpadEnter|Space|Quote|Slash)$/.test(code)) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (e.repeat) return;
    typeChar(ch, code);
  }

  function onKeyUp(e) {
    if (e.key === 'Alt' || e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault();
    const code = (e.key === 'HangulMode') ? 'Lang1' : (e.key === 'HanjaMode') ? 'Lang2' : e.code;
    if (keyEls[code]) keyEls[code].classList.remove('down');
    if (/^Shift/.test(code)) { keyEls.ShiftLeft.classList.remove('down'); keyEls.ShiftRight.classList.remove('down'); }
  }

  function onModalKey(e) {
    if (/^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (e.repeat || performance.now() - modalOpenedAt < 700) return;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') nextLesson();
    else if (e.code === 'Space') run && startLesson(run.lesson);
    else if (e.code === 'Escape') goHome();
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  // 버튼을 눌러도 포커스가 버튼에 남지 않게 (스페이스가 버튼을 누르지 않도록)
  document.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });

  /* 창 밖을 클릭해서 키 입력이 끊겼을 때 안내 */
  const veil = $('#focus-veil');
  window.addEventListener('blur', () => {
    if (mode !== 'home' && !$('#result').classList.contains('show')) veil.classList.add('show');
    $$('.key.down').forEach(k => k.classList.remove('down'));
  });
  window.addEventListener('focus', () => veil.classList.remove('show'));
  veil.addEventListener('click', () => { veil.classList.remove('show'); window.focus(); });

  /* ---------- 시작 ---------- */
  ['panda-grumpy', 'panda-cheer', 'panda-think', 'panda-wave', 'panda-side', 'panda-stand']
    .forEach(n => { const i = new Image(); i.src = `img/${n}.png`; });
  buildKeyboard();
  buildHands();
  Sound.setLang(S().lang);
  renderSettings();
  renderHome();
})();
