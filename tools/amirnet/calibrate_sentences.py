"""Re-level vocabulary sentence completions (levels 4-5) to match the real exam.

The thresholds come from tools/amirnet/research/level5-calibration.md (195 of the hardest official NITE sentence
completions): hard answers have a median wordfreq Zipf of 3.5 (p25-p75 3.25-3.95), the distractors are about as rare
as the answer (median gap 0.44), and the answer is rarely the obviously rarest option. So a level-5 item here needs an
answer at Zipf <= 4.0 and distractors of similar rarity; an item whose distractors are much more common than the
answer (easy to rule out, e.g. plain antonyms) moves to level 4. A level-4 item that already looks like a real hard item
moves up. Elite files (42-44) are written to the spec directly and are skipped.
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


def is_hard(answer, distractors):
    mean_d = sum(distractors) / len(distractors)
    return answer <= 4.0 and mean_d <= 4.2 and mean_d - answer <= 1.0 and min(distractors) >= 2.3


def looks_real_hard(answer, distractors):
    return 3.0 <= answer <= 3.9 and all(abs(d - answer) <= 0.8 for d in distractors) and min(distractors) >= 2.5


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
            answer, distractors = zipf(f[3]), [zipf(x) for x in f[4:7]]
            if f[0].strip() == '5' and not is_hard(answer, distractors):
                f[0] = '4'; down += 1
            elif f[0].strip() == '4' and looks_real_hard(answer, distractors):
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
