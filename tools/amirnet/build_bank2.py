"""Build data/amirnet-bank2.js and data/amirnet-daily.js from tools/amirnet/bank2/*.json.

Sources (all original URI Learning content):
    restatements-*.json            list of restatement items (with "traps")
    reading-*.json                 {"passages": [...], "questions": [... "passageId" ...]}
    grammar-wordformation.json     {"grammar": [...], "wordFormation": [... "input": "text" ...]}
    listening.json                 list of listening items ("speakers" are read aloud by the browser)
    daily-*.json                   daily lessons (same section format as data/amirnet-course.js)

Every item is validated; the build stops on the first file with errors. Ids must not clash with the
questions already loaded by amirnet.html.

    python3 tools/amirnet/build_bank2.py
"""
import glob
import json
import os
import re
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(REPO, 'tools', 'amirnet', 'bank2')
TRAPS = {'—', 'היפוך סיבה ותוצאה', 'שינוי זמן', 'הוספת מידע', 'שינוי מידה או כמות', 'החלפת נושא או תפקידים',
         'מלכודת מילה דומה', 'משמעות אחרת למילה', 'השמטת מידע מרכזי', 'היפוך שלילה', 'שינוי תנאי או ודאות'}
SECTION_TYPES = {'p', 'h', 'list', 'table', 'tip', 'warn', 'note', 'example', 'check'}
DRILLS = {'sentence', 'restatement', 'reading', 'grammar', 'wordFormation', 'listening', 'vocabulary', 'writing'}
HEBREW = re.compile('[\u0590-\u05FF]')


def existing_ids():
    js = ("global.window={};['amirnet-content','amirnet-bank','amirnet-words2','amirnet-sentences2'].forEach(f=>require('./data/'+f+'.js'));"
          "const C=window.AMIRNET_CONTENT;console.log(JSON.stringify({q:C.questions.map(q=>q.id),p:Object.keys(C.passages),"
          "prompts:C.questions.map(q=>q.prompt||'')}))")
    data = json.loads(subprocess.check_output(['node', '-e', js], cwd=REPO))
    return set(data['q']), set(data['p']), set(norm(p) for p in data['prompts'])


def norm(text):
    return re.sub(r'\W+', ' ', text.lower()).strip()


def check_choice(q, errors, where):
    opts = q.get('options')
    if not isinstance(opts, list) or len(opts) != 4 or len(set(o.strip() for o in opts)) != 4 or not all(o.strip() for o in opts):
        errors.append(where + ' needs 4 different options')
    if q.get('answer') not in (0, 1, 2, 3):
        errors.append(where + ' answer must be 0-3')


def check_question(q, errors, where):
    for key in ('id', 'skill', 'type', 'difficulty', 'prompt', 'explanation'):
        if not q.get(key) and q.get(key) != 0:
            errors.append(where + ' missing ' + key)
    if q.get('difficulty') not in (1, 2, 3, 4, 5):
        errors.append(where + ' difficulty must be 1-5')
    if not HEBREW.search(q.get('explanation', '')):
        errors.append(where + ' explanation must be in Hebrew')
    if q.get('input') == 'text':
        acc = q.get('accepted') or []
        if not acc or not all(re.fullmatch(r'[A-Za-z]+', a) for a in acc):
            errors.append(where + ' accepted answers must be letters only')
        if any(a.lower() == str(q.get('base', '')).lower() for a in acc):
            errors.append(where + ' an accepted answer equals the base word')
        if q['prompt'].count('______') != 1:
            errors.append(where + ' prompt needs exactly one ______')
    else:
        check_choice(q, errors, where)
    if q.get('type') in ('grammar',) and q['prompt'].count('______') != 1:
        errors.append(where + ' prompt needs exactly one ______')
    if q.get('type') == 'restatement':
        traps = q.get('traps') or []
        if len(traps) != 4 or traps[q.get('answer', 0)] != '—' or traps.count('—') != 1 or not set(traps) <= TRAPS:
            errors.append(where + ' traps must be 4 known labels with "—" only at the answer')
    if q.get('type') == 'listening':
        if not q.get('speakers') or not all(s.get('text') and s.get('voice') in ('female', 'male') for s in q['speakers']):
            errors.append(where + ' listening items need speakers with voice and text')


