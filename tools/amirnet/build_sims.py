"""Build data/amirnet-sims.js: 20 adaptive full simulations.

The exam layout: sentence completion x2, one reading passage (5 questions), restatements x2, sentence completion,
then two experimental (unscored) sections. Every simulation starts at the same basic level (START) and, like the
real AMIRNET, each later scored chapter's level follows the answers so far, moving one level at a time. So every
scored chapter slot is prepared at each level it can be reached at: chapter 1 at START only, chapter 2 at
START-1..START+1, and so on up to all five levels. No question repeats inside a simulation; across simulations
the least-used questions of the right difficulty are taken first, so reuse is spread evenly.
Run after the question banks change:

    python3 tools/amirnet/build_sims.py
"""
import json
import os
import random
import subprocess
from collections import Counter

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPTS = ['amirnet-content', 'amirnet-bank', 'amirnet-words2', 'amirnet-sentences2', 'amirnet-bank2']
COUNT = 20
START = 2
PLAN = [('sentence', 4), ('sentence', 4), ('reading', 5), ('restatement', 3), ('restatement', 3), ('sentence', 4)]
EXPERIMENTS = [('grammar', 'continuation'), ('wordFormation', 'lecture'), ('continuation', 'grammar'), ('lecture', 'wordFormation')]
DUR = {'sentence': 240, 'reading': 900, 'restatement': 360, 'grammar': 240, 'wordFormation': 180, 'continuation': 240, 'lecture': 420}
TITLE = {'sentence': 'השלמת משפטים', 'reading': 'הבנת הנקרא', 'restatement': 'ניסוח מחדש', 'grammar': 'פרק ניסיוני · דקדוק בהקשר',
         'wordFormation': 'פרק ניסיוני · יצירת מילה', 'continuation': 'פרק ניסיוני · השלמת קטע שמע', 'lecture': 'פרק ניסיוני · הרצאה/שיחה ושאלות'}


def load():
    js = ("global.window={};" + ''.join("require('./data/%s.js');" % s for s in SCRIPTS) +
          "console.log(JSON.stringify(window.AMIRNET_CONTENT.questions.map(q=>({id:q.id,type:q.type,d:q.difficulty,"
          "typed:q.input==='text',passage:q.passage||'',format:q.format||'',group:q.group||'',length:q.length||''}))))")
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=REPO))


def reachable(k):
    """Levels the k-th scored chapter can be at, starting from START and moving at most one level per chapter."""
    return list(range(max(1, START - k), min(5, START + k) + 1))


def main():
    qs = load()
    rng = random.Random(20261216)
    uses = Counter()
    order = {q['id']: rng.random() for q in qs}

    passages = {}
    for q in qs:
        if q['type'] == 'reading' and q['passage']:
            passages.setdefault(q['passage'], []).append(q)
    passages = {p: sorted(items, key=lambda q: q['id'])[:5] for p, items in passages.items() if len(items) >= 5}
    passage_uses = Counter()

    def pick(kind, count, level, used):
        pool = [q for q in qs if q['type'] == kind and not q['typed'] and q['id'] not in used]
        # exact difficulty first, but a question already used in 5 simulations gives way to one a level away (never two)
        pool.sort(key=lambda q: (abs(q['d'] - level) + min(1.5, 0.2 * uses[q['id']]), order[q['id']]))
        chosen = pool[:count]
        if len(chosen) < count:
            raise SystemExit('not enough %s questions for level %s' % (kind, level))
        for q in chosen:
            uses[q['id']] += 1
            used.add(q['id'])
        return [q['id'] for q in chosen]

    def pick_passage(level, used_passages, used):
        cands = [p for p in passages if p not in used_passages]
        cands.sort(key=lambda p: (round(abs(sum(q['d'] for q in passages[p]) / 5 - level) * 2) / 2, passage_uses[p], order[passages[p][0]['id']]))
        if not cands:
            raise SystemExit('not enough reading passages')
        p = cands[0]
        passage_uses[p] += 1
        used_passages.add(p)
        ids = [q['id'] for q in passages[p]]
        used.update(ids)
        return ids

    lecture_uses = Counter()

    def experimental(kind, used):
        if kind == 'lecture':
            ids = []
            for length in ('short', 'medium', 'long'):
                groups = {}
                for q in qs:
                    if q['format'] == 'lecture' and q['length'] == length:
                        groups.setdefault(q['group'], []).append(q)
                keys = sorted(groups, key=lambda g: (lecture_uses[g], abs(sum(q['d'] for q in groups[g]) / len(groups[g]) - 3), g))
                if keys:
                    lecture_uses[keys[0]] += 1
                    ids += [q['id'] for q in sorted(groups[keys[0]], key=lambda q: q['id'])]
            return ids
        if kind == 'continuation':
            pool = [q for q in qs if q['format'] == 'continuation' and q['id'] not in used]
        elif kind == 'wordFormation':
            pool = [q for q in qs if q['typed'] and q['id'] not in used]
        else:
            pool = [q for q in qs if q['type'] == 'grammar' and q['id'] not in used]
        pool.sort(key=lambda q: (uses[q['id']], abs(q['d'] - 3), order[q['id']]))
        ids = [q['id'] for q in pool[:4]]
        for i in ids:
            uses[i] += 1
        used.update(ids)
        return ids

    sims = []
    for n in range(1, COUNT + 1):
        used, used_passages, sections = set(), set(), []
        for k, (kind, count) in enumerate(PLAN):
            variants = {}
            for level in reachable(k):
                variants[str(level)] = pick_passage(level, used_passages, used) if kind == 'reading' else pick(kind, count, level, used)
            sections.append({'title': '%s · פרק %d' % (TITLE[kind], k + 1), 'type': kind, 'count': count, 'duration': DUR[kind], 'variants': variants})
        for kind in EXPERIMENTS[(n - 1) % len(EXPERIMENTS)]:
            ids = experimental(kind, used)
            if ids:
                sections.append({'title': TITLE[kind], 'type': kind, 'questionIds': ids, 'duration': DUR[kind], 'experimental': True})
        sims.append({'id': 'S%02d' % n, 'n': n, 'start': START, 'sections': sections})

    js = ("(function () {\n  'use strict';\n  // Generated by tools/amirnet/build_sims.py. Do not edit by hand.\n"
          "  window.AMIRNET_SIMS = " + json.dumps(sims, ensure_ascii=False, separators=(',', ':')) + ";\n}());\n")
    open(os.path.join(REPO, 'data', 'amirnet-sims.js'), 'w', encoding='utf-8', newline='\n').write(js)
    chapters = sum(len(s['variants']) for sim in sims for s in sim['sections'] if 'variants' in s)
    print('amirnet-sims.js: %d simulations, %d prepared scored chapters, %d distinct questions, max reuse %d' %
          (len(sims), chapters, len(uses), max(uses.values())))


if __name__ == '__main__':
    main()
