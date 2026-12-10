"""Build data/amirnet-sims.js: 20 fixed full simulations (5 easy, 5 medium, 10 hard).

Each simulation has the official AMIRNET layout: sentence completion x2, one reading passage (5 questions),
restatements x2, sentence completion, then two experimental sections. Questions are chosen with a fixed
seed and never repeat across the 20 simulations (except lecture recordings, of which there are fewer).
Run after the question banks change:

    python3 tools/amirnet/build_sims.py
"""
import json
import os
import random
import subprocess

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPTS = ['amirnet-content', 'amirnet-bank', 'amirnet-words2', 'amirnet-sentences2', 'amirnet-bank2']
TIERS = [('easy', 'קלה', 2, {1, 2, 3})] * 5 + [('medium', 'בינונית', 3, {2, 3, 4})] * 5 + \
        [('hard', 'קשה', 4, {3, 4, 5})] * 5 + [('hard', 'קשה מאוד', 5, {4, 5})] * 5
EXPERIMENTS = [('grammar', 'continuation'), ('wordFormation', 'lecture'), ('continuation', 'grammar'), ('lecture', 'wordFormation')]
DUR = {'sentence': 240, 'reading': 900, 'restatement': 360, 'grammar': 240, 'wordFormation': 180, 'continuation': 240, 'lecture': 420}
TITLE = {'sentence': 'השלמת משפטים', 'reading': 'הבנת הנקרא', 'restatement': 'ניסוח מחדש', 'grammar': 'פרק ניסיוני · דקדוק בהקשר',
         'wordFormation': 'פרק ניסיוני · יצירת מילה', 'continuation': 'פרק ניסיוני · השלמת קטע שמע', 'lecture': 'פרק ניסיוני · הרצאה/שיחה ושאלות'}


def load():
    js = ("global.window={};" + ''.join("require('./data/%s.js');" % s for s in SCRIPTS) +
          "console.log(JSON.stringify(window.AMIRNET_CONTENT.questions.map(q=>({id:q.id,type:q.type,d:q.difficulty,"
          "typed:q.input==='text',passage:q.passage||'',format:q.format||'',group:q.group||'',length:q.length||''}))))")
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=REPO))


def main():
    qs = load()
    rng = random.Random(20261210)
    used = set()

    def pick(kind, count, target, allowed):
        pool = [q for q in qs if q['type'] == kind and not q['typed'] and q['d'] in allowed and q['id'] not in used]
        rng.shuffle(pool)
        pool.sort(key=lambda q: abs(q['d'] - target))
        chosen = pool[:count]
        if len(chosen) < count:
            raise SystemExit('not enough %s questions for level %s' % (kind, target))
        used.update(q['id'] for q in chosen)
        return [q['id'] for q in chosen]

    passages = {}
    for q in qs:
        if q['type'] == 'reading' and q['passage']:
            passages.setdefault(q['passage'], []).append(q)
    used_passages = set()

    def pick_passage(target):
        cands = [(p, items) for p, items in passages.items() if len(items) >= 5 and p not in used_passages]
        rng.shuffle(cands)
        cands.sort(key=lambda c: abs(sum(q['d'] for q in c[1]) / len(c[1]) - target))
        if not cands:
            raise SystemExit('not enough reading passages')
        p, items = cands[0]
        used_passages.add(p)
        ids = [q['id'] for q in items[:5]]
        used.update(ids)
        return ids

    lecture_used = set()

    def experimental(kind, target):
        if kind == 'lecture':
            ids = []
            for length in ('short', 'medium', 'long'):
                groups = {}
                for q in qs:
                    if q['format'] == 'lecture' and q['length'] == length:
                        groups.setdefault(q['group'], []).append(q)
                keys = sorted(groups, key=lambda g: (g in lecture_used, abs(sum(q['d'] for q in groups[g]) / len(groups[g]) - target), g))
                if keys:
                    lecture_used.add(keys[0])
                    ids += [q['id'] for q in sorted(groups[keys[0]], key=lambda q: q['id'])]
            return ids
        if kind == 'continuation':
            pool = [q for q in qs if q['format'] == 'continuation' and q['id'] not in used]
        elif kind == 'wordFormation':
            pool = [q for q in qs if q['typed'] and q['id'] not in used]
        else:
            pool = [q for q in qs if q['type'] == 'grammar' and q['id'] not in used]
        rng.shuffle(pool)
        pool.sort(key=lambda q: abs(q['d'] - target))
        ids = [q['id'] for q in pool[:4]]
        used.update(ids)
        return ids

    sims = []
    for n, (tier, label, target, allowed) in enumerate(TIERS, 1):
        sections = []
        plan = [('sentence', 4), ('sentence', 4), ('reading', 5), ('restatement', 3), ('restatement', 3), ('sentence', 4)]
        for k, (kind, count) in enumerate(plan):
            ids = pick_passage(target) if kind == 'reading' else pick(kind, count, target, allowed)
            sections.append({'title': '%s · פרק %d' % (TITLE[kind], k + 1), 'type': kind, 'questionIds': ids, 'duration': DUR[kind]})
        for kind in EXPERIMENTS[(n - 1) % len(EXPERIMENTS)]:
            ids = experimental(kind, target)
            if ids:
                sections.append({'title': TITLE[kind], 'type': kind, 'questionIds': ids, 'duration': DUR[kind], 'experimental': True})
        sims.append({'id': 'S%02d' % n, 'n': n, 'tier': tier, 'label': label, 'target': target, 'sections': sections})

    js = ("(function () {\n  'use strict';\n  // Generated by tools/amirnet/build_sims.py. Do not edit by hand.\n"
          "  window.AMIRNET_SIMS = " + json.dumps(sims, ensure_ascii=False, separators=(',', ':')) + ";\n}());\n")
    open(os.path.join(REPO, 'data', 'amirnet-sims.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print('amirnet-sims.js: %d simulations, %d core questions reserved' % (len(sims), len(used)))


if __name__ == '__main__':
    main()
