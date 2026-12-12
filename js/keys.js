/* 키보드 배열, 손가락, 키 이름 데이터 (US QWERTY) */
'use strict';

/* 키 이름: [글자, 소리파일 id, 한국어 이름, 영어 이름]
   영어 이름의 {x} 는 글자를 한 자씩 읽으라는 표시 (음성 생성용).
   이 표는 tools/make-voices.ps1 이 한 줄씩 읽어서 음성 파일을 만든다. */
const KEY_NAME_TABLE = [
  ["a", "a", "에이", "{a}"],
  ["b", "b", "비", "{b}"],
  ["c", "c", "씨", "{c}"],
  ["d", "d", "디", "{d}"],
  ["e", "e", "이", "{e}"],
  ["f", "f", "에프", "{f}"],
  ["g", "g", "지", "{g}"],
  ["h", "h", "에이치", "{h}"],
  ["i", "i", "아이", "{i}"],
  ["j", "j", "제이", "{j}"],
  ["k", "k", "케이", "{k}"],
  ["l", "l", "엘", "{l}"],
  ["m", "m", "엠", "{m}"],
  ["n", "n", "엔", "{n}"],
  ["o", "o", "오", "{o}"],
  ["p", "p", "피", "{p}"],
  ["q", "q", "큐", "{q}"],
  ["r", "r", "알", "{r}"],
  ["s", "s", "에스", "{s}"],
  ["t", "t", "티", "{t}"],
  ["u", "u", "유", "{u}"],
  ["v", "v", "브이", "{v}"],
  ["w", "w", "더블유", "{w}"],
  ["x", "x", "엑스", "{x}"],
  ["y", "y", "와이", "{y}"],
  ["z", "z", "제트", "{z}"],
  ["A", "cap-a", "대문자 에이", "capital {A}"],
  ["B", "cap-b", "대문자 비", "capital {B}"],
  ["C", "cap-c", "대문자 씨", "capital {C}"],
  ["D", "cap-d", "대문자 디", "capital {D}"],
  ["E", "cap-e", "대문자 이", "capital {E}"],
  ["F", "cap-f", "대문자 에프", "capital {F}"],
  ["G", "cap-g", "대문자 지", "capital {G}"],
  ["H", "cap-h", "대문자 에이치", "capital {H}"],
  ["I", "cap-i", "대문자 아이", "capital {I}"],
  ["J", "cap-j", "대문자 제이", "capital {J}"],
  ["K", "cap-k", "대문자 케이", "capital {K}"],
  ["L", "cap-l", "대문자 엘", "capital {L}"],
  ["M", "cap-m", "대문자 엠", "capital {M}"],
  ["N", "cap-n", "대문자 엔", "capital {N}"],
  ["O", "cap-o", "대문자 오", "capital {O}"],
  ["P", "cap-p", "대문자 피", "capital {P}"],
  ["Q", "cap-q", "대문자 큐", "capital {Q}"],
  ["R", "cap-r", "대문자 알", "capital {R}"],
  ["S", "cap-s", "대문자 에스", "capital {S}"],
  ["T", "cap-t", "대문자 티", "capital {T}"],
  ["U", "cap-u", "대문자 유", "capital {U}"],
  ["V", "cap-v", "대문자 브이", "capital {V}"],
  ["W", "cap-w", "대문자 더블유", "capital {W}"],
  ["X", "cap-x", "대문자 엑스", "capital {X}"],
  ["Y", "cap-y", "대문자 와이", "capital {Y}"],
  ["Z", "cap-z", "대문자 제트", "capital {Z}"],
  ["1", "d1", "원", "one"],
  ["2", "d2", "투", "two"],
  ["3", "d3", "쓰리", "three"],
  ["4", "d4", "포", "four"],
  ["5", "d5", "파이브", "five"],
  ["6", "d6", "식스", "six"],
  ["7", "d7", "세븐", "seven"],
  ["8", "d8", "에잇", "eight"],
  ["9", "d9", "나인", "nine"],
  ["0", "d0", "제로", "zero"],
  ["`", "backtick", "백틱", "backtick"],
  ["~", "tilde", "물결", "tilde"],
  ["!", "excl", "느낌표", "exclamation mark"],
  ["@", "at", "골뱅이", "at sign"],
  ["#", "hash", "샵", "sharp"],
  ["$", "dollar", "달러", "dollar"],
  ["%", "percent", "퍼센트", "percent"],
  ["^", "caret", "캐럿", "caret"],
  ["&", "amp", "앤드", "and sign"],
  ["*", "star", "별표", "star"],
  ["(", "lparen", "괄호 열기", "open parenthesis"],
  [")", "rparen", "괄호 닫기", "close parenthesis"],
  ["-", "minus", "빼기", "minus"],
  ["_", "underscore", "밑줄", "underscore"],
  ["=", "equal", "이퀄", "equals"],
  ["+", "plus", "더하기", "plus"],
  ["[", "lbracket", "대괄호 열기", "open bracket"],
  ["]", "rbracket", "대괄호 닫기", "close bracket"],
  ["{", "lbrace", "중괄호 열기", "open curly bracket"],
  ["}", "rbrace", "중괄호 닫기", "close curly bracket"],
  ["\\", "backslash", "역슬래시", "backslash"],
  ["|", "pipe", "세로 막대", "pipe"],
  [";", "semicolon", "세미콜론", "semicolon"],
  [":", "colon", "콜론", "colon"],
  ["'", "quote", "작은따옴표", "quote"],
  ["\"", "dquote", "큰따옴표", "double quote"],
  [",", "comma", "콤마", "comma"],
  [".", "period", "점", "dot"],
  ["/", "slash", "슬래시", "slash"],
  ["<", "lt", "왼쪽 꺾쇠", "less than"],
  [">", "gt", "오른쪽 꺾쇠", "greater than"],
  ["?", "question", "물음표", "question mark"],
  [" ", "space", "스페이스", "space"],
  ["Enter", "enter", "엔터", "enter"],
  ["Backspace", "backspace", "백스페이스", "backspace"],
  ["Tab", "tab", "탭", "tab"],
  ["Shift", "shift", "시프트", "shift"],
  ["CapsLock", "capslock", "캡스락", "caps lock"],
  ["Control", "ctrl", "컨트롤", "control"],
  ["Alt", "alt", "알트", "alt"],
  ["Meta", "win", "윈도우 키", "windows key"],
  ["Escape", "esc", "이에스씨", "escape"],
  ["HangulMode", "hangul", "한영 키", "Korean English key"],
  ["HanjaMode", "hanja", "한자 키", "hanja key"],
  ["ContextMenu", "menu", "메뉴 키", "menu key"],
  ["#good", "p-good", "잘했어!", "Good job!"],
  ["#perfect", "p-perfect", "완벽해!", "Perfect!"],
  ["#try", "p-try", "괜찮아, 다시 해 보자!", "It's okay. Let's try again!"],
  ["#combo", "p-combo", "우와, 대단해!", "Wow, amazing!"],
  ["#f-L5", "f-l5", "왼손 새끼손가락", "left pinky"],
  ["#f-L4", "f-l4", "왼손 약손가락", "left ring finger"],
  ["#f-L3", "f-l3", "왼손 가운뎃손가락", "left middle finger"],
  ["#f-L2", "f-l2", "왼손 집게손가락", "left pointer finger"],
  ["#f-R2", "f-r2", "오른손 집게손가락", "right pointer finger"],
  ["#f-R3", "f-r3", "오른손 가운뎃손가락", "right middle finger"],
  ["#f-R4", "f-r4", "오른손 약손가락", "right ring finger"],
  ["#f-R5", "f-r5", "오른손 새끼손가락", "right pinky"],
  ["#f-T", "f-t", "엄지손가락", "thumb"],
];

