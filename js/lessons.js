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
  'Score: 99/100', 'Is it 5:30?', '"Hi!" said Mia.', "Don't stop!", 'Yes? No!',
];

/* 순서가 중요한 연습은 같은 예시로 시작한다. \n은 Enter, \t는 Tab, \b는 Backspace. */
function sequence(id, title, text, tip) {
  return { id, title, text, tip, kind: 'sequence' };
}

const CHAPTERS = [
  {
    id: 'home', title: '기본 자리', desc: '키보드 가운데 줄에서 손가락 자리를 익혀요.',
    sample: 'F J', img: 'panda-keys', color: '#e1f4e7', ink: '#237851',
    lessons: [
      sequence('home-fj', '처음 만나는 F와 J', 'ffjjfjfj', 'F와 J 키에는 작은 돌기가 있어요. 양손 검지를 하나씩 올려 보세요.'),
      sequence('home-space', '한 칸 띄우기', 'f j fj jf', '글자 사이의 빈칸은 아래쪽의 가장 긴 키인 Space로 만들어요.'),
      sequence('home-erase', '한 글자 지우기', 'fj\bffj\bj', 'Backspace를 누르면 깜빡이는 선 바로 왼쪽의 글자가 지워져요.'),
      { id: 'home-l', title: '왼손 a s d f', kind: 'drill', keys: 'asdf', glen: [1, 2] },
      { id: 'home-r', title: '오른손 j k l ;', kind: 'drill', keys: 'jkl;', glen: [1, 2] },
      { id: 'home-gh', title: '가운데 g h', kind: 'drill', keys: HOME, focus: 'gh' },
      { id: 'home-all', title: '기본 자리 전체', kind: 'drill', keys: HOME },
    ],
  },
  {
    id: 'top', title: '윗줄', desc: '손가락을 위로 뻗었다가 다시 기본 자리로 돌아와요.',
    sample: 'Q W E R', img: 'panda-stand', color: '#ffefd9', ink: '#94511d',
    lessons: [
      { id: 'top-l', title: '왼손 q w e r t', kind: 'drill', keys: HOME + 'qwert', focus: 'qwert' },
      { id: 'top-r', title: '오른손 y u i o p', kind: 'drill', keys: HOME + 'yuiop', focus: 'yuiop' },
      { id: 'top-all', title: '윗줄과 기본 자리', kind: 'drill', keys: HOME + TOP, focus: TOP },
    ],
  },
  {
    id: 'bottom', title: '아랫줄', desc: '손가락을 아래로 살짝 굽혀요.',
    sample: 'Z X C V', img: 'panda-relax', color: '#e3effe', ink: '#355e9c',
    lessons: [
      { id: 'bot-l', title: '왼손 z x c v b', kind: 'drill', keys: HOME + 'zxcvb', focus: 'zxcvb' },
      { id: 'bot-r', title: '오른손 n m , . /', kind: 'drill', keys: HOME + 'nm,./', focus: 'nm,./' },
      { id: 'bot-all', title: '알파벳 세 줄 모두', kind: 'drill', keys: LETTERS + ',./', focus: BOTTOM },
    ],
  },
  {
    id: 'caps', title: '대문자', desc: 'Shift를 누른 채 글자를 누르고 두 키를 모두 떼요.',
    sample: 'Shift A', img: 'panda-back', color: '#fce5e8', ink: '#aa4259',
    lessons: [
      sequence('caps-start', '작은 글자와 큰 글자', 'fF jJ Ff Jj', '소문자를 입력할 때는 Shift에서 손을 떼세요.'),
      { id: 'caps-l', title: '왼손 대문자', kind: 'drill', keys: 'ASDFGQWERTZXCVB', glen: [1, 2] },
      { id: 'caps-r', title: '오른손 대문자', kind: 'drill', keys: 'HJKLYUIOPNM', glen: [1, 2] },
      { id: 'caps-words', title: '대문자가 있는 단어', kind: 'words', list: 'caps', count: 4 },
    ],
  },
  {
    id: 'sym', title: '숫자와 특수문자', desc: '같은 키에 적힌 아래쪽 숫자와 위쪽 기호를 번갈아 쳐요.',
    sample: '1 ! @ #', img: 'panda-box', color: '#eee8fc', ink: '#7151a6',
    lessons: [
      sequence('sym-numbers', '숫자 1 2 3 4 5 6 7 8 9 0', '12345 67890'),
      sequence('sym-1', '1 2 3 4 5  와  ! @ # $ %', '1! 2@ 3# 4$ 5% !@#$%'),
      sequence('sym-2', '6 7 8 9 0  과  ^ & * ( )', '6^ 7& 8* 9( 0) ^&*()'),
      sequence('sym-3', '빼기와 더하기  - _ = +', '-_ =+ 1-2 3+4 5=5 _'),
      sequence('sym-4', '괄호와 역슬래시  [ ] { } \\ |', '[] {} \\| [] {} |\\', '역슬래시 키에 원화 기호(₩)가 적힌 키보드도 있어요.'),
      sequence('sym-5', '콜론과 따옴표  ; : \' " ` ~', ';: \'" `~ ;; :: \'\' "" `` ~~'),
      sequence('sym-6', '쉼표와 꺾쇠  , . / < > ?', ',< .> /? ,. <> /?'),
      sequence('sym-all', '숫자와 기호 전체', '12345 67890 !@#$% ^&*() -_=+ [] {} \\| ;: \'" `~ ,./ <>?'),
    ],
  },
  {
    id: 'pairs', title: '괄호와 꺾쇠', desc: '여는 기호를 왼쪽에, 닫는 기호를 오른쪽에 쳐요.',
    sample: '( ) < >', img: 'panda-think', color: '#fff4ce', ink: '#865b0a',
    lessons: [
      sequence('round', '소괄호  ( )', '() () (1) (2)', 'Shift를 누른 채 9를 누르면 열고 0을 누르면 닫아요.'),
      sequence('square', '대괄호  [ ]', '[] [] [1] [2]', 'P 오른쪽의 두 키를 차례로 눌러요.'),
      sequence('curly', '중괄호  { }', '{} {} {1} {2}', '대괄호와 같은 자리예요. 이번엔 Shift도 함께 눌러요.'),
      sequence('angle', '꺾쇠  < >', '<> <> <1> <2>', 'Shift를 누른 채 쉼표 키로 열고 마침표 키로 닫아요.'),
      sequence('quotes', '따옴표와 백틱  \' " `', '\'\' "" `` \'a\' "b" `c`', '백틱은 숫자 1 왼쪽, 작은따옴표는 Enter 왼쪽에 있어요.'),
      sequence('pairs-all', '네 가지 괄호 섞어 치기', '() [] {} <> (a) [b] {c} <d>'),
      sequence('pairs-symbols', '두 기호 이어 치기', '== != <= >= && || ++ -- += -= => -> :: // **'),
    ],
  },
  {
    id: 'words', title: '단어', desc: '짧은 단어를 한 글자씩 따라 쳐요.',
    sample: 'c a t', img: 'panda-chef', color: '#ffe9d9', ink: '#9f4c27',
    lessons: [
      { id: 'words-easy', title: '짧은 단어', kind: 'words', list: 'easy', count: 5 },
      { id: 'words-long', title: '긴 단어', kind: 'words', list: 'long', count: 4 },
    ],
  },
  {
    id: 'sent', title: '문장', desc: '띄어쓰기와 마침표까지 한 줄씩 연습해요.',
    sample: 'H i !', img: 'panda-shy', color: '#e0f3f4', ink: '#246e78',
    lessons: [
      { id: 'sent-easy', title: '쉬운 문장', kind: 'sentences', list: 'easy', count: 1 },
      { id: 'sent-sym', title: '기호가 있는 문장', kind: 'sentences', list: 'symbol', count: 2 },
    ],
  },
  {
    id: 'lines', title: '줄바꿈과 들여쓰기', desc: 'Enter로 줄을 바꾸고 Tab으로 글자 시작 위치를 맞춰요.',
    sample: 'Enter Tab', img: 'panda-cheer', color: '#e8efd8', ink: '#516e27',
    lessons: [
      sequence('lines-enter', 'Enter로 줄바꿈', 'f\nj\nfj', 'Enter를 누르면 다음 줄 맨 앞으로 이동해요.'),
      sequence('lines-tab', 'Tab으로 들여쓰기', 'f\n\tj\n\tf', '여기서는 Tab 한 번에 네 칸씩 이동해요. 세로 점선을 따라가 보세요.'),
      sequence('lines-list', '목록 나란히 맞추기', 'pets\n\tcat\n\tdog', 'cat과 dog의 첫 글자가 같은 자리에 오도록 Tab을 한 번씩 눌러요.'),
      sequence('lines-nest', '두 번 들여쓰기', 'a\n\tb\n\t\tc\n\td\ne', 'Tab 두 번이면 여덟 칸이에요. 줄마다 시작하는 위치를 살펴보세요.'),
    ],
  },
];

// 자유 점검은 40단계 진도와 별개다. 매번 같은 100자를 묶음 단위로 섞는다.
const CHECKUP = {
  id: 'checkup', num: 'F8', title: '종합 점검', kind: 'checkup',
  chapter: { id: 'checkup', img: 'panda-stand' },
  groups: "(cat) [dog] {fox} <sun> 'A' \"B\" `C` 1+2=3 4*5 6/7 8-9 $0% #r w_x @me x\\y|z Hi! Y? j&p a,b. k:l; q^v~".split(' '),
};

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
  if (lesson === CHECKUP) return shuffle(lesson.groups).join(' ');
  if (lesson.kind === 'sequence') return lesson.text;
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
  const intro = focus.length <= 6 ? focus : shuffle(focus);
  for (const c of intro) groups.push(c.repeat(gmax >= 3 ? 2 : 1));
  // 2) 섞어서 연습
  const target = 21; // 대략 글자 수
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
