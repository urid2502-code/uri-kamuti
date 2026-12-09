import json
import tempfile
import unittest
from pathlib import Path

from import_wiktionary import build_index, english_keys


class WiktionaryImportTests(unittest.TestCase):
    def test_english_keys_keeps_short_terms_and_adds_bare_verb(self):
        self.assertEqual(english_keys("to work (labor)"), ["to work", "work"])
        self.assertEqual(english_keys("a surname"), [])
        self.assertEqual(english_keys("a very long definition with many words"), [])

    def test_build_index_filters_proper_nouns_and_deduplicates_translations(self):
        records = [
            {
                "word": "עָבַד",
                "pos": "verb",
                "forms": [{"form": "avad", "tags": ["romanization"]}],
                "senses": [
                    {"glosses": ["to work", "labor", "to work (as a team)"]},
                    {"glosses": ["offensive phrase"], "tags": ["vulgar"]},
                ],
            },
            {
                "word": "ישראל",
                "pos": "proper noun",
                "senses": [{"glosses": ["Israel"]}],
            },
        ]
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "source.jsonl"
            source.write_text(
                "\n".join(json.dumps(record, ensure_ascii=False) for record in records),
                encoding="utf-8",
            )
            source_count, entries = build_index(source)

        by_term = {entry["term"]: entry for entry in entries}
        self.assertEqual(source_count, 1)
        self.assertEqual(set(by_term), {"labor", "to work", "work"})
        self.assertEqual(by_term["work"]["translations"], [{
            "word": "עָבַד",
            "partOfSpeech": "verb",
            "romanization": "avad",
        }])


if __name__ == "__main__":
    unittest.main()