/* 글자 → {id, ko, en} */
const KEY_NAMES = {};
for (const [ch, id, ko, en] of KEY_NAME_TABLE) {
  KEY_NAMES[ch] = { id, ko, en: en.replace(/[{}]/g, '') };
}

/* 손가락: L/R + 5 새끼, 4 약지, 3 중지, 2 검지, 1 엄지 */
const FINGER_INFO = {
  L5: { hand: '왼손', name: '새끼손가락' },
  L4: { hand: '왼손', name: '약손가락' },
  L3: { hand: '왼손', name: '가운뎃손가락' },
  L2: { hand: '왼손', name: '집게손가락' },
  L1: { hand: '왼손', name: '엄지손가락' },
  R1: { hand: '오른손', name: '엄지손가락' },
  R2: { hand: '오른손', name: '집게손가락' },
  R3: { hand: '오른손', name: '가운뎃손가락' },
  R4: { hand: '오른손', name: '약손가락' },
  R5: { hand: '오른손', name: '새끼손가락' },
};

/* 화면 키보드 (ANSI 배열). w = 키 너비(1 = 보통 키) */
const KB_ROWS = [
  [
    { code: 'Backquote', base: '`', shift: '~', f: 'L5' },
    { code: 'Digit1', base: '1', shift: '!', f: 'L5' },
    { code: 'Digit2', base: '2', shift: '@', f: 'L4' },
    { code: 'Digit3', base: '3', shift: '#', f: 'L3' },
    { code: 'Digit4', base: '4', shift: '$', f: 'L2' },
    { code: 'Digit5', base: '5', shift: '%', f: 'L2' },
    { code: 'Digit6', base: '6', shift: '^', f: 'R2' },
    { code: 'Digit7', base: '7', shift: '&', f: 'R2' },
    { code: 'Digit8', base: '8', shift: '*', f: 'R3' },
    { code: 'Digit9', base: '9', shift: '(', f: 'R4' },
    { code: 'Digit0', base: '0', shift: ')', f: 'R5' },
    { code: 'Minus', base: '-', shift: '_', f: 'R5' },
    { code: 'Equal', base: '=', shift: '+', f: 'R5' },
    { code: 'Backspace', label: 'Backspace', name: 'Backspace', w: 2, f: 'R5' },
  ],
  [
    { code: 'Tab', label: 'Tab', name: 'Tab', w: 1.5, f: 'L5' },
    { code: 'KeyQ', base: 'q', f: 'L5' },
    { code: 'KeyW', base: 'w', f: 'L4' },
    { code: 'KeyE', base: 'e', f: 'L3' },
    { code: 'KeyR', base: 'r', f: 'L2' },
    { code: 'KeyT', base: 't', f: 'L2' },
    { code: 'KeyY', base: 'y', f: 'R2' },
    { code: 'KeyU', base: 'u', f: 'R2' },
    { code: 'KeyI', base: 'i', f: 'R3' },
    { code: 'KeyO', base: 'o', f: 'R4' },
    { code: 'KeyP', base: 'p', f: 'R5' },
    { code: 'BracketLeft', base: '[', shift: '{', f: 'R5' },
    { code: 'BracketRight', base: ']', shift: '}', f: 'R5' },
    { code: 'Backslash', base: '\\', shift: '|', w: 1.5, f: 'R5', note: '₩' },
  ],
  [
    { code: 'CapsLock', label: 'Caps Lock', name: 'CapsLock', w: 1.75, f: 'L5' },
    { code: 'KeyA', base: 'a', f: 'L5', home: true },
    { code: 'KeyS', base: 's', f: 'L4', home: true },
    { code: 'KeyD', base: 'd', f: 'L3', home: true },
    { code: 'KeyF', base: 'f', f: 'L2', home: true, bump: true },
    { code: 'KeyG', base: 'g', f: 'L2' },
    { code: 'KeyH', base: 'h', f: 'R2' },
    { code: 'KeyJ', base: 'j', f: 'R2', home: true, bump: true },
    { code: 'KeyK', base: 'k', f: 'R3', home: true },
    { code: 'KeyL', base: 'l', f: 'R4', home: true },
    { code: 'Semicolon', base: ';', shift: ':', f: 'R5', home: true },
    { code: 'Quote', base: "'", shift: '"', f: 'R5' },
    { code: 'Enter', label: 'Enter', name: 'Enter', w: 2.25, f: 'R5' },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', name: 'Shift', w: 2.25, f: 'L5' },
    { code: 'KeyZ', base: 'z', f: 'L5' },
    { code: 'KeyX', base: 'x', f: 'L4' },
    { code: 'KeyC', base: 'c', f: 'L3' },
    { code: 'KeyV', base: 'v', f: 'L2' },
    { code: 'KeyB', base: 'b', f: 'L2' },
    { code: 'KeyN', base: 'n', f: 'R2' },
    { code: 'KeyM', base: 'm', f: 'R2' },
    { code: 'Comma', base: ',', shift: '<', f: 'R3' },
    { code: 'Period', base: '.', shift: '>', f: 'R4' },
    { code: 'Slash', base: '/', shift: '?', f: 'R5' },
    { code: 'ShiftRight', label: 'Shift', name: 'Shift', w: 2.75, f: 'R5' },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', name: 'Control', w: 1.25, f: 'L5' },
    { code: 'MetaLeft', label: '⊞', name: 'Meta', w: 1.25 },
    { code: 'AltLeft', label: 'Alt', name: 'Alt', w: 1.25 },
    { code: 'Space', base: ' ', label: '', w: 6.25, f: 'T' },
    { code: 'Lang1', label: '한/영', name: 'HangulMode', w: 1.25 },
    { code: 'Lang2', label: '한자', name: 'HanjaMode', w: 1.25 },
    { code: 'ContextMenu', label: '☰', name: 'ContextMenu', w: 1.25 },
    { code: 'ControlRight', label: 'Ctrl', name: 'Control', w: 1.25, f: 'R5' },
  ],
];

