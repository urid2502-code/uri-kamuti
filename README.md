# URI LEARNING — Study Smarter.

סביבת למידה סטטית ב־GitHub Pages עם שני מסלולים נפרדים: הכנה כמותית לפסיכומטרי והכנה באנגלית לאמירנט. המסלול הכמותי ממשיך להשתמש במאגר, בקוד ובהתקדמות הקיימים שלו.
האתר החי: https://urid2502-code.github.io/uri-kamuti/

| עמוד | מה יש בו |
|---|---|
| `index.html` | דף הבית: הירו, שלושת השלבים, קרוסלת היעדים (מקבצים / תשובות / לקחים) ומפת נושאים. |
| `amirnet.html` | סביבת אנגלית נפרדת: מבדק רמה, אוצר מילים, תרגול, סימולציות ותוכנית 14 יום. |
| `sets.html` | גיליון התשובות של כל 40 המקבצים, עם סינון והתקדמות. |
| `sets/NN.html` | מקבץ בתנאי מבחן: טיימר, פסילת מסיחים, הגשה, ציון ופתרון מלא. |
| `solutions.html` | כל התשובות והפתרונות לפי מקבץ ושאלה, מוכן להדפסה. |
| `lessons.html` | לקחים חשובים: דף נוסחאות לפי 14 נושאים ולקחים לכל מקבץ. |
| `dashboard.html` | האזור האישי: ציונים, דיוק, נושאים לחיזוק, היסטוריה והמלצות. |
| `review.html` | תרגול הטעויות מהמקבצים שהוגשו. |
| `login.html` | כניסה עם Google (Supabase Auth). הגדרה: `docs/AUTH-SETUP.md`. |

**נתונים**
- `data/questions.json`: 400 השאלות (`status: missing` = לא צולמה). `data/solutions/*.json`: הפתרונות, `v: false` = דורש בדיקה מול הספר.
- `data/amirnet-content.js`: מאגר התחלתי של 60 רשומות מילים שנכתבו עבור URI Learning ו־61 שאלות תרגול מקוריות. אין מדובר במאגר רשמי מלא של אמירנט; התוכן אינו מועתק ממאגרי מילים מסחריים.
- `data/lessons.json`: נוצר מחדש עם `python tools/lessons/lessons.py`. השאלות והמפתח הם מהספר. הכללים, ההסברים והמוקשים נכתבו ב־urIQ ומסומנים כך באתר.
- `AUDIT.md`: אילו שאלות עוד חסרות.
- הסברים מפורטים: `data/explain/NN.json` – לכל שאלה רשימת שלבים (שורה שמתחילה ב־`> ` ממשיכה את השלב שלפניה), מוקשים והערות. סימון מתמטי: `[a/b]` שבר, `x^(…)` חזקה, `√(…)` שורש. אחרי עריכה: `python3 tools/solutions/explain.py` (ובדיקה: `python3 tools/solutions/check.py`).
- סרטוטים: `tools/figs/figures.py` משרטט מחדש את הסרטוטים כ־SVG חד (`fig/N-M.svg`) ומפנה אליהם את הדפים. המקור הוא הצילום `fig/N-M.png`.
- כיווניות: נוסחאות עטופות ב־`<bdi dir="ltr" class="m">` כדי שלא יתערבבו בעברית. אחרי שינוי בדפים מריצים `python3 tools/bidi/fix_bidi.py` ואז `node scripts/build.mjs`.

**התקדמות**: נשמרת ב־localStorage (`uri-kamuti:v2`). אחרי כניסה היא מסונכרנת לטבלת `progress` ב־Supabase, וכל משתמש רואה רק את השורה שלו (RLS, ראו `supabase/migrations`).
התקדמות AMIRNET נשמרת בנפרד, מקומית בלבד, במפתח `uri-learning:amirnet:v1`; היא אינה נוגעת לנתוני המסלול הכמותי.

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
