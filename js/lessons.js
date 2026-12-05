/* 단계(레슨) 데이터와 연습 문장 만들기 */
'use strict';

const HOME = 'asdfghjkl;';
const TOP = 'qwertyuiop';
const BOTTOM = 'zxcvbnm,./';
const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

const WORDS_EASY = (
  'cat dog sun pig cup red hat box fox bee egg ant bus car toy map pen sky ice zoo ' +
  'key owl cow bed jam yes run sit fun big hot wet top mix fish frog milk cake star ' +
  'tree book ball bird moon rain snow king duck lion bear jump play blue pink gold ' +
  'wind ship kite rice nose hand foot game home love good look cool hug'
).split(' ');

const WORDS_LONG = (
  'panda apple water happy music robot pizza tiger zebra lemon candy pencil school ' +
  'friend banana monkey rabbit rocket summer winter yellow orange purple dragon ' +
  'guitar cookie bamboo flower garden jungle castle planet window kitten puppy family ' +
  'keyboard computer chicken penguin dolphin rainbow holiday picnic'
).split(' ');

const WORDS_CAPS = (
  'Panda Korea Seoul Busan Jeju Monday Friday Sunday Tom Amy Max Leo Mia Ben Kim Lee ' +
  'Park OK USA PC TV Hello Happy Good Wow Yes Apple Lego Mario Kevin Lucy Sam'
).split(' ');

const SENTENCES_EASY = [
  'I am a panda.', 'I like bamboo.', 'The sun is hot.', 'My cat is cute.',
  'I can type fast.', 'Pandas love to eat.', "Let's play a game.", 'I have two hands.',
  'The sky is blue.', 'Hello, my friend!', 'Good morning!', 'I love my family.',
  'It is a rainy day.', 'Can you see the moon?', 'We are best friends.',
  'This is my keyboard.', 'I like pizza and milk.', 'The panda is sleepy.',
];

const SENTENCES_SYMBOL = [
  '1 + 1 = 2', '10 - 3 = 7', '2 * 4 = 8', 'Wow! I did it!', 'panda@bamboo.zoo',
  '#1 panda', 'I have $5.', '100% happy!', '(^_^)', 'Q&A time', '[panda] {bamboo}',
  'a < b > c', 'C:\\games\\panda', 'Is it 5:30?', '"Hi!" said Mia.', "Don't stop!",
  '~ the end ~', 'x_x', 'Score: 99/100', 'a|b|c', 'let x = 10;', 'Yes? No!',
];

/* 챕터와 단계.
   kind: drill(글자 섞기) / words / sentences
   keys: 나올 수 있는 글자, focus: 이번에 새로 배우는 글자 */