/* code → 키 정보,  글자 → {code, shift} */
const KEY_BY_CODE = {};
const CHAR_TO_KEY = {};
for (const row of KB_ROWS) {
  for (const k of row) {
    KEY_BY_CODE[k.code] = k;
    if (k.base === undefined) continue;
    const isLetter = /^[a-z]$/.test(k.base);
    CHAR_TO_KEY[k.base] = { code: k.code, shift: false };
    const sh = isLetter ? k.base.toUpperCase() : k.shift;
    if (sh) CHAR_TO_KEY[sh] = { code: k.code, shift: true };
  }
}

/* 브라우저 키 이벤트 → 실제 영어 자판 글자 (한글 입력 상태여도 code로 판단) */
function charFromEvent(e) {
  const k = KEY_BY_CODE[e.code];
  if (!k || k.base === undefined) return null;
  if (/^[a-z]$/.test(k.base)) {
    const caps = e.getModifierState && e.getModifierState('CapsLock');
    return (e.shiftKey !== !!caps) ? k.base.toUpperCase() : k.base;
  }
  return e.shiftKey && k.shift ? k.shift : k.base;
}

/* 글자를 치는 손가락. shift: Shift가 필요한지 (어느 쪽 Shift든 상관없음) */
function fingerForChar(ch) {
  const info = CHAR_TO_KEY[ch];
  if (!info) return null;
  const key = KEY_BY_CODE[info.code];
  return { code: info.code, finger: key.f, shift: info.shift, key };
}

