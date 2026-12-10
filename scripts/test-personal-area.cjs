const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(require('node:path').join(__dirname, '..', 'dash.js'), 'utf8');

function renderDashboard(search, submitted, config) {
  const elements = {
    dash: {innerHTML: ''},
    'dash-h': {textContent: ''},
    'dash-sub': {textContent: ''}
  };
  const store = {
    sets: submitted ? {'1': {sub: true, a: {'1-1': 1}}} : {},
    bm: {}, hist: [], rl: []
  };
  const uriq = {
    D: {exist: {'1': [1]}, topic: {'1-1': 'alg'}, tnames: {alg: 'אלגברה'}},
    store, pad: n => String(n).padStart(2, '0'), keyOf: () => 1,
    sharedAnswers: () => ({}), displayName: () => '', UID: null
  };
  const document = {
    body: {classList: {contains: name => name === 'dashpage'}},
    getElementById: id => elements[id] || null,
    querySelector: () => null
  };
  vm.runInNewContext(source, {
    window: {URIQ: uriq, URIQ_CONFIG: config}, document, location: {search, hash: '', replace: url => { elements.redirect = url; }},
    URLSearchParams, setTimeout
  });
  return elements;
}

test('personal area shows both channels and the shared profile', () => {
  const {dash} = renderDashboard('', false);
  assert.match(dash.innerHTML, /href="dashboard\.html\?track=quantitative"/);
  assert.match(dash.innerHTML, /href="amirnet\.html\?view=dashboard"/);
  assert.match(dash.innerHTML, /id="avatar"/);
  assert.match(dash.innerHTML, /עוד לא התחברת/);
  assert.match(dash.innerHTML, /class="cta gate-go" href="login\.html"/);
  assert.doesNotMatch(dash.innerHTML, /עוד לא הגשת מקבץ/);
});

test('quantitative view keeps its empty and populated progress and returns to the hub', () => {
  for (const submitted of [false, true]) {
    const result = renderDashboard('?track=quantitative', submitted);
    assert.equal(result['dash-h'].textContent, 'כמותי');
    assert.match(result.dash.innerHTML, /href="dashboard\.html"/);
    assert.doesNotMatch(result.dash.innerHTML, /id="avatar"/);
    assert.match(result.dash.innerHTML, submitted ? /מקבצים שהוגשו/ : /עוד לא הגשת מקבץ/);
  }
});

test('signed out, the English tab stays in the personal area with the sign-in banner', () => {
  const config = {supabaseUrl: 'https://x', supabaseAnonKey: 'k'};
  const overview = renderDashboard('', false, config);
  assert.match(overview.dash.innerHTML, /href="dashboard\.html\?track=english"/);
  assert.doesNotMatch(overview.dash.innerHTML, /amirnet\.html\?view=dashboard/);
  const english = renderDashboard('?track=english', false, config);
  assert.equal(english.redirect, undefined);
  assert.match(english.dash.innerHTML, /class="dash-banner"/);
  assert.match(english.dash.innerHTML, /<a href="dashboard\.html\?track=english" aria-current="page">/);
});
