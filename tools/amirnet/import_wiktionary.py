#!/usr/bin/env python3
"""Build a compact English-to-Hebrew reference index from a Kaikki JSONL extract.

Usage:
    python tools/amirnet/import_wiktionary.py path/to/kaikki.org-dictionary-Hebrew.jsonl
"""

import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "data" / "amirnet-wiktionary.js"

HEBREW_RE = re.compile(r"[\u0590-\u05ff]")
PAREN_RE = re.compile(r"\([^)]*\)")
BRACKET_RE = re.compile(r"\[[^\]]*\]")
SPACE_RE = re.compile(r"\s+")
ENGLISH_RE = re.compile(r"^[a-z][a-z' -]{0,28}$")
STOP_GLOSSES = {"", "of", "the", "a", "an", "to", "and", "or", "used", "see", "obsolete"}
SKIP_PARTS_OF_SPEECH = {
    "abbreviation",
    "acronym",
    "initialism",
    "letter",
    "name",
    "proper noun",
    "romanization",
    "symbol",
    "transliteration",
}
SKIP_SENSE_TAGS = {
    "coarse",
    "derogatory",
    "offensive",
    "pejorative",
    "slur",
    "taboo",
    "vulgar",
}


def english_keys(gloss):
    cleaned = BRACKET_RE.sub("", PAREN_RE.sub("", gloss)).strip().lower()
    cleaned = re.split(r"[;,]", cleaned, maxsplit=1)[0].strip().strip(".")
    cleaned = SPACE_RE.sub(" ", cleaned)
    if cleaned.startswith(("a ", "an ", "the ")):
        return []
    if cleaned in STOP_GLOSSES or len(cleaned.split()) > 3 or not ENGLISH_RE.fullmatch(cleaned):
        return []
    keys = [cleaned]
    if cleaned.startswith("to ") and len(cleaned) > 3:
        keys.append(cleaned[3:])
    return keys


def romanization(record):
    for form in record.get("forms", []) or []:
        tags = form.get("tags") or []
        if ("romanization" in tags or "transliteration" in tags) and form.get("form"):
            return form["form"]
    return ""


def build_index(source_path):
    index = defaultdict(dict)
    source_entries = 0
    with source_path.open(encoding="utf-8") as source:
        for line in source:
            if not line.strip():
                continue
            record = json.loads(line)
            word = record.get("word") or ""
            part = (record.get("pos") or "").lower()
            if not isinstance(word, str) or not HEBREW_RE.search(word) or part in SKIP_PARTS_OF_SPEECH:
                continue
            source_entries += 1
            roman = romanization(record)
            for sense in record.get("senses", []) or []:
                if set(sense.get("tags", []) or []) & SKIP_SENSE_TAGS:
                    continue
                glosses = sense.get("glosses") or sense.get("raw_glosses") or []
                for gloss in glosses:
                    if not isinstance(gloss, str):
                        continue
                    for term in english_keys(gloss):
                        signature = (word, part, roman)
                        index[term][signature] = {
                            "word": word,
                            "partOfSpeech": part,
                            "romanization": roman,
                        }
    entries = [
        {"term": term, "translations": list(translations.values())}
        for term, translations in sorted(index.items())
    ]
    return source_entries, entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Kaikki Hebrew JSONL extract")
    parser.add_argument("--output", type=Path, default=OUTPUT)
    args = parser.parse_args()

    source_entries, entries = build_index(args.source)
    payload = {
        "source": "Wiktionary contributors, extracted by Kaikki.org/Wiktextract",
        "sourceUrl": "https://kaikki.org/dictionary/Hebrew/",
        "wiktionaryDumpDate": "2026-10-01",
        "extractionDate": "2026-10-30",
        "license": "CC BY-SA 3.0 and GNU Free Documentation License",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
        "changes": "English-to-Hebrew lookup terms extracted from Hebrew glosses, normalized and deduplicated; proper-name entries and vulgar/offensive-tagged senses are excluded.",
        "entries": entries,
    }
    encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        "/* Generated from Wiktionary-derived Kaikki data; see README.md for attribution and license. */\n"
        "window.AMIRNET_WIKTIONARY = " + encoded + ";\n",
        encoding="utf-8",
    )
    translations = sum(len(entry["translations"]) for entry in entries)
    print(
        "Wiktionary index:",
        len(entries),
        "English terms,",
        translations,
        "translation pairs from",
        source_entries,
        "Hebrew entries",
    )


if __name__ == "__main__":
    main()
