# URI LEARNING — Study Smarter.

סביבת למידה סטטית ב־GitHub Pages עם שני מסלולים נפרדים: הכנה כמותית לפסיכומטרי והכנה באנגלית לאמירנט. המסלול הכמותי ממשיך להשתמש במאגר, בקוד ובהתקדמות הקיימים שלו.
האתר החי: https://urid2502-code.github.io/uri-kamuti/

| עמוד | מה יש בו |
|---|---|
| `index.html` | דף כניסה עם קרוסלת בחירה בין כמותי לאנגלית. |
| `quantitative.html` | דף הבית המקורי של המסלול הכמותי, כולל מקבצים, תשובות ולקחים. |
| `amirnet.html` | דף הבית של האנגלית וסביבת למידה נפרדת: מבדק רמה בכניסה הראשונה, מקבצים קצרים, אוצר מילים וסימולציות. |
| `sets.html` | גיליון התשובות של כל 40 המקבצים, עם סינון והתקדמות. |
| `sets/NN.html` | מקבץ בתנאי מבחן: טיימר, פסילת מסיחים, הגשה, ציון ופתרון מלא. |
| `solutions.html` | כל התשובות והפתרונות לפי מקבץ ושאלה, מוכן להדפסה. |
| `lessons.html` | לקחים חשובים: דף נוסחאות לפי 14 נושאים ולקחים לכל מקבץ. |
| `dashboard.html` | האזור האישי: ציונים, דיוק, נושאים לחיזוק, היסטוריה והמלצות. |
| `review.html` | תרגול הטעויות מהמקבצים שהוגשו. |
| `login.html` | כניסה עם Google (Supabase Auth). הגדרה: `docs/AUTH-SETUP.md`. |

**נתונים**
- `data/questions.json`: 400 השאלות (`status: missing` = לא צולמה). `data/solutions/*.json`: הפתרונות, `v: false` = דורש בדיקה מול הספר.
- `data/amirnet-content.js`: מאגר לימוד מקורי ומצומצם של 60 רשומות מילים, 70 שאלות תרגול ושבעה קטעי קריאה. הוא אינו מאגר רשמי מלא של אמירנט, והמילים שבו משמשות לתרגול האדפטיבי. בסביבת האנגלית אפשר לפתוח קטע קריאה ולתרגל שאלות עליו.
- `data/amirnet-wiktionary.js`: מילון עזר לחיפוש ולכרטיסיות של 12,010 מונחים באנגלית מול 16,068 קישורים לערכים בעברית, שנבנה מ־[נתוני Wiktionary דרך Kaikki/Wiktextract](https://kaikki.org/dictionary/Hebrew/). [תורמי Wiktionary](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) הם מקורות התוכן; נתוני המקור נגזרו מ־dump מ־2026-10-01 ועובדו ב־2026-10-30. ערכים עברו סינון, נרמול והיפוך glosses מעברית→אנגלית לכיוון חיפוש אנגלית→עברית; ערכי שמות פרטיים וחושים המסומנים כפוגעניים או גסים הושמטו. התוכן הנגזר מופץ לפי [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) ו־[GFDL](https://www.gnu.org/licenses/fdl.html); השינויים, המקור והייחוס מצוינים גם בעמוד אמירנט. זהו מילון רחב, לא אוצר מילים רשמי או מותאם לרמת הבחינה, ולכן הוא אינו נכנס לשאלות המבדק או לבוחני המילים; התרגומים תלויי הקשר.
- לבנייה מחדש של המילון: הורידו את קובץ ה־JSONL מדף [Kaikki Hebrew](https://kaikki.org/dictionary/Hebrew/) והריצו `python tools/amirnet/import_wiktionary.py path/to/kaikki.org-dictionary-Hebrew.jsonl`.
- `data/lessons.json`: נוצר מחדש עם `python tools/lessons/lessons.py`. השאלות והמפתח הם מהספר. הכללים, ההסברים והמוקשים נכתבו ב־urIQ ומסומנים כך באתר.
- `AUDIT.md`: אילו שאלות עוד חסרות.
- הסברים מפורטים: `data/explain/NN.json` – לכל שאלה רשימת שלבים (שורה שמתחילה ב־`> ` ממשיכה את השלב שלפניה), מוקשים והערות. סימון מתמטי: `[a/b]` שבר, `x^(…)` חזקה, `√(…)` שורש. אחרי עריכה: `python3 tools/solutions/explain.py` (ובדיקה: `python3 tools/solutions/check.py`).
- סרטוטים: `tools/figs/figures.py` משרטט מחדש את הסרטוטים כ־SVG חד (`fig/N-M.svg`) ומפנה אליהם את הדפים. המקור הוא הצילום `fig/N-M.png`.
- כיווניות: נוסחאות עטופות ב־`<bdi dir="ltr" class="m">` כדי שלא יתערבבו בעברית. אחרי שינוי בדפים מריצים `python3 tools/bidi/fix_bidi.py` ואז `node scripts/build.mjs`.

**התקדמות**: נשמרת ב־localStorage (`uri-kamuti:v2`). אחרי כניסה היא מסונכרנת לטבלת `progress` ב־Supabase, וכל משתמש רואה רק את השורה שלו (RLS, ראו `supabase/migrations`).
התקדמות AMIRNET נשמרת בנפרד, מקומית בלבד, במפתח `uri-learning:amirnet:v1`; היא אינה נוגעת לנתוני המסלול הכמותי.
מהתפריט "האזור שלי" אפשר לבחור בין אזור כמותי לאזור אנגלית, או לעצב דמות משותפת. בחירת הדמות והאביזרים נעשית בפרופיל הקיים; אביזרים נעולים נפתחים לפי ההתקדמות הכמותית. סנכרון החשבון הקיים חל על הפרופיל והנתונים הכמותיים בלבד, לא על התקדמות האנגלית.
מקבצי האנגלית הקצרים משתמשים בשאלות המקוריות: ארבע שאלות בהשלמת משפטים או שלוש בניסוח מחדש, ללא טיימר. הם נגישים לאחר השלמת מבדק הרמה.

**נכסים**: הלוגו והפביקון ב־`brand/`. הגופנים IBM Plex Sans Hebrew ו־IBM Plex Mono בקבצים מקומיים (`fonts/`, רישיון OFL). `vendor/supabase-2.119.2.js` (MIT) נטען רק בעמוד הכניסה או למשתמש מחובר.

Designed & built by Uri Deutsch.

## Practice by topic

`topics.html` and `topics/<topic>-<part>.html` are generated from the set pages and the
topic of each question (`KAMUTI.topic` in `data/site.js`). Topics larger than 12 questions
are split into parts. Re-run after changing a set page:

    python3 tools/topics/build_topics.py

## Takeaways ("הלקח")

`data/lessons/*.json` holds one takeaway per question – the trick or lesson of the
question. `python3 tools/lessons/takeaways.py` puts it under every explanation (set pages
and solutions.html) and lists them per topic on lessons.html; then rebuild the topic pages.