def check_lesson(lesson, errors, where):
    for key in ('id', 'title', 'subtitle', 'minutes', 'sections', 'drill'):
        if not lesson.get(key):
            errors.append(where + ' missing ' + key)
    if (lesson.get('drill') or {}).get('practiceType') not in DRILLS:
        errors.append(where + ' drill.practiceType')
    checks = 0
    for k, sec in enumerate(lesson.get('sections') or []):
        if sec.get('t') not in SECTION_TYPES:
            errors.append('%s section %d has unknown type' % (where, k))
        if sec.get('t') == 'check':
            checks += 1
            if len(sec.get('options') or []) != 4 or sec.get('answer') not in (0, 1, 2, 3) or not sec.get('why'):
                errors.append('%s check %d needs 4 options, answer and why' % (where, k))
        if sec.get('t') == 'table' and any(len(r) != len(sec.get('head') or []) for r in sec.get('rows') or []):
            errors.append('%s table %d row length differs from head' % (where, k))
    if checks < 3:
        errors.append(where + ' needs at least 3 checks')


def main():
    old_q, old_p, old_prompts = existing_ids()
    questions, passages, titles, lessons, errors = [], {}, {}, [], []
    seen = set()
    for path in sorted(glob.glob(os.path.join(SRC, '*.json'))):
        name = os.path.basename(path)
        data = json.load(open(path, encoding='utf-8'))
        items = []
        if name.startswith('daily-'):
            for k, lesson in enumerate(data):
                lesson.setdefault('group', 'שיעור יומי')
                check_lesson(lesson, errors, '%s[%d]' % (name, k))
                if lesson.get('id') in seen:
                    errors.append(name + ' duplicate id ' + lesson.get('id'))
                seen.add(lesson.get('id'))
                lessons.append(lesson)
            continue
        if name.startswith('reading-'):
            for p in data['passages']:
                if p['id'] in old_p or p['id'] in passages:
                    errors.append(name + ' passage id clash ' + p['id'])
                passages[p['id']] = p['text']
                titles[p['id']] = p['title']
            for q in data['questions']:
                if q.get('passageId') not in passages:
                    errors.append(name + ' ' + q.get('id', '?') + ' unknown passageId')
                    continue
                q = dict(q)
                q['passage'] = passages[q.pop('passageId')]
                items.append(q)
        elif name.startswith('grammar-'):
            items = data['grammar'] + data['wordFormation']
        else:
            items = data
        for q in items:
            where = '%s %s' % (name, q.get('id', '?'))
            check_question(q, errors, where)
            if q.get('id') in old_q or q.get('id') in seen:
                errors.append(where + ' duplicate id')
            seen.add(q.get('id'))
            if q.get('type') in ('restatement', 'grammar') and norm(q.get('prompt', '')) in old_prompts:
                errors.append(where + ' repeats an existing prompt')
            questions.append(q)
        if errors:
            break
    # The correct option must not give itself away by being the longest one.
    # By chance it is the longest about 25% of the time; refuse a bank type that drifts well above that.
    for qtype in ('restatement', 'reading'):
        group = [q for q in questions if q.get('type') == qtype and q.get('options')]
        longest = [q['id'] for q in group if len(q['options'][q['answer']]) > max(len(o) for k, o in enumerate(q['options']) if k != q['answer'])]
        if group and len(longest) > 0.3 * len(group):
            errors.append('%s: the correct option is the longest in %d of %d items (max 30%%); lengthen a wrong option, e.g. %s'
                          % (qtype, len(longest), len(group), ', '.join(longest[:8])))
    if errors:
        print('\n'.join(errors[:60]))
        sys.exit(1)

    head = '(function () {\n  \'use strict\';\n  // Generated by tools/amirnet/build_bank2.py from tools/amirnet/bank2/*.json. Original URI Learning content.\n'
    bank = {'passages': passages, 'passageTitles': titles, 'questions': questions}
    body = head + ('  var content = window.AMIRNET_CONTENT;\n  if (!content) return;\n  var bank = %s;\n'
                   '  Object.keys(bank.passages).forEach(function (id) { content.passages[id] = bank.passages[id]; });\n'
                   '  content.passageTitles = Object.assign(content.passageTitles || {}, bank.passageTitles);\n'
                   '  Array.prototype.push.apply(content.questions, bank.questions);\n}());\n') % json.dumps(bank, ensure_ascii=False)
    open(os.path.join(REPO, 'data', 'amirnet-bank2.js'), 'w', encoding='utf-8', newline='\n').write(body)
    daily = head + ('  var course = window.AMIRNET_COURSE;\n  if (!course) return;\n  course.daily = (course.daily || []).concat(%s);\n}());\n') % json.dumps(lessons, ensure_ascii=False)
    open(os.path.join(REPO, 'data', 'amirnet-daily.js'), 'w', encoding='utf-8', newline='\n').write(daily)
    counts = {}
    for q in questions:
        k = q['type'] + ('-typed' if q.get('input') == 'text' else '')
        counts[k] = counts.get(k, 0) + 1
    print('amirnet-bank2.js:', len(questions), 'questions', counts, len(passages), 'passages')
    print('amirnet-daily.js:', len(lessons), 'daily lessons')


if __name__ == '__main__':
    main()
