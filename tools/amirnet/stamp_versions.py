"""Stamp amirnet.html's script and stylesheet links with a content hash (?v=xxxxxxxx).

A changed data file then gets a new URL, so browsers and the service worker fetch it instead of a cached copy.
Run after any AMIRNET build, before python3 tools/pwa/build_sw.py:

    python3 tools/amirnet/stamp_versions.py
"""
import hashlib
import os
import re

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.path.join(REPO, 'amirnet.html')


def main():
    html = open(PAGE, encoding='utf-8').read()

    def stamp(match):
        path = match.group(2)
        full = os.path.join(REPO, path)
        if not os.path.exists(full):
            return match.group(0)
        ver = hashlib.md5(open(full, 'rb').read()).hexdigest()[:8]
        return '%s%s?v=%s"' % (match.group(1), path, ver)

    out = re.sub(r'((?:src|href)=")((?:data/)?amirnet[\w-]*\.(?:js|css))(?:\?v=[\w]+)?"', stamp, html)
    if out != html:
        open(PAGE, 'w', encoding='utf-8', newline='').write(out)
    print('\n'.join(re.findall(r'(?:data/)?amirnet[\w-]*\.(?:js|css)\?v=\w+', out)))


if __name__ == '__main__':
    main()
