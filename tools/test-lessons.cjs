/* node tools/test-lessons.cjs */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const env = vm.createContext({});
for (const filename of ['keys', 'lessons']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', filename + '.js'), 'utf8'), env);
}
const { lessons, build, keys, names, decode } = vm.runInContext(
  '({lessons:ALL_LESSONS, build:buildLessonText, keys:CHAR_TO_KEY, names:KEY_NAMES, decode:charFromEvent})', env);
assert.equal(new Set(lessons.map(l => l.id)).size, lessons.length);
const example = id => build(lessons.find(l => l.id === id));
const symbols = Array.from({length:94}, (_, i) => String.fromCharCode(33 + i)).filter(c => !/[a-z0-9]/i.test(c));
assert.equal(symbols.length, 32);
for (const c of [...symbols, ...'0123456789']) {
  assert.ok(example('sym-all').includes(c), 'Missing from combined practice ' + c);
  assert.ok(lessons.some(l => l.chapter.id === 'sym' && l.id !== 'sym-all' && build(l).includes(c)), 'Missing from drills ' + c);
}
for (const pair of ['()', '[]', '{}', '<>']) assert.ok(example('pairs-all').includes(pair));
for (const [c, info] of Object.entries(keys)) {
  assert.ok(names[c], 'No name for ' + c);
  for (const lang of ['ko', 'en']) {
    assert.ok(fs.statSync(path.join(root, 'audio', lang, names[c].id + '.wav')).size > 44);
  }
  if (!/[\n\t\b]/.test(c)) assert.equal(decode({code: info.code, key: 'Process', shiftKey: info.shift}), c);
}
for (const lesson of lessons) {
  for (let i = 0; i < 100; i++) {
    const sample = build(lesson);
    assert.ok(sample.length);
    for (const c of sample) assert.ok(keys[c], lesson.id + ' untypeable ' + c);
    for (const c of lesson.focus || lesson.keys || '') assert.ok(sample.includes(c), lesson.id + ' missing ' + c);
  }
}
assert.equal(example('lines-list'), 'pets\n\tcat\n\tdog');
console.log(lessons.length + ' lessons × 100, all 32 punctuation marks and 10 digits, bilingual key recordings OK');

for (const digit of '12345') {
  for (const hand of 'LR') {
    const key = '#f-' + hand + digit;
    const info = names[key];
    assert.equal(info.ko[0], hand === 'L' ? '좌' : '우');
    for (const lang of ['ko','en']) {
      const wav = fs.readFileSync(path.join(root, 'audio', lang, info.id + '.wav'));
      assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
      const duration = (wav.length - 44) / wav.readUInt32LE(28);
      assert.ok(duration > 0 && (lang !== 'ko' || duration < .60), key);
    }
  }
}
for (let i = 0; i < 100; i++) {
  const text = build(vm.runInContext('CHECKUP', env));
  assert.equal(text.length, 100);
  for (const c of [...symbols, ...'abcdefghijklmnopqrstuvwxyz0123456789']) {
    assert.ok(text.toLowerCase().includes(c), 'Missing in checkup ' + c);
  }
}
console.log('All 10 short hand prompts and mixed 100-character checkup OK');
