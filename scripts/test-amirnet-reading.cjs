const test = require('node:test');
const assert = require('node:assert/strict');

global.window = {};
require('../data/amirnet-content.js');
const {passages, questions} = global.window.AMIRNET_CONTENT;

test('new reading passages have distinct questions and correct answers after option rotation', () => {
  const expected = {
    rd17: 'Relationships between neighbors',
    rd18: 'Water was limited during a dry summer.',
    rd19: 'Collect rainwater',
    rd20: 'To avoid buying equipment needed only occasionally',
    rd21: 'It offered demonstrations and safety instructions.',
    rd22: 'To inform decisions about repairs and replacements',
    rd23: 'They could pause and review difficult sections.',
    rd24: 'To encourage reflection and identify confusing topics',
    rd25: 'Recordings and live discussion can offer complementary benefits.'
  };
  for (const id of ['p5', 'p6', 'p7']) {
    const items = questions.filter(q => q.type === 'reading' && q.passage === passages[id]);
    assert.equal(items.length, 3, id);
    for (const q of items) {
      assert.equal(q.options.length, 4, q.id);
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.equal(q.options[q.answer], expected[q.id], q.id);
    }
  }
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
});