const CHAPTERS = [
  {
    id: 'home', title: '기본 자리', desc: '손가락이 쉬는 집! 여기서 시작해요',
    img: 'panda-shy', color: '#ffd6de',
    lessons: [
      { id: 'home-l', title: '왼손 a s d f', kind: 'drill', keys: 'asdf', focus: 'asdf', glen: [1, 3] },
      { id: 'home-r', title: '오른손 j k l ;', kind: 'drill', keys: 'jkl;', focus: 'jkl;', glen: [1, 3] },
      { id: 'home-gh', title: '가운데 g h', kind: 'drill', keys: HOME, focus: 'gh' },
      { id: 'home-all', title: '기본 자리 전체', kind: 'drill', keys: HOME, focus: HOME },
    ],
  },
  {
    id: 'top', title: '윗줄', desc: '손가락을 위로 쭉! 다시 집으로',
    img: 'panda-stand', color: '#ffe7c2',
    lessons: [
      { id: 'top-l', title: '왼손 q w e r t', kind: 'drill', keys: HOME + 'qwert', focus: 'qwert' },
      { id: 'top-r', title: '오른손 y u i o p', kind: 'drill', keys: HOME + 'yuiop', focus: 'yuiop' },
      { id: 'top-all', title: '윗줄 + 기본 자리', kind: 'drill', keys: HOME + TOP, focus: TOP },
    ],
  },
  {
    id: 'bottom', title: '아랫줄', desc: '손가락을 아래로 살짝 굽혀요',
    img: 'panda-relax', color: '#fff3b8',
    lessons: [
      { id: 'bot-l', title: '왼손 z x c v b', kind: 'drill', keys: HOME + 'zxcvb', focus: 'zxcvb' },
      { id: 'bot-r', title: '오른손 n m , . /', kind: 'drill', keys: HOME + 'nm,./', focus: 'nm,./' },
      { id: 'bot-all', title: '알파벳 세 줄 모두', kind: 'drill', keys: LETTERS + ',.', focus: BOTTOM },
    ],
  },
  {
    id: 'num', title: '숫자', desc: '맨 윗줄 숫자 키를 찾아가요',
    img: 'panda-keys', color: '#d4f1d4',
    lessons: [
      { id: 'num-l', title: '숫자 1 2 3 4 5', kind: 'drill', keys: '12345', focus: '12345' },
      { id: 'num-r', title: '숫자 6 7 8 9 0', kind: 'drill', keys: '67890', focus: '67890' },
      { id: 'num-all', title: '숫자 전체', kind: 'drill', keys: '1234567890', focus: '1234567890', glen: [2, 4] },
    ],
  },
  {
    id: 'caps', title: '대문자', desc: '반대쪽 손으로 Shift를 꾹!',
    img: 'panda-back', color: '#d2e8ff',
    lessons: [
      { id: 'caps-l', title: '왼손 대문자', kind: 'drill', keys: 'ASDFGQWERTZXCVB', focus: 'ASDFGQWERTZXCVB', glen: [1, 2] },
      { id: 'caps-r', title: '오른손 대문자', kind: 'drill', keys: 'HJKLYUIOPNM', focus: 'HJKLYUIOPNM', glen: [1, 2] },
      { id: 'caps-words', title: '대문자 단어', kind: 'words', list: 'caps', count: 7 },
    ],
  },
  {
    id: 'sym', title: '특수문자', desc: '! @ # 같은 기호를 찾아라',
    img: 'panda-box', color: '#e6dcff',
    lessons: [
      { id: 'sym-1', title: '! @ # $ %', kind: 'drill', keys: '!@#$%', focus: '!@#$%', glen: [1, 2] },
      { id: 'sym-2', title: '^ & * ( )', kind: 'drill', keys: '^&*()', focus: '^&*()', glen: [1, 2] },
      { id: 'sym-3', title: '- = _ +', kind: 'drill', keys: '-=_+', focus: '-=_+', glen: [1, 2] },
      { id: 'sym-4', title: '[ ] { } \\ |', kind: 'drill', keys: '[]{}\\|', focus: '[]{}\\|', glen: [1, 2] },
      { id: 'sym-5', title: '; : \' " ` ~', kind: 'drill', keys: ';:\'"`~', focus: ';:\'"`~', glen: [1, 2] },
      { id: 'sym-6', title: ', . / < > ?', kind: 'drill', keys: ',./<>?', focus: ',./<>?', glen: [1, 2] },
      { id: 'sym-all', title: '특수문자 전체', kind: 'drill', keys: '!@#$%^&*()-=_+[]{}\\|;:\'"`~,./<>?', focus: '!@#$%^&*()-=_+[]{}\\|;:\'"`~<>?', glen: [1, 3] },
    ],
  },
  {
    id: 'words', title: '단어', desc: '진짜 영어 단어를 쳐 봐요',
    img: 'panda-chef', color: '#ffe0cc',
    lessons: [
      { id: 'words-easy', title: '짧은 단어', kind: 'words', list: 'easy', count: 8 },
      { id: 'words-long', title: '긴 단어', kind: 'words', list: 'long', count: 6 },
    ],
  },
  {
    id: 'sent', title: '문장', desc: '띄어쓰기와 마침표까지 완성!',
    img: 'panda-side', color: '#cdeee6',
    lessons: [
      { id: 'sent-easy', title: '쉬운 문장', kind: 'sentences', list: 'easy', count: 3 },
      { id: 'sent-sym', title: '기호가 있는 문장', kind: 'sentences', list: 'symbol', count: 4 },
    ],
  },
];

const ALL_LESSONS = [];
for (const ch of CHAPTERS) {
  ch.lessons.forEach((l, i) => {
    l.chapter = ch;
    l.num = `${CHAPTERS.indexOf(ch) + 1}-${i + 1}`;
    ALL_LESSONS.push(l);
  });
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function randInt(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }

/* 연습할 글자열 만들기 */
function buildLessonText(lesson) {
  if (lesson.kind === 'words') {
    const list = lesson.list === 'long' ? WORDS_LONG : lesson.list === 'caps' ? WORDS_CAPS : WORDS_EASY;
    return shuffle(list).slice(0, lesson.count).join(' ');
  }
  if (lesson.kind === 'sentences') {
    const list = lesson.list === 'symbol' ? SENTENCES_SYMBOL : SENTENCES_EASY;
    return shuffle(list).slice(0, lesson.count).join(' ');
  }
  // drill
  const keys = [...lesson.keys];
  const focus = [...(lesson.focus || lesson.keys)];
  const [gmin, gmax] = lesson.glen || [2, 3];
  const groups = [];
  // 1) 새 글자 하나씩 소개: "ff dd"
  const intro = focus.length <= 6 ? focus : shuffle(focus).slice(0, 5);
  for (const c of intro) groups.push(c.repeat(gmax >= 3 ? 2 : 1));
  // 2) 섞어서 연습
  const target = 40; // 대략 글자 수
  let len = groups.join(' ').length;
  let guard = 0;
  while (len < target && guard++ < 200) {
    const n = randInt(gmin, gmax);
    let g = '';
    for (let i = 0; i < n; i++) {
      let c;
      let tries = 0;
      do {
        c = Math.random() < 0.65 ? pick(focus) : pick(keys);
      } while (tries++ < 5 && g.length >= 2 && g[g.length - 1] === c && g[g.length - 2] === c);
      g += c;
    }
    groups.push(g);
    len += g.length + 1;
  }
  return groups.join(' ');
}
