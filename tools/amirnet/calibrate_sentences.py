"""Re-level vocabulary sentence completions (levels 4-5) by how rare the words really are.

Level 5 should mean an advanced answer among advanced options. A level-5 item whose answer is a common word
(wordfreq Zipf > 3.3) or whose options are mostly common (mean Zipf > 3.5) moves to level 4; a level-4 item whose
answer and distractors are all rare (Zipf <= 2.6 / mean distractors <= 3.0) moves up to 5. Elite files are skipped.
Rewrites the level field of tools/amirnet/sentences/*.txt in place. Needs the `wordfreq` package.

    python tools/amirnet/calibrate_sentences.py           # apply
    python tools/amirnet/calibrate_sentences.py --dry-run # only report
"""
import glob
import os
import sys

from wordfreq import zipf_frequency

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def zipf(phrase):
    words = [w for w in phrase.lower().replace('-', ' ').split() if w]
    return min(zipf_frequency(w, 'en') for w in words) if words else 0


def main():
    dry = '--dry-run' in sys.argv
    down = up = 0
    for path in sorted(glob.glob(os.path.join(REPO, 'tools', 'amirnet', 'sentences', '*.txt'))):
        if 'elite' in os.path.basename(path):
            continue
        lines = open(path, encoding='utf-8').read().split('\n')
        changed = False
        for i, line in enumerate(lines):
            f = line.split('|')
            if len(f) != 8 or f[1].strip() != 'v' or f[0].strip() not in ('4', '5'):
                continue
            answer = zipf(f[3])
            distractors = [zipf(x) for x in f[4:7]]
            mean_all = (answer + sum(distractors)) / 4
            if f[0].strip() == '5' and (answer > 3.3 or mean_all > 3.5):
                f[0] = '4'; down += 1
            elif f[0].strip() == '4' and answer <= 2.6 and sum(distractors) / 3 <= 3.0:
                f[0] = '5'; up += 1
            else:
                continue
            lines[i] = '|'.join(f)
            changed = True
        if changed and not dry:
            open(path, 'w', encoding='utf-8', newline='').write('\n'.join(lines))
    print(('would move' if dry else 'moved'), down, 'items 5 -> 4 and', up, 'items 4 -> 5')


if __name__ == '__main__':
    main()
