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
  const DEFAULTS = { stars: {}, best: {}, last: null, settings: { voice: 'next', lang: 'ko', sfx: 'on', hand: 'on', thumb: 'R1', guide: 'on' } };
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
  // Space 키에는 어느 손으로 눌렀는지 정보가 없어 사용자가 고른 엄지를 안내한다.
  const guidedFinger = f => f === 'T' ? (S().thumb === 'L1' ? 'L1' : 'R1') : f;

  const IDLE_LINES = ['천천히, 정확하게!', '키보드를 봐도 괜찮아요!', '잘하고 있어!', '손가락은 기본 자리로!', '할 수 있어!'];
  const FINGER_COLOR = { L5: '--c5', R5: '--c5', L4: '--c4', R4: '--c4', L3: '--c3', R3: '--c3', L2: '--c2l', R2: '--c2r', L1: '--c1', R1: '--c1', T: '--c1' };

  /* ---------- 화면 크기 맞추기 ---------- */
  function fitLayout() {
    const w = window.innerWidth, h = window.innerHeight;
    const lines = $('#text-box').classList.contains('lines') && $('#play').dataset.mode === 'practice';
    const u = w <= 740 ? (w - 20) / 15.3 : Math.max(29, Math.min(60, (w - 32) / 23.8, (h - 90) / (lines ? 17.4 : 14.6)));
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
        d.addEventListener('click', e => onScreenKey(k, e.shiftKey));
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
    const last = ALL_LESSONS.find(l => l.id === data.last);
    if (last && !data.stars[last.id]) return last;
    const next = ALL_LESSONS[ALL_LESSONS.indexOf(last) + 1];
    if (last && next && !data.stars[next.id]) return next;
    return ALL_LESSONS.find(l => !data.stars[l.id]) || ALL_LESSONS.find(l => data.stars[l.id] < 3) || ALL_LESSONS[0];
  }

  function openChapter(ch) {
    const steps = $('#steps');
    steps.replaceChildren();
    $('#course-name').textContent = ch.title;
    $('#course-desc').textContent = ch.desc;
    const first = ch.lessons.find(l => !data.stars[l.id]) || ch.lessons[0];
    for (const l of ch.lessons) {
      const b = el('button', 'lesson-btn');
      const stars = data.stars[l.id] || 0;
      b.innerHTML = `<span class="lnum">${l.num}</span><span class="lname">${esc(l.title)}</span>
        <span class="lstars" aria-label="별 ${stars}개"><span class="got">${'★'.repeat(stars)}</span>${'☆'.repeat(3-stars)}</span>`;
      if (l === first) b.autofocus = true;
      b.addEventListener('click', () => startLesson(l));
      steps.append(b);
    }
    $('#course').showModal();
  }

  function renderHome() {
    const box = $('#chapters');
    box.replaceChildren();
    const rec = recommendedLesson();
    const best = data.best[CHECKUP.id];
    $('#checkup-best').textContent = best ? `최고 ${best.cpm / 5} WPM` : '30 WPM 초과 도전';
    const done = ALL_LESSONS.filter(l => data.stars[l.id]).length;
    $('#course-progress').textContent = `${done} / ${ALL_LESSONS.length}단계 완료`;
    CHAPTERS.forEach((ch, i) => {
      const count = ch.lessons.length;
      const completed = ch.lessons.filter(l => data.stars[l.id]).length;
      const card = el('button', 'chapter');
      card.style.setProperty('--chap-color', ch.color);
      card.style.setProperty('--chap-ink', ch.ink);
      card.dataset.group = ['home','top','bottom','caps'].includes(ch.id) ? 'keys'
        : ['sym','pairs'].includes(ch.id) ? 'symbols' : 'text';
      card.innerHTML = `
        <span class="chapter-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="chapter-title">${esc(ch.title)}</span>
        <span class="chapter-keys">${ch.sample.split(' ').map(c => '<kbd>' + esc(c) + '</kbd>').join('')}</span>
        <span class="chapter-count"><span class="meter"><span style="width:${100 * completed / count}%"></span></span>${completed} / ${count}</span>
        <img src="img/${ch.img}.png" alt="">`;
      card.addEventListener('click', () => openChapter(ch));
      box.append(card);
    });
    filterChapters($('.filters [aria-pressed="true"]').dataset.group);
    $('#resume').innerHTML = `<span>${rec.num}</span> ${esc(rec.title)}`;
    $('#intro').textContent = rec.id === 'home-fj' ? '키보드에서 작은 돌기가 있는 F와 J를 찾아보세요.' : rec.tip || rec.chapter.desc;
    $('#btn-continue span').textContent = done || data.last ? '이어서 하기' : '시작하기';
    $('#btn-continue').onclick = () => startLesson(rec);
  }

  function filterChapters(group) {
    $$('.filters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.group === group));
    $$('.chapter').forEach(b => { b.hidden = group !== 'all' && b.dataset.group !== group; });
  }
  $$('.filters button').forEach(b => b.addEventListener('click', () => filterChapters(b.dataset.group)));
  $('#btn-settings').addEventListener('click', () => $('#options').showModal());
  $$('dialog').forEach(dialog => dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  }));
  $$('[data-trick]').forEach(b => b.addEventListener('click', () => {
    Panda.play($('.hero-actor'), b.dataset.trick);
    if (S().sfx === 'on') Sound.sfx('combo');
  }));

  /* ---------- 설정 ---------- */
  function renderSettings() {
    $$('.seg').forEach(seg => {
      const key = seg.dataset.setting;
      $$('button', seg).forEach(b => {
        const selected = b.dataset.value === S()[key];
        b.classList.toggle('on', selected);
        b.setAttribute('aria-pressed', String(selected));
      });
    });
    const guide = S().guide === 'on';
    $('#play').classList.toggle('no-guide', !guide);
    $('#toggle-guide').setAttribute('aria-pressed', guide);
    $('#toggle-guide span').textContent = guide ? '자판과 손 그림 숨기기' : '자판과 손 그림 보기';
    const v = S().voice;
    $('#q-voice').textContent = v === 'pressed' ? '🔊' : v === 'next' ? '👉' : '🔇';
    $('#q-voice').title = '읽어주기: ' + (v === 'pressed' ? '누른 키' : v === 'next' ? '다음 글자' : '끄기');
    $('#q-lang').textContent = S().lang === 'ko' ? '한' : 'En';
    $('#q-sfx').classList.toggle('off', S().sfx !== 'on');
    $('#q-hand').classList.toggle('off', S().hand !== 'on');
    $('#q-hand').title = '손 알려주기: ' + (S().hand === 'on' ? '켜기' : '끄기');
  }

  function setSetting(key, value) {
    if (['voice', 'hand', 'lang', 'thumb'].includes(key)) Sound.stop();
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
    if (key === 'thumb' && S().hand === 'on') return talk([fingerVoiceKey(guidedFinger('T'))]);
    if (key === 'hand' && S().hand === 'on') {
      const fi = fingerForChar(ch);
      if (run && fi) run.lastFinger = fi.finger;
      return talk([fi && fingerVoiceKey(guidedFinger(fi.finger))]);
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

  $('#toggle-guide').addEventListener('click', () => setSetting('guide', S().guide === 'on' ? 'off' : 'on'));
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
  $('#btn-checkup').addEventListener('click', () => startLesson(CHECKUP));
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
     talk(['#f-L2', 'f']) → "좌 집게", "에프"를 이어서 읽고,
     판다 말풍선에 넣을 글을 돌려준다. null은 건너뛴다. */
  function speechHTML(keys) {
    return keys.map(k => k.startsWith('#f-')
      ? `<span class="say-hand">✋ ${esc(nameOf(k))}</span>`
      : `<span class="say-word">“${esc(nameOf(k))}”</span>`).join('<br>');
  }
  function talk(keys, deferName = false) {
    keys = keys.filter(k => k && KEY_NAMES[k]);
    if (!keys.length) return '';
    Sound.say(keys, deferName);
    return speechHTML(keys);
  }
  function speakTarget(target, pressed, hand) {
    const voice = S().voice;
    if (voice === 'pressed') return talk([pressed, hand]);
    const next = voice === 'next' ? target : null;
    return talk([hand, next], S().hand === 'on');
  }

  // 손가락이 바뀔 때, 첫 글자와 오타 때 안내한다.
  function handHint(ch, force) {
    if (S().hand !== 'on' || !run) return null;
    const fi = fingerForChar(ch);
    if (!fi || !fi.finger) return null;
    if (!force && fi.finger === run.lastFinger) return null;
    run.lastFinger = fi.finger;
    return fingerVoiceKey(guidedFinger(fi.finger));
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

  function showScreen(id) {
    document.activeElement.blur();
    Panda.stopAll();
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
    fitLayout();
  }

  function goHome(clearLink = true) {
    if (clearLink) clearCourseLink();
    mode = 'home';
    Sound.stop();
    run = null;
    hideModal();
    clearHighlights();
    renderHome();
    showScreen('home');
  }

  function clearHighlights() {
    screenShift = false;
    $('#caps-warn').classList.remove('show');
    $$('.key').forEach(k => k.classList.remove('latched', 'target', 'target-shift', 'explored', 'down', 'flash-ok', 'flash-bad', 'dim'));
    setFingers([]);
  }

  /* ---------- 연습 ---------- */
  function startLesson(lesson) {
    Sound.unlock();
    Sound.stop();
    $('#course').close();
    clearCourseLink();
    mode = 'practice';
    if (lesson !== CHECKUP) data.last = lesson.id;
    save();
    run = {
      lesson, text: buildLessonText(lesson), pos: 0,
      correct: 0, wrong: 0, start: 0, end: 0, streak: 0, maxStreak: 0, miss: new Set(), els: [],
      lastFinger: null,
    };
    const play = $('#play');
    play.dataset.mode = 'practice';
    play.classList.toggle('checkup', lesson === CHECKUP);
    $('#lesson-num').textContent = lesson.num;
    $('#lesson-name').textContent = lesson.title;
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
    if (lesson === CHECKUP) return;
    setBuddy('idle', '천천히 한 글자씩!');
    const r = run;
    setTimeout(() => {
      if (run !== r || r.start) return;
      const html = speakTarget(r.text[0], null, handHint(r.text[0], true));
      if (html) say(html);
    }, 80);
  }

  function renderText() {
    const box = $('#text-box');
    box.replaceChildren();
    run.els = [];
    box.classList.toggle('lines', run.lesson.chapter.id === 'lines');
    if (run.lesson.id === 'home-erase') {
      // 이 단계에서는 손으로 지워지는 글자와 커서만 보여 준다.
      box.append(el('span', 'typed'), el('span', 'caret'));
      markCurrent();
      return;
    }
    let word = null;
    for (const c of run.text) {
      const s = el('span', 'ch todo');
      if (c === ' ' || EDIT_KEYS[c]) {
        s.classList.add(c === ' ' ? 'sp' : c === '\t' ? 'indent' : 'newline');
        s.textContent = EDIT_KEYS[c]?.glyph || '·';
        box.append(s);
        if (c === '\n') box.append(el('br'));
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
    if (run.lesson.id === 'home-erase') {
      let typed = '';
      for (const ch of run.text.slice(0, run.pos)) typed = ch === '\b' ? typed.slice(0, -1) : typed + ch;
      $('.typed').textContent = typed;
      return;
    }
    run.els.forEach((s, i) => {
      const c = run.text[i];
      s.classList.toggle('done', i < run.pos);
      s.classList.toggle('todo', i > run.pos);
      s.classList.toggle('cur', i === run.pos);
      s.classList.toggle('miss', run.miss.has(i));
      if (c === ' ') s.textContent = i === run.pos ? '␣' : '·';
    });
  }

  function instruction(ch) {
    if (EDIT_KEYS[ch]) return EDIT_KEYS[ch].tip;
    if (ch === ' ') return `<b>${FINGER_INFO[guidedFinger('T')].hand} 엄지</b>로 맨 아래 긴 Space 키를 한 번 누르세요.`;
    const fi = fingerForChar(ch);
    const label = esc(keyCapLabel(fi.code));
    if (fi.shift) {
      const base = fi.key.base;
      const key = /^[a-z0-9]$/.test(base) ? label : esc(KEY_NAMES[base].ko) + ' ' + label;
      return `<b>Shift</b>를 하나만 누른 채 <b>${key}</b> 키를 누르고 두 키를 떼세요.`;
    }
    if (run.lesson.chapter.id === 'lines') {
      const spot = run.text[run.pos - 1] === '\t' ? '들여쓴 자리에서' : '색칠된 글자를 보고';
      return `${spot} <b>${label}</b> 키를 누르세요.`;
    }
    if (run.lesson.id === 'home-fj') return `<b>${ch === 'f' ? '왼손' : '오른손'} 검지</b>로 돌기가 있는 <b>${label}</b> 키를 한 번 누르세요.`;
    if (run.lesson.id === 'home-erase') return `깜빡이는 선이 글자가 들어갈 자리예요. <b>${label}</b> 키를 누르세요.`;
    if (CHAR_TO_KEY[run.text[run.pos - 1]]?.shift) return `Shift에서 손을 떼고 <b>${label}</b> 키만 누르세요.`;
    if (ch === '\\') return '역슬래시 키에는 원화 기호(₩)가 적혀 있기도 해요.';
    return esc(run.lesson.tip || run.lesson.chapter.desc);
  }

  function fingerHTML(f) {
    f = guidedFinger(f);
    const fi = FINGER_INFO[f];
    return `<span class="fdot" style="background:var(${FINGER_COLOR[f]})"></span>${fi.hand} ${fi.name}`;
  }

  function keyDisplay(ch) {
    return EDIT_KEYS[ch]?.code || (ch === ' ' ? 'Space' : ch);
  }

  function howHTML(ch) {
    const fi = fingerForChar(ch);
    if (!fi) return '';
    if (EDIT_KEYS[ch]) return fingerHTML(fi.finger);
    if (ch === ' ') return `${fingerHTML('T')}<br> <span class="kc">Space</span>`;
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
    if (run.lesson === CHECKUP) {
      $('#play-tip').textContent = '영문 · 숫자 · 특수문자 32개를 섞어 30 WPM을 넘겨 보세요.';
      return;
    }
    const ch = run.text[run.pos];
    $('#tc-label').textContent = EDIT_KEYS[ch] || ch === ' ' ? '이번 키' : '이번 글자';
    const c = $('#tc-char');
    $('#play-tip').innerHTML = instruction(ch);
    c.classList.toggle('word', ch === ' ' || !!EDIT_KEYS[ch]);
    c.textContent = keyDisplay(ch);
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
    const otherPinky = fi.finger.startsWith('R') ? 'L5' : 'R5';
    setFingers([guidedFinger(fi.finger)], fi.shift ? [otherPinky] : []);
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
  function updateStats() {
    $('#st-acc').textContent = accOf(run) + '%';
    $('#st-count').textContent = run.pos + '/' + run.text.length;
  }

  function updateTrack() {
    const p = run ? run.pos / run.text.length : 0;
    $('#track-fill').style.width = (p * 100) + '%';
    $('#walker').style.left = `calc(var(--u) * 0.5 + (100% - var(--u) * 1.3) * ${p})`;
  }

  let capsOn = false;
  function oopsMessage(ch, expect) {
    const kc = s => `<span class="kc">${esc(keyDisplay(s))}</span>`;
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
    const ok = ch === expect;
    if (!run.start) {
      run.start = performance.now();
      run.firstCorrect = ok;
    }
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
        Sound.clearPending();
        if (voice === 'pressed' && run.lesson !== CHECKUP) Sound.say(ch);
        markCurrent(); updateTrack(); finish();
        return;
      }
      markCurrent();
      updateTarget();
      const next = run.text[run.pos];
      if (run.lesson === CHECKUP) {
        updateStats();
        updateTrack();
        return;
      }
      const html = speakTarget(next, ch, handHint(next));
      if (run.streak === 4 || run.streak % 10 === 0) {
        Panda.play($('#buddy .actor'), run.streak === 4 ? 'stand' : 'flip');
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
      const hand = run.lesson === CHECKUP ? null : handHint(expect, true);
      if (run.lesson !== CHECKUP) speakTarget(expect, ch, hand);
      const cur = run.els[run.pos] || $('.caret');
      cur.classList.add('miss');
      restart(cur, 'miss-now');
      setTimeout(() => cur.classList.remove('miss-now'), 420);
      if (run.lesson !== CHECKUP) setBuddy('oops', oopsMessage(ch, expect) + (hand ? '<br>' + speechHTML([hand]) : ''));
    }
    updateStats();
    updateTrack();
  }

  /* ---------- 결과 ---------- */
  let modalOpenedAt = 0;
  function finish() {
    run.end = performance.now();
    updateStats();
    const secs = Math.max(1, elapsed());
    // 첫 입력으로 시계를 시작하므로 그 순간의 정타는 시간 구간에 포함하지 않는다.
    const cpm = Math.round((run.correct - Number(run.firstCorrect)) * 60 / secs);
    const acc = accOf(run);
    const stars = acc >= 95 ? 3 : acc >= 85 ? 2 : 1;
    const id = run.lesson.id;
    const prevStars = data.stars[id] || 0;
    const prev = data.best[id];
    const checkup = run.lesson === CHECKUP;
    const isBest = !!prev && (checkup ? cpm > prev.cpm :
      stars > prevStars || (stars === prevStars && cpm > prev.cpm));
    if (!prev || isBest) data.best[id] = { cpm, acc };
    if (!checkup) data.stars[id] = Math.max(prevStars, stars);
    save();

    $('#res-img').src = stars === 3 ? 'img/panda-cheer.png' : stars === 2 ? 'img/panda-wave.png' : 'img/panda-think.png';
    $('#res-title').textContent = acc === 100 ? '완벽해요!' : '끝까지 해냈어요!';
    $('#res-stars').innerHTML = [1, 2, 3].map(i => `<span class="${i <= stars ? 'got' : ''}">★</span>`).join('');
    $('#res-cpm').textContent = cpm;
    $('#res-wpm').textContent = cpm / 5;
    $('.speed-guide').textContent = checkup
      ? '종합 점검 목표 · 30 WPM 초과 (분당 150타 초과)'
      : '분당 타수 ÷ 5 = WPM · 분당 100타는 20 WPM이에요.';
    $('#res-acc').textContent = acc + '%';
    $('#res-time').textContent = fmtTime(secs);
    $('#res-wrong').textContent = run.wrong;
    $('#res-new').classList.toggle('show', isBest);
    const next = followingLesson();
    $('#res-next').innerHTML = next ? '다음 단계 ▶ <small>Enter</small>' : '처음으로 ▶ <small>Enter</small>';
    $('#result').classList.add('show');
    $('#play').inert = true;
    $('#res-next').focus({ preventScroll: true });
    modalOpenedAt = performance.now();
    setBuddy('yay', '끝까지 했다!');
    if (S().sfx === 'on') Sound.sfx('finish');
    const preview = $('#res-lines');
    preview.hidden = run.lesson.chapter.id !== 'lines';
    preview.textContent = preview.hidden ? '' : run.text;
    $('#res-bubble').textContent = next ? '다음 연습 · ' + next.title : '마지막 단계까지 마쳤어요!';
    if (checkup) {
      const passed = cpm > 150;
      $('#res-title').textContent = passed ? '30 WPM을 넘겼어요!' : '100자를 완성했어요!';
      $('#res-bubble').textContent = passed ? '이제 타자 연습을 마치고 실제 글을 써 봐요.' :
        cpm >= 100 ? '20 WPM 달성! 다음 목표는 30 WPM 초과예요.' : '한 번에 한 글자씩, 20 WPM을 향해 가요.';
    }
    if (S().voice !== 'off' && !checkup) {
      const r = run;
      setTimeout(() => {
        if (run !== r || !$('#result').classList.contains('show')) return;
        talk([acc === 100 ? '#perfect' : '#good']);
      }, 550);
    }
    Panda.stopAll();
    Panda.play($('.result-panda'), 'flip');
    if (stars === 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti();
  }

  function hideModal() {
    $('#play').inert = false;
    $('#result').classList.remove('show');
    $$('.confetti').forEach(piece => piece.remove());
  }
  function followingLesson() {
    if (!run || run.lesson === CHECKUP) return null;
    return ALL_LESSONS[ALL_LESSONS.indexOf(run.lesson) + 1];
  }
  function nextLesson() {
    const next = followingLesson();
    if (next) startLesson(next); else goHome();
  }
  $('#res-retry').addEventListener('click', () => run && startLesson(run.lesson));
  $('#res-next').addEventListener('click', nextLesson);
  $('#res-home').addEventListener('click', goHome);

  function confetti() {
    const colors = ['#ff6f91', '#ffbe2e', '#3fa564', '#9fd0ff', '#c9baff', '#2b2a28'];
    for (let i = 0; i < 46; i++) {
      const p = el('div', 'confetti');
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
  let screenShift = false;

  function startExplore() {
    Sound.unlock();
    Sound.stop();
    $('#course').close();
    mode = 'explore';
    run = null;
    $('#play').classList.remove('checkup');
    $('#play').dataset.mode = 'explore';
    $('#lesson-num').textContent = '0';
    $('#lesson-name').textContent = '키보드 탐험';
    $('#play-tip').textContent = '화면에서는 Shift를 먼저 한 번 누르고 다른 키를 누르면 위쪽 기호가 나와요.';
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
    setFingers(k && k.f ? [guidedFinger(k.f)] : []);
    if (shifted) { keyEls.ShiftLeft.classList.add('target-shift'); keyEls.ShiftRight.classList.add('target-shift'); }
    const hand = S().hand === 'on' && k && k.f ? fingerVoiceKey(guidedFinger(k.f)) : null;
    talk([hand, S().voice !== 'off' ? name : null], !!hand);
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
  function onScreenKey(k, held) {
    if (mode !== 'explore') return;
    Sound.unlock();
    const shift = held || screenShift;
    screenShift = k.name === 'Shift' && !screenShift;
    if (k.base !== undefined) {
      const ch = charFromEvent({ code: k.code, shiftKey: shift });
      explore(ch, keyDisplay(ch), k.code, CHAR_TO_KEY[ch].shift);
    } else if (SPECIAL[k.code]) {
      explore(SPECIAL[k.code][0], SPECIAL[k.code][1], k.code, false);
    }
    $$('.key.latched').forEach(x => x.classList.remove('latched'));
    if (screenShift) keyEls[k.code].classList.add('latched');
  }

  /* ---------- 키 입력 ---------- */
  function onKeyDown(e) {
    // Alt 단독 → 브라우저 메뉴로 포커스가 넘어가는 것 막기
    if (mode !== 'home' && e.key === 'Alt') e.preventDefault();
    if (e.getModifierState) {
      capsOn = e.getModifierState('CapsLock');
      $('#caps-warn').classList.toggle('show', capsOn && mode === 'practice');
    }
    if ($('#result').classList.contains('show')) return onModalKey(e);
    if (mode === 'home') {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || $('#options').open) return;
      const digit = /^\d$/.test(e.key) ? Number(e.key) : null;
      if ($('#course').open) {
        const list = $$('#steps button');
        if (digit !== null) {
          e.preventDefault();
          list[digit - 1]?.click();
        } else if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          const i = list.indexOf(document.activeElement);
          list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus();
        }
      } else if (e.key === 'F8') {
        e.preventDefault();
        startLesson(CHECKUP);
      } else if (digit !== null) {
        e.preventDefault();
        if (digit === 0) startExplore();
        else openChapter(CHAPTERS[digit - 1]);
      } else if (e.key === 'Enter' && !e.target.closest('button')) {
        e.preventDefault();
        $('#btn-continue').click();
      }
      return;
    }
    if (mode === 'practice' && run.lesson !== CHECKUP && e.key === 'F2' && !e.repeat) {
      e.preventDefault();
      $('#toggle-guide').click();
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); goHome(); return; }
    if (/^F\d+$/.test(e.key)) return;               // F5, F11, F12 는 그대로
    const code = (e.key === 'HangulMode') ? 'Lang1' : (e.key === 'HanjaMode') ? 'Lang2' : e.code;
    if (keyEls[code]) keyEls[code].classList.add('down');
    const isModifierKey = /^(Control|Meta|Shift|Alt)/.test(code);
    if ((e.ctrlKey || e.metaKey || e.altKey) && !isModifierKey) return; // 브라우저 단축키 (Ctrl+R 등)
    Sound.unlock();

    if (mode === 'explore') {
      e.preventDefault();
      if (e.repeat) return;
      screenShift = false;
      $$('.key.latched').forEach(x => x.classList.remove('latched'));
      exploreFromEvent(e, code);
      return;
    }
    // practice
    let ch = charFromEvent(e);
    const edit = { Enter: '\n', NumpadEnter: '\n', Backspace: '\b', Tab: '\t' }[code];
    if (edit && (EDIT_KEYS[run.text[run.pos]] || run.lesson.chapter.id === 'lines')) ch = edit;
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
    if (mode !== 'home' && e.key === 'Alt') e.preventDefault();
    const code = (e.key === 'HangulMode') ? 'Lang1' : (e.key === 'HanjaMode') ? 'Lang2' : e.code;
    if (keyEls[code]) keyEls[code].classList.remove('down');
    if (/^Shift/.test(code)) { keyEls.ShiftLeft.classList.remove('down'); keyEls.ShiftRight.classList.remove('down'); }
  }

  function onModalKey(e) {
    if (/^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey) return;
    if (e.code === 'Tab') return;
    e.preventDefault();
    if (e.repeat || (e.code !== 'Escape' && performance.now() - modalOpenedAt < 400)) return;
    if (e.key === 'Enter') {
      if (e.target.closest('#result button')) e.target.click();
      else nextLesson();
    }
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

  // 수업 자료의 링크로 열면 코스 목록부터 표시한다.
  function clearCourseLink() {
    if (/^#(course-[0-9]|checkup)$/.test(location.hash)) {
      window.history.replaceState(null, '', location.pathname + location.search);
    }
  }
  $('#course').addEventListener('close', () => {
    if (!$('#course').open && mode === 'home') clearCourseLink();
  });
  function followLink() {
    const route = location.hash.match(/^#course-([0-9])$/);
    if (!route && location.hash !== '#checkup') return;
    $('dialog[open]')?.close();
    if (mode !== 'home') goHome(false);
    if (!route) return startLesson(CHECKUP);
    const number = Number(route[1]);
    if (number === 0) startExplore();
    else openChapter(CHAPTERS[number - 1]);
  }
  window.addEventListener('hashchange', followLink);
  followLink();
})();
