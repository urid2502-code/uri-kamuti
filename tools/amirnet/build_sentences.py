"""Build data/amirnet-sentences2.js from tools/amirnet/sentences/*.txt.

Line format (one item per line, '#' starts a comment):
    level|cat|Sentence with ___ in it.|correct|wrong1|wrong2|wrong3|Hebrew explanation
cat: v = vocabulary, c = connector, p = phrase / collocation.

Checks: exactly one ___, four different options, level 1-5, no repeated sentence, no 'a ___' / 'an ___'
(unless all four options start alike). Options are shuffled with a fixed seed so the right answer
is spread evenly over positions 1-4. Glosses from the word bank are added to the explanation.

    python3 tools/amirnet/build_sentences.py
"""
import glob
import json
import os
import random
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CAT = {'v': 'vocabulary', 'c': 'connector', 'p': 'phrase'}


def word_bank():
    js = ("global.window={};['amirnet-content','amirnet-bank','amirnet-words2'].forEach(f=>require('./data/'+f+'.js'));"
          "const C=window.AMIRNET_CONTENT;console.log(JSON.stringify({words:C.words.map(w=>[w.word.toLowerCase(),w.translation]),"
          "prompts:C.questions.map(q=>q.prompt||'')}))")
    data = json.loads(subprocess.check_output(['node', '-e', js], cwd=REPO))
    return {w: t for w, t in data['words']}, set(re.sub(r'\W+', ' ', p.lower()).strip() for p in data['prompts'])


def gloss(bank, option):
    o = option.lower().strip()
    if o in bank:
        return bank[o].split(';')[0].strip()
    for suf, base in (('ies', 'y'), ('ied', 'y'), ('es', ''), ('s', ''), ('ed', ''), ('ed', 'e'), ('d', ''), ('ing', ''), ('ing', 'e'), ('ly', '')):
        if o.endswith(suf) and o[:-len(suf)] + base in bank:
            return bank[o[:-len(suf)] + base].split(';')[0].strip()
    return ''


def main():
    bank, old_prompts = word_bank()
    rng = random.Random(20261209)
    out, errors, seen, block = [], [], set(), []
    by_answer = {}  # answer -> [(where, content words)] to catch the same question written twice
    n = 0
    for path in sorted(glob.glob(os.path.join(REPO, 'tools', 'amirnet', 'sentences', '*.txt'))):
        elite = 'elite' in os.path.basename(path)  # the hardest level-5 items, served first to learners who master level 5
        for ln, line in enumerate(open(path, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            f = [x.strip() for x in line.split('|')]
            where = '%s:%d' % (os.path.basename(path), ln)
            if len(f) != 8:
                errors.append(where + ' needs 8 fields, has %d' % len(f)); continue
            level, cat, sent, right, w1, w2, w3, why = f
            opts = [right, w1, w2, w3]
            if not level.isdigit() or not 1 <= int(level) <= 5: errors.append(where + ' level'); continue
            if cat not in CAT: errors.append(where + ' category'); continue
            if sent.count('___') != 1: errors.append(where + ' blank'); continue
            if len(set(o.lower() for o in opts)) != 4 or not all(opts): errors.append(where + ' options'); continue
            art = re.search(r'\b(a|an)\s+___', sent, re.I)
            if art and len(set(o[0].lower() in 'aeiou' for o in opts)) > 1:
                errors.append(where + ' a/an before the blank gives the answer away'); continue
            key = re.sub(r'\W+', ' ', sent.lower()).strip()
            if key in seen or key.replace('___', '').strip() in old_prompts: errors.append(where + ' duplicate'); continue
            seen.add(key)
            words = set(key.split()) - {'___', 'the', 'a', 'an', 'of', 'to', 'in', 'and', 'that', 'it', 'is', 'was', 'for', 'on', 'by', 'with', 'their', 'its'}
            twin = next((w for w, ws in by_answer.get(right.lower(), []) if len(words & ws) / max(1, len(words | ws)) >= 0.6), None)
            if twin: errors.append(where + ' near-duplicate of ' + twin); continue
            by_answer.setdefault(right.lower(), []).append((where, words))
            n += 1
            if not block:
                block = [0, 1, 2, 3]
                rng.shuffle(block)
            wrong = opts[1:]
            rng.shuffle(wrong)
            order = wrong[:]
            order.insert(block.pop(), right)
            gl = [(o, gloss(bank, o)) for o in opts]
            notes = '; '.join('%s = %s' % (o, g) for o, g in gl if g)
            out.append({
                'id': 'sx%04d' % n, 'skill': 'sentence', 'type': 'sentence', 'difficulty': int(level),
                'category': CAT[cat], 'prompt': sent.replace('___', '______'), 'options': order,
                'answer': order.index(right), 'explanation': why + ((' · מילים: ' + notes) if notes else ''),
                'terms': [right], 'source': 'URI Learning original practice content',
            })
            if elite:
                out[-1]['elite'] = True
    if errors:
        print('\n'.join(errors[:60]))
        print(len(errors), 'errors')
        sys.exit(1)
    body = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    js = ("(function () {\n  'use strict';\n"
          "  // Generated by tools/amirnet/build_sentences.py from tools/amirnet/sentences/*.txt. Do not edit by hand.\n"
          "  var c = window.AMIRNET_CONTENT;\n  if (!c) return;\n  var extra = " + body + ";\n"
          "  Array.prototype.push.apply(c.questions, extra);\n}());\n")
    open(os.path.join(REPO, 'data', 'amirnet-sentences2.js'), 'w', encoding='utf-8').write(js)
    stat = {}
    for q in out:
        stat.setdefault(q['category'], 0); stat[q['category']] += 1
    lv = {}
    for q in out:
        lv[q['difficulty']] = lv.get(q['difficulty'], 0) + 1
    pos = [0, 0, 0, 0]
    for q in out:
        pos[q['answer']] += 1
    print('items:', len(out), stat, 'levels', dict(sorted(lv.items())), 'answer positions', pos)


if __name__ == '__main__':
    main()
