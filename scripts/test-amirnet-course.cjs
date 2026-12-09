const test = require('node:test');
const assert = require('node:assert/strict');

global.window = {};
require('../data/amirnet-content.js');
require('../data/amirnet-bank.js');
require('../data/amirnet-course.js');
const {passages, passageTitles, questions, words} = global.window.AMIRNET_CONTENT;
const {lessons} = global.window.AMIRNET_COURSE;

test('merged bank keeps ids unique and every choice question answerable', () => {
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  assert.equal(new Set(words.map(w => w.word.toLowerCase())).size, words.length);
  for (const q of questions.filter(q => q.input !== 'text')) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(q.answer >= 0 && q.answer <= 3, q.id);
    if (q.traps) assert.equal(q.traps[q.answer], '—', q.id);
  }
});

test('new reading questions point at a titled passage with five questions each', () => {
  const added = Object.keys(passageTitles);
  assert.ok(added.length >= 8);
  for (const id of added) {
    assert.equal(questions.filter(q => q.type === 'reading' && q.passage === passages[id]).length, 5, id);
  }
});

test('typed word-formation answers are letters only and must change the base word', () => {
  const typed = questions.filter(q => q.input === 'text');
  assert.ok(typed.length >= 4);
  for (const q of typed) {
    assert.ok(q.accepted.length > 0, q.id);
    for (const answer of q.accepted) {
      assert.match(answer, /^[A-Za-z]+$/, q.id);
      assert.notEqual(answer.toLowerCase(), q.base.toLowerCase(), q.id);
    }
  }
});

test('listening sets can fill the official lecture section (short, medium, long)', () => {
  const lecture = questions.filter(q => q.format === 'lecture');
  for (const length of ['short', 'medium', 'long']) {
    assert.ok(lecture.some(q => q.length === length), length);
  }
  assert.ok(questions.filter(q => q.format === 'continuation').length >= 4);
  for (const q of questions.filter(q => q.type === 'listening' && q.speakers)) assert.ok(q.speakers.every(s => s.text), q.id);
});

test('course lessons have valid self-checks and drills that lead to existing content', () => {
  const practiceTypes = new Set(questions.map(q => q.type).concat(['vocabulary', 'writing']));
  for (const lesson of lessons) {
    for (const check of lesson.sections.filter(s => s.t === 'check')) {
      assert.ok(check.answer >= 0 && check.answer < check.options.length, lesson.id);
    }
    if (lesson.drill && lesson.drill.practiceType) assert.ok(practiceTypes.has(lesson.drill.practiceType), lesson.id);
  }
});
