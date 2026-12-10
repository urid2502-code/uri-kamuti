const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'auth.js'), 'utf8');
const ENK = 'uri-learning:amirnet:v1:u1';
const LEGACY = 'uri-learning:amirnet:v1';

function entry(id, at) { return {id, at, skill:'sentence', correct:true, terms:[], selected:'x'}; }

/* Runs auth.js as a signed-in user on the English page against a fake Supabase holding `remote`. */
async function runSync(local, remote, legacy) {
  const quant = remote ? Object.assign({}, remote) : {sets:{}};
  delete quant.en;
  const store = new Map(Object.entries({'uriq:uid':'u1', 'uri-kamuti:v2:u1':JSON.stringify(quant)}));
  if (local) store.set(ENK, JSON.stringify(local));
  if (legacy) store.set(LEGACY, JSON.stringify(legacy));
  const pushes = [];
  let reloaded = false;
  const query = table => ({
    select: () => ({eq: () => ({maybeSingle: () => Promise.resolve(table === 'members' ? {data:{approved:true}} : {data:remote ? {data:remote} : null})})}),
    upsert: row => { pushes.push(row.data); return Promise.resolve({}); }
  });
  const ctx = {
    URIQ_CONFIG:{supabaseUrl:'https://x', supabaseAnonKey:'k'}, URIQ:{},
    localStorage:{getItem:k => store.has(k) ? store.get(k) : null, setItem:(k, v) => store.set(k, String(v)), removeItem:k => store.delete(k)},
    sessionStorage:{getItem:() => null, removeItem() {}},
    location:{search:'', hash:'', pathname:'/amirnet.html', href:'http://x/amirnet.html', reload:() => { reloaded = true; }},
    history:{}, URLSearchParams, JSON, Promise, setTimeout, clearTimeout,
    addEventListener() {},
    document:{
      body:{classList:{contains:c => c === 'amirnet-page'}, dataset:{}},
      getElementById:() => null, addEventListener() {},
      createElement:() => ({}),
      head:{appendChild:s => setTimeout(() => {
        ctx.supabase = {createClient:() => ({
          auth:{getSession:() => Promise.resolve({data:{session:{user:{id:'u1', email:'a@b.c', user_metadata:{}}}}})},
          from:query, functions:{invoke:() => Promise.resolve()}
        })};
        s.onload();
      })}
    }
  };
  ctx.window = ctx;
  vm.runInNewContext(source, ctx);
  await new Promise(r => setTimeout(r, 30));
  return {en:JSON.parse(store.get(ENK) || 'null'), legacyLeft:store.has(LEGACY), pushes, reloaded};
}

test('English progress syncs with the account: newest settings win, answers from both devices are kept', async () => {
  const local = {schema:1, savedAt:100, plan:{examDate:'2026-02-01'}, history:[entry('q1', 1), entry('q2', 2)], wordProgress:{w1:'known'}, activeSimulation:{id:'running'}};
  const remote = {sets:{}, en:{schema:1, savedAt:200, plan:{examDate:'2026-03-01'}, history:[entry('q2', 2), entry('q3', 3)], wordProgress:{w2:'difficult'}}};
  const r = await runSync(local, remote);
  assert.deepEqual(r.en.history.map(h => h.id), ['q1', 'q2', 'q3']);
  assert.equal(r.en.plan.examDate, '2026-03-01');
  assert.deepEqual(Object.keys(r.en.wordProgress).sort(), ['w1', 'w2']);
  assert.deepEqual(r.en.activeSimulation, {id:'running'}, 'an unfinished simulation stays on this device');
  assert.ok(r.reloaded, 'the English page reloads to show the merged progress');
  assert.equal(r.pushes.length, 1);
  assert.deepEqual(r.pushes[0].en.history.map(h => h.id), ['q1', 'q2', 'q3']);
  assert.ok(!('activeSimulation' in r.pushes[0].en));
});

test('English progress already in sync causes no reload and no upload', async () => {
  const en = {schema:1, savedAt:300, history:[entry('q1', 1)], wordProgress:{w1:'known'}};
  const first = await runSync(en, null);
  const r = await runSync(en, first.pushes[0]);
  assert.equal(r.reloaded, false);
  assert.equal(r.pushes.length, 0);
});

test('first sign-in uploads English progress made before the account existed', async () => {
  const en = {schema:1, savedAt:50, history:[entry('q9', 9)]};
  const r = await runSync(en, null);
  assert.equal(r.pushes.length, 1);
  assert.deepEqual(r.pushes[0].en.history.map(h => h.id), ['q9']);
});

test('English progress saved before accounts were required moves into the account and leaves the device-wide key', async () => {
  const r = await runSync(null, null, {schema:1, savedAt:40, history:[entry('old', 4)]});
  assert.deepEqual(r.en.history.map(h => h.id), ['old']);
  assert.equal(r.legacyLeft, false);
  assert.deepEqual(r.pushes[0].en.history.map(h => h.id), ['old']);
});
