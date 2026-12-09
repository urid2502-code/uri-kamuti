(function () {
  'use strict';
  // Lesson text supports **bold** and `English` (rendered left-to-right).
  var NITE = {
    main: {label:'מאל״ו · בחינת אמירנט', url:'https://www.nite.org.il/other-tests/amirnet/'},
    tips: {label:'מאל״ו · הנחיות לנבחנים ומבנה הבחינה', url:'https://www.nite.org.il/other-tests/amirnet/tips/'},
    faq: {label:'מאל״ו · שאלות ותשובות', url:'https://www.nite.org.il/other-tests/amirnet/faq/'},
    practice: {label:'מאל״ו · בחינות להתנסות ומפתחות תשובות', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/'},
    guide: {label:'מאל״ו · הסברים ודוגמאות לפרקי האנגלית (PDF)', url:'https://www.nite.org.il/wp-content/uploads/2020/07/English-HE_acc.pdf'},
    scores: {label:'מאל״ו · משמעות הציונים', url:'https://www.nite.org.il/other-tests/amirnet/scores/significance/'},
    twoDomain: {label:'מאל״ו · הפסיכומטרי הדו־תחומי מדצמבר 2026', url:'https://www.nite.org.il/two-domain-psychometric-entrance-test/'},
    grammar: {label:'מאל״ו · דקדוק בהקשר', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/grammar-in-context/'},
    wordFormation: {label:'מאל״ו · יצירת מילה', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/word-formation/'},
    writing: {label:'מאל״ו · מטלת כתיבה', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/writing-task-verbal-prompt/'},
    listening: {label:'מאל״ו · השלמת קטע שמע', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/listening-text-continuation/'},
    lecture: {label:'מאל״ו · שאלות על הרצאה/שיחה', url:'https://www.nite.org.il/other-tests/amirnet/practice-test/lecture-conversation-and-questions/'}
  };

  var lessons = [
    {
      id:'exam', title:'הכירו את הבחינה', subtitle:'מבנה, ציון, אדפטיביות ומה השתנה', minutes:12, group:'יסודות',
      drill:{label:'להתנסות במקבץ השלמת משפטים', action:'quick-section', section:'sentence'},
      sections:[
        {t:'p', text:'אמירנט היא בחינת אנגלית ממוחשבת של מאל״ו שבודקת **קריאה ואוצר מילים**. המוסדות האקדמיים משתמשים בה כדי לקבוע אם תצטרכו קורסי אנגלית, באיזו רמה, ולפעמים גם כתנאי קבלה.'},
        {t:'warn', text:'**חשוב לדעת עכשיו:** החל ממועד דצמבר 2026 הבחינה הפסיכומטרית היא **דו־תחומית** (חשיבה מילולית וכמותית) ואין בה יותר פרק אנגלית. מעכשיו הציון באנגלית מגיע מאמירנט בלבד.'},
        {t:'h', text:'מבנה הבחינה'},
        {t:'table', head:['פרק','סוג','שאלות','זמן'], rows:[
          ['1','השלמת משפטים','4','4 דק׳'],
          ['2','השלמת משפטים','4','4 דק׳'],
          ['3','קטע קריאה','5','15 דק׳'],
          ['4','ניסוח מחדש','3','6 דק׳'],
          ['5','ניסוח מחדש','3','6 דק׳'],
          ['6','השלמת משפטים','4','4 דק׳'],
          ['7–8','פרקים ניסיוניים: שניים מארבעה סוגים, או מטלת כתיבה אחת של 12 דקות','4–5 / מטלה','3–7 / 12 דק׳']
        ]},
        {t:'p', text:'בסך הכול יש **23 שאלות בששת הפרקים העיקריים**, שנפתרות ב־39 דקות. כל הבחינה אורכת כ־50 דקות. לכל שאלה ארבע אפשרויות.'},
        {t:'h', text:'איך הבחינה מתאימה את עצמה אליכם'},
        {t:'list', items:[
          'הפרק הראשון בקושי בינוני. בסוף כל פרק התוכנה אומדת את הרמה שלכם ובוחרת את הקושי של הפרק הבא.',
          'פרק קשה יותר הוא בדרך כלל **סימן טוב**, כי הוא אומר שבפרק הקודם הצלחתם. אל תיבהלו.',
          'הציון לוקח בחשבון את רמת הקושי של השאלות שקיבלתם, ולכן הציונים של כל הנבחנים בני השוואה.'
        ]},
        {t:'h', text:'הציון'},
        {t:'list', items:[
          'הסולם הוא **50–150**, והוא שקול לציון האנגלית בפסיכומטרי ולבחינות אמי״ר ואמיר״ם הישנות.',
          'בפרקים הניסיוניים טעות לא מורידה נקודות, ותשובות נכונות יכולות להוסיף לציון עד 2 נקודות.',
          'הציון מוצג על המסך בסוף הבחינה ומאושר באזור האישי באתר מאל״ו בתוך כ־10 ימים.'
        ]},
        {t:'table', caption:'מסגרת הרמות המקובלת. כל מוסד קובע את מדיניותו, אז ודאו מול המוסד שלכם.', head:['ציון','רמה מקובלת','משמעות נפוצה'], rows:[
          ['134–150','פטור','אין חובת קורסי רמה באנגלית'],
          ['120–133','מתקדמים ב׳','קורס רמה אחד'],
          ['100–119','מתקדמים א׳','שני קורסי רמה'],
          ['85–99','בסיסי','שלושה קורסים'],
          ['70–84','טרום בסיסי ב׳','ארבעה קורסים'],
          ['50–69','טרום בסיסי א׳','חמישה קורסים']
        ]},
        {t:'note', text:'מאל״ו לא מפרסם טבלת רמות. הטבלה מבוססת על ההחלטה המקובלת במל״ג ועל מה שמוסדות מפרסמים, ויש מוסדות ותוכניות עם חריגים. אצל חלקם 85 הוא סף הקבלה.'},
        {t:'h', text:'מה צפוי להשתנות'},
        {t:'p', text:'לפי מאל״ו, אמירנט תשתנה **בהדרגה החל מ־2027**: יתווספו פרקי הבנת הנשמע וכתיבה, ובהמשך גם שפה דבורה. מאל״ו יפרסם הודעה מספיק זמן מראש. בקורס הזה יש כבר תרגול האזנה וכתיבה, ככה שתהיו מוכנים בכל מקרה.'},
        {t:'h', text:'לוגיסטיקה'},
        {t:'list', items:[
          'ההרשמה דרך אתר מאל״ו, כל השנה, על בסיס מקום פנוי. בקיץ ובסתיו יש עומס, אז כדאי להירשם מוקדם. המחיר הוא 315 ₪.',
          'בין שתי היבחנויות צריך לחכות **לפחות 35 יום**.',
          'מביאים תעודה מזהה בתוקף. מגיעים 20 דקות לפני הבחינה, ומי שמאחר עלול לא להיכנס.',
          'אין טלפונים, שעונים או מילונים. אוכל אסור, ומותר רק בקבוק שתייה סגור.',
          'מקבלים דף טיוטה אחד ואוזניות. בכל שלב אפשר לסמן מילה במסך וללחוץ ▶ כדי לשמוע אותה.'
        ]},
        {t:'check', q:'לא הספקתם לענות על שאלה אחת עד סוף הזמן של הפרק. מה קורה?', options:['השאלה לא נספרת בציון','היא נחשבת תשובה שגויה','אפשר לחזור אליה בפרק הבא','מקבלים חצי נקודה'], answer:1, why:'שאלה בלי תשובה נחשבת שגויה, ואין קנס על ניחוש. לכן תמיד מסמנים תשובה.'},
        {t:'check', q:'בפרק הרביעי הרגשתם שהשאלות קשות יותר. מה זה כנראה אומר?', options:['שהבחינה נכשלה','שבפרקים הקודמים הצלחתם, ולכן קיבלתם פרק קשה יותר','שזה פרק ניסיוני','שכדאי לצאת מהבחינה'], answer:1, why:'הבחינה אדפטיבית ברמת הפרק. פרק קשה יותר מעיד בדרך כלל על ביצועים טובים בפרקים שלפניו.'}
      ],
      sources:[NITE.tips, NITE.faq, NITE.main, NITE.twoDomain, NITE.scores]
    },
    {
      id:'time', title:'ניהול זמן וחוקי המשחק', subtitle:'כמה זמן לכל שאלה ומתי לנחש', minutes:8, group:'יסודות',
      drill:{label:'לסימולציה מתוזמנת', view:'simulation'},
      sections:[
        {t:'table', head:['סוג','זמן לפרק','תקציב לשאלה','מנחשים ועוברים אחרי'], rows:[
          ['השלמת משפטים','4 דק׳','כדקה','דקה וחצי'],
          ['ניסוח מחדש','6 דק׳','כ־2 דק׳','3 דק׳'],
          ['קטע קריאה','15 דק׳','5–6 דק׳ קריאה, ואז כ־2 דק׳ לשאלה','3 דק׳ לשאלה']
        ]},
        {t:'note', text:'התקציבים לשאלה הם כלל אצבע של מורים ואתרי הכנה, לא הנחיה רשמית. הזמנים לפרק הם הרשמיים של מאל״ו.'},
        {t:'h', text:'שבעה חוקים'},
        {t:'list', ordered:true, items:[
          '**אף פעם לא משאירים שאלה ריקה.** ריק נחשב טעות, וניחוש לא מוריד נקודות.',
          '**עונים קודם על מה שבטוח.** בתוך פרק אפשר לנוע חופשי בין השאלות, לשנות תשובות ולסמן שאלה בנעץ כדי לחזור אליה.',
          '**אי אפשר לחזור לפרק שנגמר.** לפני שלוחצים Next Section, בודקים שכל התשובות מסומנות.',
          '**הזמן לא עובר הלאה.** אם סיימתם מוקדם, השתמשו בדקות שנשארו לבדיקה ולא ללחיצה על "הבא".',
          '**אל תתקעו.** מי שעבר פי 1.5 מהתקציב פוסל את מה שאפשר, מנחש ועובר הלאה. אם יישאר זמן, חוזרים.',
          '**אל תחפשו דפוסים במספרי התשובות.** אם יצאו שלוש תשובות "2" ברצף, זה לא אומר כלום.',
          '**ההוראות באנגלית ונקראות על חשבון הזמן.** לכן מכירים את סוגי השאלות מראש, כמו בקורס הזה.'
        ]},
        {t:'tip', text:'כדאי לעשות לפחות שלוש סימולציות מלאות עם שעון לפני הבחינה, את האחרונה לפחות 3 ימים לפני. גם שלוש בחינות ההתנסות של מאל״ו מראות את הממשק האמיתי.'},
        {t:'check', q:'סיימתם פרק השלמת משפטים אחרי 2.5 דקות מתוך 4. מה הכי נכון לעשות?', options:['ללחוץ מייד Next Section כדי לחסוך זמן לפרק הבא','להשתמש בזמן שנשאר כדי לבדוק את התשובות ואת השאלות המסומנות','לחכות בלי לעשות כלום','לשנות תשובות באקראי'], answer:1, why:'הזמן מוקצב לכל פרק בנפרד ולא עובר לפרק הבא. זמן שנשאר הוא זמן לבדיקה.'}
      ],
      sources:[NITE.tips, NITE.faq, NITE.practice]
    },
    {
      id:'sentence', title:'השלמת משפטים: שיטת 5 הצעדים', subtitle:'12 מתוך 23 השאלות, יותר מחצי מהבחינה', minutes:15, group:'סוגי השאלות',
      drill:{label:'לתרגל השלמת משפטים', practiceType:'sentence'},
      sections:[
        {t:'p', text:'השלמת משפטים היא **יותר מחצי מהבחינה** (12 מתוך 23 שאלות). בדרך כלל ארבע האפשרויות הן מאותו חלק דיבר ומתאימות דקדוקית, ולכן מה שמכריע הוא **המשמעות וההיגיון של המשפט**.'},
        {t:'h', text:'חמשת הצעדים'},
        {t:'list', ordered:true, items:[
          '**קוראים את כל המשפט** עד הסוף, גם את מה שאחרי החלל. הרמז נמצא לעיתים קרובות בסוף.',
          '**מזהים את הרמז ואת היחס** בין חלקי המשפט: ניגוד, תוספת, סיבה ותוצאה, דוגמה או הגדרה (ראו בטבלה).',
          '**מנחשים מילה משלכם** (אפשר בעברית) ומחליטים אם היא חיובית או שלילית.',
          '**פוסלים** אפשרויות שהכיוון שלהן הפוך או שלא מתיישבות עם הרמז. לא בוחרים מילה רק כי היא "קשורה לנושא".',
          '**מציבים ובודקים:** קוראים את המשפט המלא עם התשובה ומוודאים שהוא הגיוני מההתחלה ועד הסוף.'
        ]},
        {t:'h', text:'סוגי רמזים'},
        {t:'table', head:['רמז','איך מזהים','מה מחפשים'], rows:[
          ['הגדרה או הסבר','מקף, נקודתיים, `that is`, `namely`, `or`','מילה שהחלק השני מסביר'],
          ['המחשה','נקודה־פסיק ואחריה דוגמה','תכונה שהדוגמה ממחישה'],
          ['ניגוד','`although`, `but`, `despite`, `whereas`, `however`','מילה בכיוון ההפוך לחלק השני'],
          ['תוספת או הגברה','`and`, `also`, `and even`, `moreover`','מילה באותו כיוון, ולפעמים חזקה יותר'],
          ['סיבה ותוצאה','`because`, `so`, `therefore`, `as a result`','מה שגרם לתוצאה, או מה שנובע מהסיבה'],
          ['צירוף קבוע','מילת יחס או שם עצם צמוד לחלל','המילה שנוהגים לחבר אליו (`conduct research`, `pose a threat`)']
        ]},
        {t:'example', en:'Because the new vaccine proved both safe and effective, health officials ______ its use in all regional clinics.', steps:[
          'הרמז הוא `Because … safe and effective`. הסיבה חיובית, אז גם הפעולה צריכה להיות חיובית.',
          'הניחוש שלנו: "המליצו" או "אישרו".',
          'האפשרויות: `prohibited` (אסרו), `endorsed` (אישרו ותמכו), `postponed` (דחו), `questioned` (הטילו ספק). שלוש מהן הפוכות לכיוון.',
          'התשובה היא `endorsed`. מציבים ובודקים: המשפט הגיוני.'
        ]},
        {t:'h', text:'כשאתם לא מכירים את המילים'},
        {t:'list', items:[
          '**מה שמכירים פוסלים.** אם שלוש מילים מוכרות לכם ואף אחת לא מתאימה, בחרו את המילה שאתם לא מכירים.',
          '**מפרקים את המילה:** `un-` או `dis-` מסמנים שלילה, `-less` אומר "בלי", `bene-` טוב ו־`mal-` רע (ראו בשיעור על חלקי מילה).',
          '**סימן חיובי או שלילי:** גם אם אינכם יודעים את התרגום, לפעמים ברור אם למילה יש משמעות חיובית או שלילית, וזה מספיק כדי לפסול.',
          '**שמות פרטיים לא חשובים.** שמות של אנשים או מקומות אף פעם אינם הרמז.'
        ]},
        {t:'h', text:'מלכודות נפוצות'},
        {t:'list', items:[
          'מילה שקשורה לנושא של המשפט, אבל לא להיגיון שלו.',
          'מילה נכונה בכיוון ההפוך: `although` מבקש ניגוד, אבל נבחרה מילה מאותו כיוון.',
          'מילה שקרובה במשמעות אבל לא מתחברת: אומרים `conduct an experiment`, לא `commit an experiment`.',
          'משלב לא מתאים: מילה סלנגית או יומיומית במשפט אקדמי.'
        ]},
        {t:'check', en:'The engineers valued the material mainly for its ______; it showed almost no wear after decades of heavy use.', q:'איזו מילה משלימה?', options:['scarcity','durability','flexibility','popularity'], answer:1, why:'אחרי הנקודה־פסיק בא הסבר: החומר כמעט לא נשחק אחרי עשרות שנים של שימוש. התכונה היא עמידות, durability. גם flexibility (גמישות) היא תכונה חיובית של חומר, אבל ההסבר לא מדבר עליה.'},
        {t:'check', en:'The results were ______: some trials showed improvement, while others showed none.', q:'מה מתאים?', options:['conclusive','inconsistent','impressive','predictable'], answer:1, why:'החלק השני מראה תוצאות שסותרות זו את זו, ולכן inconsistent (לא עקביות). conclusive פירושו חד־משמעיות, ההפך הגמור.'}
      ],
      sources:[NITE.guide, NITE.tips]
    },
    {
      id:'connectors', title:'מילות קישור: המפתח לנקודות קלות', subtitle:'60 מילים שמכריעות שאלות', minutes:18, group:'סוגי השאלות',
      drill:{label:'לתרגל השלמת משפטים', practiceType:'sentence'},
      sections:[
        {t:'p', text:'מילות קישור מופיעות כמעט בכל שאלה: כאפשרויות תשובה, כרמז בתוך המשפט ובשאלות "מה אפשר להחליף ב־" שבקטע הקריאה. מי ששולט בהן מרוויח נקודות כמעט בלי מאמץ.'},
        {t:'h', text:'שיטת + / −'},
        {t:'p', text:'סמנו את שני חלקי המשפט כחיובי (+) או שלילי (−). אם הכיוון **זהה**, היחס הוא תוספת או סיבה ותוצאה. אם הכיוון **הפוך**, היחס הוא ניגוד.'},
        {t:'table', head:['יחס','מילים','פירוש','מה בא אחריה'], ltr:[1], rows:[
          ['ניגוד','although · though · even though','אף על פי ש־','משפט שלם (נושא ופועל)'],
          ['ניגוד','despite · in spite of · notwithstanding','למרות','שם עצם או ‎-ing'],
          ['ניגוד','however · nevertheless · nonetheless · still · yet','אולם, למרות זאת','משפט חדש, אחרי נקודה או ; ופסיק'],
          ['ניגוד בין שניים','whereas · while · in contrast · conversely · on the other hand','ואילו, לעומת זאת','משווים שני נושאים'],
          ['ניגוד חלקי','albeit','אם כי','תואר או צירוף קצר'],
          ['במקום','instead (of) · rather (than) · on the contrary','במקום, אלא, להפך','מחליף את מה שנשלל'],
          ['סיבה','because · since · as · inasmuch as','מכיוון ש־','משפט שלם'],
          ['סיבה','because of · due to · owing to · on account of · thanks to','בגלל, הודות ל־','שם עצם'],
          ['תוצאה','therefore · thus · hence · consequently · accordingly · as a result','לכן, כתוצאה מכך','מסקנה'],
          ['תוצאה','thereby','ובכך','‎-ing'],
          ['מטרה','in order to · so as to · so that','כדי ש־','פועל או משפט'],
          ['תנאי','if · unless · provided (that) · as long as · on condition that','אם, אלא אם, בתנאי ש־','`unless` = `if not`'],
          ['תנאי הפוך','otherwise','אחרת, אם לא כן','מה יקרה אם התנאי לא יתקיים'],
          ['תוספת','moreover · furthermore · in addition · besides · also','יתר על כן, בנוסף','מוסיף באותו כיוון'],
          ['דמיון','likewise · similarly · in the same way','באופן דומה','אותו כיוון, נושא אחר'],
          ['דוגמה','for example · for instance · such as · namely · e.g.','למשל, כלומר','המחשה או פירוט'],
          ['הדגשה','indeed · in fact · actually','ואכן, למעשה','מחזק או מתקן'],
          ['זמן','meanwhile · subsequently · previously · until · by the time','בינתיים, לאחר מכן, קודם','רצף אירועים']
        ]},
        {t:'h', text:'הבחנות דקדוקיות שנבחנות'},
        {t:'list', items:[
          '`Although it rained, …` אבל `Despite the rain, …`. אחרי `despite` לא בא משפט שלם.',
          '`because` + משפט, אבל `because of` או `due to` + שם עצם.',
          '`however` לא מחבר שני משפטים בפסיק בלבד. כותבים `…; however, …` או מתחילים משפט חדש.',
          '`unless` כבר מכיל שלילה: `unless you study` פירושו `if you do not study`.',
          '`thereby` מוביל לתוצאה של פעולה: `…, thereby reducing costs` (ובכך הפחית עלויות).'
        ]},
        {t:'check', en:'The drug reduced pain in most patients; ______, it caused serious side effects in a few.', q:'איזו מילת קישור מתאימה?', options:['therefore','moreover','however','namely'], answer:2, why:'החלק הראשון חיובי והשני שלילי, ולכן נדרש ניגוד: however.'},
        {t:'check', en:'______ the heavy traffic, the delegation arrived on time.', q:'מה משלים נכון גם מבחינת המשמעות וגם מבחינת הדקדוק?', options:['Although','Despite','Because of','Unless'], answer:1, why:'נדרש ניגוד (פקקים, ובכל זאת הגיעו בזמן), ואחרי החלל בא שם עצם (the heavy traffic). לכן Despite. Although דורש משפט שלם.'},
        {t:'check', en:'You must register by Friday; ______, your place will be given to someone else.', q:'מה מתאים?', options:['otherwise','likewise','meanwhile','for instance'], answer:0, why:'otherwise פירושו "אם לא כן": אם לא תירשמו, המקום יעבור למישהו אחר.'}
      ],
      sources:[NITE.guide]
    },
    {
      id:'restatement', title:'ניסוח מחדש: מפרקים לשלד ותופסים מלכודות', subtitle:'6 שאלות, 2 דקות לכל אחת', minutes:18, group:'סוגי השאלות',
      drill:{label:'לתרגל ניסוח מחדש', practiceType:'restatement'},
      sections:[
        {t:'p', text:'כאן לא מנסחים בעצמכם. בוחרים מתוך ארבעה משפטים את זה שהוא **הקרוב ביותר במשמעות** למשפט המקורי. התשובה הנכונה כמעט תמיד כתובה **במילים אחרות ובמבנה אחר**.'},
        {t:'h', text:'השיטה'},
        {t:'list', ordered:true, items:[
          '**מפרקים את המקור לשלד:** מי, עשה מה, למי, מתי, למה, ובאיזו מידה. מסמנים במיוחד מילות כמות ומידה (`only`, `almost`, `virtually`, `some`, `all`), שלילה, זמן הפועל ויחס של סיבה ותוצאה.',
          '**מתרגמים לעצמכם לעברית פשוטה,** במשפט אחד.',
          '**בודקים כל אפשרות מול כל רכיב בשלד.** ברגע שרכיב אחד לא מתאים, פוסלים ועוברים לאפשרות הבאה.',
          '**נשארו שתיים?** בחרו את זו ששומרת בדיוק על המידה ועל הזמן, ולא את זו שנשמעת דומה.'
        ]},
        {t:'h', text:'שבע המלכודות של מאל״ו'},
        {t:'table', head:['מלכודת','איך זה נראה'], rows:[
          ['היפוך סיבה ותוצאה','במקור הייצוא גרם להתאוששות. בתשובה ההתאוששות תגרום לייצוא.'],
          ['שינוי זמן','במקור משהו **כבר** הוכרז. בתשובה זה רק "הוצע" או "יוכרז".'],
          ['מידע שלא נאמר','התשובה מוסיפה סיבה, השוואה או טענה שלא מופיעות במקור.'],
          ['שינוי מידה','במקור `virtually alone` (כמעט היחידה). בתשובה "רק" או "תמיד".'],
          ['החלפת תפקידים','במקור A השפיע על B. בתשובה B השפיע על A, או שנושא אחר מבצע את הפעולה.'],
          ['מילה זהה, משמעות שונה','התשובה ממחזרת מילה מהמקור (`alone` ← `loneliness`) בהקשר אחר.'],
          ['משמעות אחרת של אותה מילה','`monument` כאתר מוגן, ובתשובה `monument` כאנדרטה.']
        ]},
        {t:'warn', text:'**משפט תאום:** אפשרות שחוזרת כמעט מילה במילה על המקור מעוררת חשד. בדרך כלל יש בה שינוי קטן אחד שהופך את המשמעות.'},
        {t:'h', text:'מילים קטנות שמשנות הכול'},
        {t:'table', head:['ביטוי','פירוש'], ltr:[0], rows:[
          ['not uncommon','נפוץ למדי (שלילה כפולה)'],
          ['hardly · scarcely · barely','כמעט לא'],
          ['few / a few','מעטים בלבד / כמה'],
          ['little / a little','מעט מאוד / קצת'],
          ['no longer','כבר לא (פעם כן)'],
          ['not until X did Y','רק ב־X קרה Y'],
          ['no sooner … than','מייד לאחר ש־'],
          ['virtually · practically','כמעט לגמרי'],
          ['largely · mostly','ברובו (לא כולו)'],
          ['merely · solely','רק, אך ורק'],
          ['to the detriment of','על חשבון, לרעת'],
          ['as many as','לא פחות מ־ (מספר גבוה במפתיע)']
        ]},
        {t:'example', en:'It was not until the invention of the printing press that books became affordable to ordinary people.', steps:[
          'השלד: ספרים הפכו לזולים רק אחרי המצאת הדפוס. לפני כן הם לא היו זולים.',
          'אפשרות נכונה: `Before the printing press was invented, ordinary people could not afford books.`',
          'מלכודת היפוך: `Books became cheap, which led to the invention of the printing press.`',
          'מלכודת מידע שלא נאמר: `The printing press was invented in order to make books cheaper.` המקור לא מדבר על מטרה.'
        ]},
        {t:'check', en:'Scarcely any of the original manuscripts survived the fire.', q:'מה המשמעות?', options:['Most of the manuscripts survived.','Almost none of the manuscripts survived.','The fire destroyed only a few manuscripts.','The manuscripts were damaged but survived.'], answer:1, why:'Scarcely any פירושו "כמעט אף אחד". שלוש האפשרויות האחרות הופכות את המשמעות.'},
        {t:'check', en:'The new policy benefited small farmers at the expense of large corporations.', q:'מה הכי קרוב במשמעות?', options:['Large corporations funded a policy designed to help small farmers.','Small farmers gained from the policy, while large corporations lost.','Both small farmers and large corporations profited.','The policy was expensive for small farmers.'], answer:1, why:'at the expense of פירושו "על חשבון": החקלאים הקטנים הרוויחו והתאגידים הפסידו. האפשרות הראשונה מוסיפה מידע שלא נאמר, שהתאגידים מימנו את המדיניות.'}
      ],
      sources:[NITE.guide]
    },
    {
      id:'reading', title:'הבנת הנקרא: 15 דקות, 5 שאלות', subtitle:'קוראים פעם אחת, מוצאים כל תשובה בקטע', minutes:16, group:'סוגי השאלות',
      drill:{label:'לבחור קטע ולתרגל', view:'reading'},
      sections:[
        {t:'p', text:'בבחינה יש **קטע אקדמי אחד** (כ־250–400 מילים בשלוש עד חמש פסקאות) וחמש שאלות. **השאלות מסודרות לפי סדר הופעת הנושאים בקטע.**'},
        {t:'h', text:'תוכנית ל־15 דקות'},
        {t:'table', head:['זמן','מה עושים'], rows:[
          ['0:00–1:00','מעיפים מבט בשאלות בלבד, בלי האפשרויות, כדי לדעת מה לחפש.'],
          ['1:00–6:00','קוראים את כל הקטע ברצף. אחרי כל פסקה רושמים בטיוטה 3–5 מילים בעברית: "פ1: בעיה. פ2: מחקר…". זו מפת הקטע.'],
          ['6:00–14:00','עונים לפי הסדר. לכל שאלה חוזרים **רק לפסקה הרלוונטית** (כ־1.5–2 דק׳ לשאלה).'],
          ['14:00–15:00','שאלת הרעיון המרכזי או הכותרת (אפשר להשאיר אותה לסוף) ובדיקה שכל השאלות מסומנות.']
        ]},
        {t:'h', text:'סוגי השאלות ואיפה התשובה'},
        {t:'table', head:['סוג','ניסוח אופייני','איך פותרים'], rows:[
          ['פרט','`According to paragraph 2, …`','משפט אחד בפסקה. מוצאים את הניסוח המקביל.'],
          ['הסקה','`It can be inferred from …`','מחברים שני משפטים. התשובה לא כתובה מילה במילה אבל חייבת לנבוע מהטקסט.'],
          ['מילה בהקשר','`"X" (paragraph 3) could be replaced by`','קוראים את המשפט כולו ומציבים כל אפשרות במקום המילה.'],
          ['הפניה','`"it" in paragraph 2 refers to`','בדרך כלל שם העצם האחרון שמתאים בגוף ובמספר, במשפט הקודם.'],
          ['מטרה','`The author mentions X in order to`','שואלים מה התפקיד של המשפט, לא מה הוא אומר.'],
          ['עמדה או טון','`The author\'s attitude is`','מחפשים מילים טעונות. רוב הכותבים מתונים, ולכן `objective` או `cautious` נפוצים.'],
          ['רעיון מרכזי או כותרת','`A good title …`, `mainly about`','התשובה צריכה לכסות את כל הקטע, לא להיות רחבה מדי ולא צרה מדי.']
        ]},
        {t:'h', text:'כך נראות תשובות שגויות'},
        {t:'list', items:[
          '**נכון אבל לא עונה:** הטענה נכונה לפי הקטע, אבל לא עונה על מה שנשאל.',
          '**מהפסקה הלא נכונה:** מידע אמיתי מחלק אחר של הקטע.',
          '**רחב מדי או צר מדי:** בשאלות כותרת ורעיון מרכזי.',
          '**קיצוני:** `always`, `never`, `the only`, `completely`, בזמן שהקטע זהיר יותר.',
          '**מחזור מילים:** התשובה מעתיקה מילים מהקטע ומשנה את הטענה.',
          '**לא נאמר:** הגיוני מבחינת ידע כללי, אבל לא מופיע בקטע.'
        ]},
        {t:'tip', text:'בממשק האמיתי מילים שהשאלה מפנה אליהן **מודגשות בקטע**, ואפשר להסתיר את השאלות כדי לקרוא בנוחות. בשאלות `EXCEPT` או `NOT`, קראו את המילה פעמיים: מחפשים את האפשרות השגויה.'},
        {t:'check', q:'בשאלת "A good title for the text" אחת האפשרויות מתארת בדיוק את הפסקה השלישית. מה הבעיה בה?', options:['אין בעיה, זו התשובה','היא צרה מדי, כי כותרת צריכה לכסות את כל הקטע','היא רחבה מדי','היא לא מופיעה בקטע'], answer:1, why:'כותרת טובה מתארת את כל הקטע. תשובה שמסכמת פסקה אחת צרה מדי.'}
      ],
      sources:[NITE.guide, NITE.tips]
    },
    {
      id:'vocabulary', title:'אוצר מילים: מה ללמוד ואיך', subtitle:'שיטת למידה, מילים מבלבלות, מילים עם כמה משמעויות', minutes:14, group:'מילים ודקדוק',
      drill:{label:'למרכז אוצר המילים', view:'vocabulary'},
      sections:[
        {t:'p', text:'**אין רשימת מילים רשמית לאמירנט.** אוצר המילים קובע את רוב הציון: הוא מכריע בהשלמת משפטים, מאפשר לזהות מילים נרדפות בניסוח מחדש ומאפשר לקרוא קטעים "שמכילים מילים רבות שאינן נפוצות", כלשון מאל״ו.'},
        {t:'h', text:'מה ללמוד, לפי סדר עדיפות'},
        {t:'list', ordered:true, items:[
          '**מילות קישור** (בשיעור הקודם). קבוצה קטנה שמחזירה הכי הרבה נקודות.',
          '**מילים אקדמיות שכיחות:** `assess`, `significant`, `derive`, `evident`, `undermine`… הן במאגר המילים של הקורס.',
          '**מילים "קשות" שמופיעות כאפשרויות:** `meticulous`, `detrimental`, `ubiquitous`, `alleviate`…',
          '**ביטויים ופעלים עם מילת יחס:** `account for`, `give rise to`, `rule out`, `at the expense of`.',
          '**מילים עם כמה משמעויות ומילים מבלבלות** (בטבלאות למטה).'
        ]},
        {t:'h', text:'איך לומדים כדי לזכור'},
        {t:'list', items:[
          '**10–15 מילים חדשות ביום, עם חזרה מרווחת.** כרטיסיות המילים כאן מתזמנות חזרה אוטומטית: "ידעתי" מרחיק את החזרה הבאה, ו"קשה לי" מחזיר את המילה מחר. 20 דקות ביום שוות יותר משעתיים פעם בשבוע.',
          '**לומדים מילה בתוך משפט** ולא כתרגום בודד. כל מילה במאגר מגיעה עם משפט דוגמה.',
          '**לומדים משפחות מילים:** `analyze`, `analysis`, `analytical`. בבחינה המילה מופיעה בצורות שונות.',
          '**מסמנים לכל מילה "+" או "−":** בהשלמת משפטים זה לעיתים מספיק כדי לפסול.',
          '**קוראים 15–20 דקות ביום** טקסט אנגלי אמיתי, כמו מאמרי מדע פופולרי או חדשות, ורושמים 3 מילים חדשות.',
          '**מחפשים מילים "בינלאומיות"** שדומות לעברית: `stress`, `audition`, `popular`, `ideology`.'
        ]},
        {t:'h', text:'זוגות מבלבלים'},
        {t:'table', head:['מילה','פירוש','מילה','פירוש'], ltr:[0,2], rows:[
          ['affect','להשפיע','effect','השפעה, תוצאה'],
          ['adapt','להסתגל','adopt','לאמץ'],
          ['imply','לרמוז','infer','להסיק'],
          ['precede','לקדום ל־','proceed','להמשיך'],
          ['principle','עיקרון','principal','עיקרי; מנהל'],
          ['economic','כלכלי','economical','חסכוני'],
          ['sensible','הגיוני, נבון','sensitive','רגיש'],
          ['eminent','בולט, דגול','imminent','קרוב לקרות'],
          ['complement','להשלים','compliment','מחמאה'],
          ['persecute','לרדוף','prosecute','להעמיד לדין'],
          ['credible','אמין','credulous','תמים, מאמין לכל דבר'],
          ['conscious','מודע','conscientious','מצפוני, חרוץ'],
          ['ensure','להבטיח','insure','לבטח'],
          ['elicit','לעורר, לשלוף','illicit','לא חוקי']
        ]},
        {t:'h', text:'מילה מוכרת, משמעות אקדמית'},
        {t:'table', head:['מילה','משמעות יומיומית','משמעות אקדמית נפוצה'], ltr:[0], rows:[
          ['argue','להתווכח','לטעון'],
          ['address','כתובת','לטפל בבעיה, לדון'],
          ['issue','גיליון','סוגיה; להנפיק'],
          ['maintain','לתחזק','לטעון בתוקף'],
          ['figure','מספר, דמות','אישיות; להסיק (figure out)'],
          ['account','חשבון','דיווח, תיאור; account for = להסביר'],
          ['yield','לוותר, לפנות דרך','להניב תוצאה או יבול'],
          ['novel','רומן','חדשני'],
          ['sound','צליל','תקין, מבוסס (`a sound argument`)'],
          ['subject to','נושא','כפוף ל־, חשוף ל־'],
          ['conduct','התנהגות','לבצע מחקר או ניסוי']
        ]},
        {t:'check', q:'במשפט "The author maintains that the theory is flawed", מה פירוש maintains?', options:['מתחזק','טוען בתוקף','מסתיר','מפריך'], answer:1, why:'בהקשר אקדמי maintain פירושו לטעון בתוקף.'}
      ],
      sources:[NITE.guide]
    },
    {
      id:'wordparts', title:'תחיליות, סיומות ושורשים', subtitle:'לפענח מילה שלא ראיתם', minutes:14, group:'מילים ודקדוק',
      drill:{label:'לתרגל יצירת מילים', practiceType:'wordFormation'},
      sections:[
        {t:'p', text:'כשנתקלים במילה לא מוכרת, אפשר לפרק אותה: **תחילית + שורש + סיומת**. למשל `ir + revers + ible` היא "לא ניתן להפיכה". זה כלי חזק לפסילה, והוא גם הבסיס לפרק יצירת מילה הניסיוני.'},
        {t:'h', text:'תחיליות'},
        {t:'table', head:['תחילית','משמעות','דוגמאות'], ltr:[0,2], rows:[
          ['un- · in- · im- · il- · ir- · non- · a-','לא, ההפך','unlikely, inaccurate, impartial, illegal, irrelevant, nonprofit, atypical'],
          ['dis- · de-','ביטול, היפוך, הסרה','disagree, discontinue, decrease, deforestation'],
          ['mis-','באופן שגוי','misinterpret, mislead'],
          ['re-','שוב, בחזרה','reconsider, restore'],
          ['pre- · fore- · ante-','לפני','predict, foresee, antecedent'],
          ['post-','אחרי','postpone, postwar'],
          ['over- · under-','יותר מדי / פחות מדי','overestimate, underestimate'],
          ['inter- · intra-','בין / בתוך','international, intravenous'],
          ['sub- · super-','מתחת / מעל','subconscious, supervise'],
          ['trans-','מעבר, דרך','transform, transmit'],
          ['co- · com- · con-','יחד','cooperate, combine, consensus'],
          ['anti- · counter-','נגד','antibiotic, counteract'],
          ['bene- · mal-','טוב / רע','beneficial, malfunction'],
          ['uni- · mono- · bi- · multi- · poly-','אחד, שניים, הרבה','uniform, monotonous, bilingual, multiple, polygon']
        ]},
        {t:'warn', text:'לא כל `in-` מסמן שלילה. `invaluable` פירושו **יקר מפז**, ו־`inflammable` פירושו **דליק**. אם הפירוק סותר את המשפט, ההקשר קובע.'},
        {t:'h', text:'סיומות שקובעות חלק דיבר'},
        {t:'table', head:['חלק דיבר','סיומות','דוגמאות'], ltr:[1,2], rows:[
          ['שם עצם (מושג)','-tion -sion -ment -ness -ity -ance -ence -ism -hood -ship','reduction, decision, development, awareness, scarcity, reliance, existence, realism, childhood, hardship'],
          ['שם עצם (אדם)','-er -or -ist -ant -ian','researcher, investor, economist, participant, historian'],
          ['שם תואר','-able -ible -al -ful -less -ous -ive -ic -ant -ent','reliable, visible, crucial, harmful, careless, hazardous, effective, scientific, abundant, evident'],
          ['פועל','-ize -ise -ify -en -ate','minimize, clarify, strengthen, activate'],
          ['תואר הפועל','-ly -ily -ally','rapidly, easily, dramatically']
        ]},
        {t:'h', text:'שורשים לטיניים ויווניים שימושיים'},
        {t:'table', head:['שורש','משמעות','דוגמאות'], ltr:[0,2], rows:[
          ['spect','לראות','inspect, perspective, spectator'],
          ['dict','לומר','predict, contradict, verdict'],
          ['duc · duct','להוביל','reduce, conduct, induce'],
          ['ject','לזרוק','reject, project, inject'],
          ['mit · mis','לשלוח','transmit, emit, mission'],
          ['port','לשאת','transport, export, portable'],
          ['scrib · script','לכתוב','describe, prescribe, manuscript'],
          ['struct','לבנות','construct, infrastructure'],
          ['tract','למשוך','attract, extract, distract'],
          ['vert · vers','לסובב','convert, reverse, diverse'],
          ['cede · ceed · cess','ללכת, לעבור','precede, exceed, access'],
          ['chron','זמן','chronic, chronological'],
          ['graph','לכתוב, לשרטט','biography, graphic'],
          ['voc · vok','קול, לקרוא','vocal, provoke, advocate'],
          ['fer','לשאת, להביא','transfer, infer, fertile'],
          ['pend','לתלות, לשקול','depend, suspend, pending']
        ]},
        {t:'check', q:'מה כנראה פירוש המילה "irreversible"?', options:['הפיך בקלות','לא ניתן להפיכה','חוזר על עצמו','לא רלוונטי'], answer:1, why:'ir (לא) + revers (להפוך) + ible (ניתן) = לא ניתן להפוך.'}
      ],
      sources:[NITE.wordFormation]
    },
    {
      id:'grammar', title:'דקדוק שחוזר בבחינה', subtitle:'מה צריך כדי לפתור, לא שיעור דקדוק מלא', minutes:15, group:'מילים ודקדוק',
      drill:{label:'לתרגל דקדוק בהקשר', practiceType:'grammar'},
      sections:[
        {t:'p', text:'הדקדוק לא נבחן ישירות בששת הפרקים העיקריים, אבל הוא עוזר להבין משפטים מורכבים בניסוח מחדש. הוא נבחן ישירות בפרק הניסיוני "דקדוק בהקשר", שבו אפשרויות התשובה הן צירופים של כמה מילים ורק אחד מהם תקין.'},
        {t:'table', head:['נושא','מה לזכור','דוגמה'], ltr:[2], rows:[
          ['זמנים וסמני זמן','`since` / `for` → present perfect. `ago` / `in 1990` → past simple. `by the time` → past perfect.','The lab has operated since 2010.'],
          ['סביל','be + V3. מי שמבצע את הפעולה מופיע אחרי `by`.','The samples were analyzed by an independent team.'],
          ['מודאלי + סביל','modal + be + V3','Without evidence, no one can be convicted.'],
          ['תנאי','`if` + present → `will`. `if` + past → `would`. `if` + past perfect → `would have`.','If they had tested it, they would have found the flaw.'],
          ['פסוקית זיקה','`who` לאנשים, `which` / `that` לדברים, `whose` לשייכות, `where` למקום.','Researchers whose work was cited…'],
          ['שם פועל או מקור','`avoid`, `enjoy`, `consider` → ‎-ing. `decide`, `plan`, `refuse` → to + V. אחרי מילת יחס → ‎-ing.','She refused to sign. / After signing…'],
          ['התאם נושא ופועל','`each`, `every`, `neither`, `the number of` → יחיד. `a number of` → רבים.','The number of cases is rising.'],
          ['השוואה','`as … as`, `more … than`, `three times as many … as`','three times as many cases as last year'],
          ['מבנה מקביל','רכיבים ברשימה באותה צורה דקדוקית','to collect, to analyze, and to publish'],
          ['היפוך','`Not only did…`, `Rarely have…`, `Only after X did…`, `Hardly had… when`','Only after the war did trade recover.'],
          ['כוונה עתידית','`be to` + פועל = "אמורים ל־"','…if they are to succeed']
        ]},
        {t:'check', en:'Only after the data had been checked ______ the results.', q:'מה משלים נכון?', options:['the team published','did the team publish','the team has published','publishing the team'], answer:1, why:'משפט שמתחיל ב־Only after דורש היפוך של עזר ונושא: did the team publish.'},
        {t:'check', en:'The number of applicants ______ increased sharply this year.', q:'מה נכון?', options:['have','has','are','were'], answer:1, why:'The number of הוא נושא ביחיד, ולכן has. בצירוף A number of הפועל היה ברבים.'}
      ],
      sources:[NITE.grammar]
    },
    {
      id:'experimental', title:'הפרקים הניסיוניים: יצירת מילה, דקדוק והאזנה', subtitle:'עד 2 נקודות בונוס, והבסיס לבחינה של 2027', minutes:12, group:'פרקים ניסיוניים',
      drill:{label:'לתרגל יצירת מילה בהקלדה', practiceType:'wordFormation'},
      sections:[
        {t:'p', text:'בסוף הבחינה תקבלו **שני פרקים מארבעה סוגים**, ולפעמים שניים מאותו סוג, **או** מטלת כתיבה אחת. אי אפשר לבחור. טעות בהם לא פוגעת בציון, ותשובה נכונה יכולה להוסיף עד 2 נקודות. אלה גם סוגי השאלות שצפויים להפוך לחלק קבוע מהבחינה החל מ־2027.'},
        {t:'table', head:['סוג','מבנה','זמן'], rows:[
          ['שאלות על הרצאה או שיחה','3 קטעי שמע (כ־30, 60 ו־90 שניות) עם 1, 2 ו־2 שאלות','7 דק׳'],
          ['השלמת קטע שמע','4 קטעים של כ־20 שניות. הקטע נקטע באמצע משפט ובוחרים את ההמשך','4 דק׳'],
          ['דקדוק בהקשר','4 שאלות. משלימים חלק חסר של כמה מילים','4 דק׳'],
          ['יצירת מילה','4 שאלות. **מקלידים** מילה שנוצרת ממילת בסיס','3 דק׳'],
          ['מטלת כתיבה','חיבור של 90–120 מילים','12 דק׳']
        ]},
        {t:'h', text:'יצירת מילה: הכללים הרשמיים'},
        {t:'list', items:[
          'מקלידים **מילה אחת**, באותיות בלבד, בלי מקף, גרש או רווח.',
          '**חייבים לשנות** את מילת הבסיס, גם אם רק באות אחת. מילה נרדפת שאינה נגזרת מהבסיס לא מתקבלת (speaks במקום talks).',
          'הכתיב חייב להיות נכון. כתיב אמריקאי וכתיב בריטי מתקבלים שניהם. אין ניקוד חלקי.',
          'מילה בתחילת משפט נכתבת **באות גדולה**. מילה שכתובה כולה באותיות גדולות לא מתקבלת.',
          'לפעמים יש יותר מתשובה נכונה אחת. כותבים אחת בלבד.',
          'בודקים זמן, סביל, יחיד או רבים, וחלק דיבר. לפעמים צריך גם תחילית וגם סיומת: `able` ← `unavoidable`.'
        ]},
        {t:'h', text:'האזנה: מה כדאי לדעת'},
        {t:'list', items:[
          'אפשר להאזין שוב כמה פעמים שרוצים, אבל הזמן משותף לכל הקטעים בפרק ולא מספיק להאזנה כפולה לכולם.',
          'קראו קודם את **משפט ההקשר** שמעל האיור, כי הוא אומר מה הנושא. האיור עצמו לא מכיל תשובות.',
          'בהשלמת קטע שמע, הקשיבו במיוחד **לסוף** הקטע ולמילות הקישור (`but`, `because`, `however`): הן קובעות את כיוון ההמשך.',
          'רשמו מילות מפתח בדף הטיוטה תוך כדי האזנה. אפשר להסתיר את השאלות בזמן ההאזנה (Hide).'
        ]},
        {t:'tip', text:'בלשונית "תרגול" יש תרגילי האזנה שמוקראים בקול על ידי הדפדפן, כולל השלמת קטע שמע ושאלות על הרצאה או שיחה. התמליל נחשף רק אחרי שעונים.'},
        {t:'check', q:'בשאלת יצירת מילה מילת הבסיס היא "decide" והמשפט הוא "The committee reached a final ______." מה מקלידים?', options:['decide','decision','choice','Decision'], answer:1, why:'נדרש שם עצם אחרי final: decision. choice היא מילה נרדפת שלא נגזרת מהבסיס, ולכן לא מתקבלת. אות גדולה רק בתחילת משפט.'}
      ],
      sources:[NITE.tips, NITE.wordFormation, NITE.grammar, NITE.listening, NITE.lecture]
    },
    {
      id:'writing', title:'מטלת הכתיבה: 90–120 מילים ב־12 דקות', subtitle:'תבנית, ביטויים שימושיים ורשימת בדיקה', minutes:14, group:'פרקים ניסיוניים',
      drill:{label:'לכתוב עכשיו בלשונית התרגול', practiceType:'writing'},
      sections:[
        {t:'p', text:'החיבור נבדק בשני ממדים: **תוכן וארגון** (התייחסות לנושא, רצף הגיוני ומילות קישור) ו**עושר ודיוק לשוני** (אוצר מילים במשלב גבוה, מבנים מורכבים, דקדוק, איות, פיסוק ואותיות גדולות). מונה המילים במסך אדום מתחת ל־90 ומעל 120 מילים, וירוק בטווח.'},
        {t:'h', text:'תוכנית ל־12 דקות'},
        {t:'table', head:['זמן','שלב'], rows:[
          ['0–2','קוראים את הנושא, בוחרים עמדה אחת ורושמים בטיוטה שתי סיבות ודוגמה.'],
          ['2–10','כותבים לפי התבנית. 5–7 משפטים, פסקה אחת או שתיים.'],
          ['10–12','בודקים לפי הרשימה ומוודאים שמונה המילים ירוק.']
        ]},
        {t:'h', text:'התבנית'},
        {t:'list', ordered:true, items:[
          '**משפט עמדה:** `In my opinion, governments should… because…`',
          '**סיבה ראשונה עם הסבר:** `First, … This means that…`',
          '**סיבה שנייה עם דוגמה:** `Moreover, … For example, …`',
          '**הסתייגות קצרה** (אופציונלי, אבל מראה עושר): `Although some people argue that…, …`',
          '**סיכום:** `Therefore, I believe that…`'
        ]},
        {t:'h', text:'ביטויים שמעלים את הרמה'},
        {t:'table', head:['במקום','כתבו'], ltr:[0,1], rows:[
          ['very important','crucial · essential · vital'],
          ['very big','enormous · substantial · considerable'],
          ['good for','beneficial to · advantageous for'],
          ['bad for','harmful to · detrimental to'],
          ['I think','I believe · In my view · I am convinced that'],
          ['also','moreover · furthermore · in addition'],
          ['but','however · nevertheless · on the other hand'],
          ['so','therefore · as a result · consequently'],
          ['a lot of','numerous · a great deal of · a wide range of']
        ]},
        {t:'h', text:'רשימת בדיקה: הטעויות הנפוצות של דוברי עברית'},
        {t:'list', items:[
          '`I` תמיד באות גדולה, וכל משפט מתחיל באות גדולה.',
          'תווית יידוע: `a expert` ← `an expert`, `I was child` ← `I was a child`.',
          'פועל ביחיד בגוף שלישי: `He work` ← `He works`. וגם `people are` ולא `people is`.',
          'סדר מילים: `enough important` ← `important enough`.',
          'לא מכפילים נושא: `Most people they…` ← `Most people…`.',
          'כתיב של מילים נפוצות: `necessary`, `environment`, `government`, `successful`, `believe`, `receive`.',
          'משפטים ארוכים מדי: עדיף לחלק בנקודה ולחבר במילת קישור.'
        ]},
        {t:'note', text:'הבדיקה בלשונית התרגול היא בדיקה מבנית בלבד: אורך, משפטים, מילות קישור, אותיות גדולות ו־i קטנה. היא לא מחליפה בדיקת דקדוק של מורה.'}
      ],
      sources:[NITE.writing]
    },
    {
      id:'examday', title:'השבוע האחרון ויום הבחינה', subtitle:'להגיע מוכנים ורגועים', minutes:8, group:'לקראת הבחינה',
      drill:{label:'לתוכנית ההכנה', view:'plan'},
      sections:[
        {t:'h', text:'כמה זמן להתכונן'},
        {t:'table', head:['פער מהיעד','זמן הכנה משוער'], rows:[
          ['רמה אחת, קרוב לפטור','3–5 שבועות'],
          ['שתי רמות','2–3 חודשים'],
          ['שלוש רמות ויותר','4–6 חודשים ויותר']
        ]},
        {t:'note', text:'אלה הערכות של מורים ואתרי הכנה, לא נתון רשמי. מה שקובע הוא רציפות: שעה ממוקדת ביום עדיפה על שלוש שעות מפוזרות.'},
        {t:'h', text:'השבוע האחרון'},
        {t:'list', items:[
          'לא מוסיפים חומר חדש. חוזרים על מילים שסומנו "קשה לי" ועל שאלות שטעיתם בהן.',
          'סימולציה מלאה אחרונה **לפחות 3 ימים לפני** הבחינה.',
          'יומיים לפני מפסיקים ללמוד מילים חדשות.',
          'עוברים על שלוש בחינות ההתנסות של מאל״ו כדי להכיר את הממשק.'
        ]},
        {t:'h', text:'ביום הבחינה'},
        {t:'list', items:[
          'תעודה מזהה בתוקף, עיפרון ומחק. אפשר להביא אטמי אוזניים ובגדים בשכבות.',
          'מגיעים 20 דקות לפני. אחרי איחור של 15 דקות לא נכנסים.',
          'בכל פרק: עונים על הכול, מסמנים בנעץ ומשתמשים בזמן שנשאר לבדיקה.',
          'פרק קשה? נושמים. זה כנראה סימן שהתקדמתם.',
          'אם המחשב נתקע, מצביעים ומחכים לבוחן. תוכנת התאוששות מחזירה לתחילת החלק.'
        ]},
        {t:'h', text:'אחרי הבחינה'},
        {t:'list', items:[
          'הציון מופיע במסך בסוף הבחינה, ומאושר באזור האישי בתוך כ־10 ימים.',
          'רוצים לשפר? אפשר להיבחן שוב אחרי 35 יום לפחות. המוסד קובע איזה ציון קובע: האחרון, הגבוה או אחר.'
        ]}
      ],
      sources:[NITE.faq, NITE.tips, NITE.practice]
    }
  ];

  window.AMIRNET_COURSE = {
    updated:'2026-12-09',
    lessons:lessons,
    officialLinks:[NITE.practice, NITE.tips, NITE.faq]
  };
}());
