import glob, io, re, statistics
from wordfreq import zipf_frequency

path = r"tools\amirnet\sentences\42-elite-a.txt"
lines = io.open(path, encoding="utf-8").read().split("\n")
assert lines[0] == "# Elite level-5 sentence completions (vocabulary), part A", lines[0]
assert not io.open(path, "rb").read().startswith(b"\xef\xbb\xbf")
items = [l for l in lines[1:] if l.strip()]
print("items:", len(items))

used = set()
for f in glob.glob(r"tools\amirnet\sentences\*.txt"):
    if f.endswith("42-elite-a.txt"):
        continue
    for l in io.open(f, encoding="utf-8"):
        p = l.rstrip("\n").split("|")
        if len(p) == 8 and p[0] == "5":
            used.add(p[3].strip().lower())

answers, ans_z, dis_z, errs = [], [], [], []
for i, l in enumerate(items, 2):
    p = l.split("|")
    if len(p) != 8:
        errs.append((i, "fields", len(p))); continue
    lvl, t, s, a, d1, d2, d3, he = p
    if lvl != "5" or t != "v": errs.append((i, "lvl/type"))
    if s.count("___") != 1: errs.append((i, "blank"))
    n = len(s.split())
    if not 22 <= n <= 40: errs.append((i, "words", n))
    opts = [a, d1, d2, d3]
    if len(set(o.lower() for o in opts)) != 4: errs.append((i, "dup opts"))
    if not re.search("[\u0590-\u05FF]", he): errs.append((i, "no hebrew"))
    if a.lower() in used or any(a.lower()[:6] == u[:6] and len(u) > 5 for u in used):
        errs.append((i, "answer used?", a))
    answers.append(a.lower())
    for j, o in enumerate(opts):
        z = zipf_frequency(o, "en")
        (ans_z if j == 0 else dis_z).append(z)
        if z > 3.3: errs.append((i, "zipf>3.3", o, z))
        if z < 1.5: print("low zipf", i, o, z)

dups = {a for a in answers if answers.count(a) > 1}
if dups: errs.append(("dup answers", dups))
print("errors:", errs)
print("mean zipf answers: %.2f  distractors: %.2f" % (statistics.mean(ans_z), statistics.mean(dis_z)))