/* 손가락 → 읽어줄 말 ('#f-L5' 같은 KEY_NAMES 키) */
function fingerVoiceKey(f) {
  if (!f) return null;
  if (f === 'T' || f === 'L1' || f === 'R1') return '#f-T';
  return KEY_NAMES['#f-' + f] ? '#f-' + f : null;
}

/* 키캡에 찍힌 글자 (화면 표시용) */
function keyCapLabel(code) {
  const k = KEY_BY_CODE[code];
  if (!k) return code;
  if (k.label !== undefined && k.base === undefined) return k.label;
  if (k.code === 'Space') return 'Space';
  if (/^[a-z]$/.test(k.base)) return k.base.toUpperCase();
  return k.base;
}

/* 연습지에 표시할 편집 키. 읽어주기는 기존 녹음 이름을 그대로 사용한다. */
const EDIT_KEYS = {
  '\n': { code: 'Enter', glyph: '↵', tip: 'Enter를 눌러 다음 줄 맨 앞으로 내려가세요.' },
  '\t': { code: 'Tab', glyph: '→', tip: '왼쪽 Tab을 한 번 눌러 네 칸 들여쓰세요.' },
  '\b': { code: 'Backspace', glyph: '⌫', tip: 'Backspace를 한 번 눌러 마지막 글자를 지워 보세요.' },
};
for (const [char, key] of Object.entries(EDIT_KEYS)) {
  CHAR_TO_KEY[char] = { code: key.code, shift: false };
  KEY_NAMES[char] = KEY_NAMES[key.code];
}
