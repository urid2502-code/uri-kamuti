(function () {
  'use strict';
  var content = window.AMIRNET_CONTENT;
  var course = window.AMIRNET_COURSE;
  var courseLessons = course && Array.isArray(course.lessons) ? course.lessons : [];
  var fixedSims = Array.isArray(window.AMIRNET_SIMS) ? window.AMIRNET_SIMS : [];
  var simReserved = {};
  fixedSims.forEach(function (sim) {
    sim.sections.forEach(function (sec) {
      if (sec.experimental) return;
      Object.keys(sec.variants || {}).forEach(function (lv) { sec.variants[lv].forEach(function (id) { simReserved[id] = 1; }); });
    });
  });
  var wiktionary = window.AMIRNET_WIKTIONARY;
  var wiktionaryEntries = wiktionary && Array.isArray(wiktionary.entries) ? wiktionary.entries : [];
  // English and quantitative are two channels of the same Google account: progress is stored per account (like uri-kamuti:v2:<uid>)
  var accountId = (function () { try { return localStorage.getItem('uriq:uid') || ''; } catch (e) { return ''; } }());
  var authConfig = window.URIQ_CONFIG || {};
  var signInRequired = !!(authConfig.supabaseUrl && authConfig.supabaseAnonKey) && !accountId;
  var storageKey = 'uri-learning:amirnet:v1' + (accountId ? ':' + accountId : '');
  var skills = ['vocabulary', 'sentence', 'restatement', 'reading', 'grammar'];
  var skillNames = {
    vocabulary: 'אוצר מילים',
    sentence: 'השלמת משפטים',
    restatement: 'ניסוח מחדש',
    reading: 'הבנת הנקרא',
    grammar: 'דקדוק בהקשר',
    wordFormation: 'יצירת מילה',
    listening: 'הבנת הנשמע'
  };
  var levels = ['מתחיל', 'יסודי', 'בינוני', 'בינוני-גבוה', 'מתקדם', 'מומחה'];
  var levelNames = {1:'מתחיל',2:'יסודי',3:'בינוני',4:'בינוני-גבוה',5:'מתקדם',6:'מומחה'};
  var defaults = {
    schema: 1,
    profile: {},
    placement: null,
    placementSession: null,
    placementAttempts: [],
    wordProgress: {},
    history: [],
    simulations: [],
    plan: {completed:{},startDate:'',examDate:'',minutes:45,done:{}},
    activityDays: {},
    writingDraft: '',
    course: {completed:{},checks:{}},
    ability: {}
  };
  var root = document.getElementById('view-content');
  var gate = document.getElementById('placement-gate');
  var testScreen = document.getElementById('placement-test');
  var reportScreen = document.getElementById('placement-report');
  var appScreen = document.getElementById('learning-app');
  var notice = document.getElementById('storage-message');
  var landingScreen = document.getElementById('english-landing');
  var landingDetails = document.getElementById('english-details');
  var landingEnter = document.getElementById('english-enter');
  var state = readState();
  var currentView = 'dashboard';
  var vocabFilters = {};
  var planEditing = false;
  var cardSkip = [];
  var cardIndex = 0;
  var cardQueue = [];
  var forcedCardId = '';
  var cardRevealed = false;
  // words answered "don't know" come back after a few cards in the same round
  var cardAgain = [];
  function cardTick() {
    cardAgain.forEach(function (x) { x.wait--; });
    var back = cardAgain.filter(function (x) { return x.wait <= 0; })[0];
    if (back) {
      cardAgain = cardAgain.filter(function (x) { return x !== back; });
      cardSkip = cardSkip.filter(function (id) { return id !== back.id; });
      forcedCardId = back.id;
    }
  }
  var dictionaryIndex = Math.max(0, wiktionaryEntries.findIndex(function (entry) {
    return entry.term === state.dictionaryCardTerm;
  }));
  var dictionaryRevealed = false;
  var practiceType = 'mixed';
  var readingPassageId = '';
  var vocabMode = 'en-he';
  var activePractice = null;
  var practiceSeen = {};
  var activeLessonId = '';
  var paceTimer = null;
  var audioToken = 0;
  var simTimer = null;
  var activeSimQuestion = 0;

  if (!content || !Array.isArray(content.questions) || !Array.isArray(content.words)) {
    showNotice('לא ניתן לטעון את תוכן התרגול. רעננו את העמוד; אם הבעיה נמשכת, בדקו ש־data/amirnet-content.js נטען.');
    gate.hidden = false;
    document.getElementById('placement-start').disabled = true;
    return;
  }
  if (!wiktionaryEntries.length) {
    showNotice('מילון העזר לא נטען. אפשר להמשיך בתרגול המקורי, אך חיפוש Wiktionary לא יהיה זמין.');
  }
  (function fillLandingFacts() {
    var facts = {
      lessons: courseLessons.length + (course && Array.isArray(course.daily) ? course.daily.length : 0),
      sims: fixedSims.length,
      words: content.words.length,
      questions: content.questions.length
    };
    Array.prototype.forEach.call(document.querySelectorAll('[data-fact]'), function (el) {
      var n = facts[el.dataset.fact];
      if (n) el.textContent = n.toLocaleString('he-IL');
    });
  }());

  function readState() {
    try {
      var saved = localStorage.getItem(storageKey);
      if (!saved) return clone(defaults);
      var parsed = JSON.parse(saved);
      if (!parsed || parsed.schema !== defaults.schema) {
        showNotice('נמצאו נתוני למידה בגרסה לא מוכרת. ההתקדמות הקודמת נשמרה בדפדפן, אך אינה נטענת בגרסה זו.');
        return clone(defaults);
      }
      var loaded = Object.assign(clone(defaults),parsed);
      loaded.profile = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : {};
      loaded.placementAttempts = Array.isArray(parsed.placementAttempts) ? parsed.placementAttempts : [];
      loaded.wordProgress = parsed.wordProgress && typeof parsed.wordProgress === 'object' ? parsed.wordProgress : {};
      loaded.history = Array.isArray(parsed.history) ? parsed.history : [];
      loaded.simDeleted = parsed.simDeleted && typeof parsed.simDeleted === 'object' ? parsed.simDeleted : {};
      loaded.simulations = (Array.isArray(parsed.simulations) ? parsed.simulations : []).filter(function (r) { return !loaded.simDeleted[simKey(r)]; });
      loaded.activityDays = parsed.activityDays && typeof parsed.activityDays === 'object' ? parsed.activityDays : {};
      loaded.plan = Object.assign(clone(defaults.plan),parsed.plan || {});
      loaded.plan.completed = parsed.plan && parsed.plan.completed && typeof parsed.plan.completed === 'object' ? parsed.plan.completed : {};
      loaded.plan.done = parsed.plan && parsed.plan.done && typeof parsed.plan.done === 'object' ? parsed.plan.done : {};
      if (!parsed.plan || !parsed.plan.examDate) loaded.plan.startDate = '';
      var savedCourse = parsed.course && typeof parsed.course === 'object' ? parsed.course : {};
      loaded.course = {
        completed:savedCourse.completed && typeof savedCourse.completed === 'object' ? savedCourse.completed : {},
        checks:savedCourse.checks && typeof savedCourse.checks === 'object' ? savedCourse.checks : {}
      };
      loaded.ability = parsed.ability && typeof parsed.ability === 'object' ? parsed.ability : {};
      return loaded;
    } catch (error) {
      showNotice('לא ניתן לקרוא את ההתקדמות השמורה בדפדפן. אפשר להמשיך, אך ייתכן שהמידע לא יישמר.');
      return clone(defaults);
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function saveState() {
    try {
      state.savedAt = Date.now();
      localStorage.setItem(storageKey, JSON.stringify(state));
      try { window.dispatchEvent(new CustomEvent('uriq:save')); } catch (e) {}
      return true;
    } catch (error) {
      showNotice('שמירת ההתקדמות נכשלה. בדקו שמקום האחסון בדפדפן זמין ונסו שוב.');
      return false;
    }
  }

  // A short message bar: green for good news (✓), red otherwise; it closes by itself after a few seconds.
  var noticeTimer = 0;
  if (notice) notice.addEventListener('click', function () { notice.hidden = true; });   // a tap closes it at once
  function showNotice(message) {
    notice.textContent = message;
    notice.classList.toggle('ok', /^\s*(✓|🎉|🎁)/.test(String(message)));
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { notice.hidden = true; }, /^\s*✓/.test(String(message)) ? 3500 : 6000);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }

  var PRACTICE_TYPES = [
    {id:'sentence', en:'Sentence Completion', he:'השלמת משפטים', icon:'<svg viewBox="0 0 24 24"><path d="M3 7h6M15 7h6M3 12h18M3 17h9"/><path d="M10.5 4.5h3M12 4.5v5"/></svg>', color:'violet', skill:'sentence', ptype:'sentence', set:4, minutes:4, match:function (q) { return q.type === 'sentence'; }},
    {id:'restatement', en:'Restatements', he:'ניסוח מחדש', icon:'<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>', color:'teal', skill:'restatement', ptype:'restatement', set:3, minutes:6, match:function (q) { return q.type === 'restatement'; }},
    {id:'grammar', en:'Grammar in Context', he:'דקדוק בהקשר', icon:'<svg viewBox="0 0 24 24"><path d="M3 18 7.5 6 12 18M4.7 14h5.6M15 12.5a3 3 0 1 1 0 4.5V10"/></svg>', color:'green', skill:'grammar', ptype:'grammar', set:4, minutes:4, match:function (q) { return q.type === 'grammar'; }},
    {id:'reading', en:'Text and Questions', he:'קטע ושאלות', icon:'<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>', color:'pink', skill:'reading', ptype:'reading', set:5, minutes:15, match:function (q) { return q.type === 'reading'; }},
    {id:'lecture', en:'Listening Comprehension', he:'הרצאה ושיחה', icon:'<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>', color:'blue', skill:'listening', ptype:'listening', format:'lecture', set:5, minutes:7, match:function (q) { return q.type === 'listening' && q.format === 'lecture'; }},
    {id:'wordFormation', en:'Word Formation', he:'יצירת מילה', icon:'<svg viewBox="0 0 24 24"><rect x="3" y="7" width="6" height="10" rx="1.5"/><rect x="11" y="7" width="4" height="10" rx="1.5"/><path d="M18 7v10M18 12h3"/></svg>', color:'orange', skill:'wordFormation', ptype:'wordFormation', set:4, minutes:3, match:function (q) { return q.type === 'wordFormation'; }},
    {id:'essay', en:'Essay', he:'מטלת כתיבה', icon:'<svg viewBox="0 0 24 24"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></svg>', color:'slate', skill:'writing', writing:true, set:1, minutes:12, match:function () { return false; }},
    {id:'continuation', en:'Listening Text Continuation', he:'השלמת קטע שמע', icon:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/></svg>', color:'lime', skill:'listening', ptype:'listening', format:'continuation', set:4, minutes:4, match:function (q) { return q.type === 'listening' && q.format === 'continuation'; }}
  ];
  var practiceCfg = {type:'sentence', mode:'new', level:0, reveal:'each', timed:false};
  var practiceLevel = 0;
  var practiceFormat = '';
  var practiceTimed = false;
  var practiceMistakeType = '';

  function practiceTypeById(id) {
    return PRACTICE_TYPES.filter(function (t) { return t.id === id; })[0] || PRACTICE_TYPES[0];
  }

  // "Reset history" for one question type: older attempts of that type stop counting as seen or as mistakes.
  function resetHides(q, at) {
    var resets = state.practiceReset;
    if (!resets || !q) return false;
    return PRACTICE_TYPES.some(function (t) { return resets[t.id] && (at || 0) < resets[t.id] && t.match(q); });
  }

  function richText(value) {
    return esc(value)
      .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
      .replace(/`([^`]+)`/g,'<bdi class="en-inline" dir="ltr">$1</bdi>');
  }

  function isTyped(q) {
    return !!q && q.input === 'text' && Array.isArray(q.accepted);
  }

  function typedResult(q, value) {
    var answer = String(value || '').trim();
    if (!answer) return 'wrong';
    if (q.accepted.indexOf(answer) !== -1) return 'correct';
    var lower = answer.toLowerCase();
    return q.accepted.some(function (item) { return item.toLowerCase() === lower; }) ? 'case' : 'wrong';
  }

  function audioTurns(q) {
    if (!q) return [];
    if (Array.isArray(q.speakers) && q.speakers.length) return q.speakers;
    if (q.type === 'listening' && q.passage) return [{voice:'female',text:q.passage.replace(/^[“"]|[”"]$/g,'')}];
    return [];
  }

  function speechAvailable() {
    return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  function pickVoice(kind) {
    var voices = window.speechSynthesis.getVoices().filter(function (voice) { return /^en[-_]/i.test(voice.lang); });
    if (!voices.length) return null;
    var pattern = kind === 'male' ? /(male|david|mark|guy|daniel|george|ryan|christopher|eric)/i : /(female|zira|aria|jenny|samantha|susan|hazel|libby|sonia|michelle)/i;
    var match = voices.filter(function (voice) { return pattern.test(voice.name) && !(kind === 'male' && /female/i.test(voice.name)); })[0];
    if (match) return match;
    return voices[kind === 'male' && voices.length > 1 ? 1 : 0];
  }

  function playTone() {
    try {
      var Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      var ctx = new Context();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
      osc.onended = function () { ctx.close(); };
    } catch (error) { /* audio cue is optional */ }
  }

  function stopAudio() {
    audioToken++;
    if (speechAvailable()) window.speechSynthesis.cancel();
    document.querySelectorAll('[data-audio-status]').forEach(function (node) { node.textContent = ''; });
  }

  function playQuestionAudio(q) {
    var turns = audioTurns(q);
    if (!turns.length) return;
    if (!speechAvailable()) {
      showNotice('הדפדפן הזה אינו תומך בהקראה. נסו בכרום או באדג׳ במחשב.');
      return;
    }
    stopAudio();
    var token = audioToken;
    var status = document.querySelector('[data-audio-status]');
    if (status) status.textContent = 'מנגן…';
    var index = 0;
    function next() {
      if (token !== audioToken) return;
      if (index >= turns.length) {
        if (q.format === 'continuation') playTone();
        var done = document.querySelector('[data-audio-status]');
        if (done) done.textContent = 'ההקלטה הסתיימה. אפשר להשמיע שוב.';
        return;
      }
      var turn = turns[index++];
      var utterance = new SpeechSynthesisUtterance(turn.text);
      utterance.lang = 'en-US';
      utterance.rate = 0.95;
      utterance.pitch = turn.voice === 'male' ? 0.85 : 1.1;
      var voice = pickVoice(turn.voice);
      if (voice) utterance.voice = voice;
      utterance.onend = next;
      utterance.onerror = next;
      window.speechSynthesis.speak(utterance);
    }
    next();
  }

  function audioMarkup(q, showTranscript) {
    var turns = audioTurns(q);
    var transcript = showTranscript ? '<details class="transcript"><summary>תמליל</summary><div class="question-passage">' + turns.map(function (turn) {
      return '<p>' + (turns.length > 1 ? '<b>' + (turn.voice === 'male' ? 'Man' : 'Woman') + ':</b> ' : '') + esc(turn.text) + '</p>';
    }).join('') + '</div></details>' : '';
    return '<div class="audio-box">' + (q.context ? '<p class="audio-context english-text">' + esc(q.context) + '</p>' : '') +
      '<div class="audio-controls"><button class="button primary" type="button" data-action="play-audio" data-qid="' + esc(q.id) + '">▶ השמעה</button>' +
      '<button class="button secondary" type="button" data-action="stop-audio">עצירה</button><span class="muted small" data-audio-status aria-live="polite"></span></div>' +
      '<p class="muted small">ההקראה נעשית בקול ממוחשב של הדפדפן. אין הגבלה על מספר ההשמעות, אבל בבחינה הזמן משותף לכל הקטעים.</p>' + transcript + '</div>';
  }

  function promptMarkup(q) {
    var lead = '';
    if (q.type === 'restatement' && !/choose|equivalent|same meaning/i.test(q.prompt)) {
      lead = '<p class="muted small">בחרו את המשפט הקרוב ביותר במשמעותו למשפט הבא:</p>';
    }
    if (isTyped(q)) {
      lead = '<p class="muted small">כתבו מילה אחת שנוצרת ממילת הבסיס <bdi class="base-word" dir="ltr">' + esc(q.base) + '</bdi> ומשלימה את המשפט. באותיות בלבד, ובאות גדולה אם המילה פותחת את המשפט.</p>';
    }
    return lead + '<p class="question-prompt english-text">' + esc(q.prompt) + '</p>';
  }

  // Reading questions show the passage beside the question (like the exam screen), paragraphs numbered.
  function passageParagraphs(text) {
    return String(text || '').split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean).map(function (part, i, all) {
      return '<p>' + (all.length > 1 ? '<span class="rc-pn" aria-label="פסקה ' + (i + 1) + '">' + (i + 1) + '</span>' : '') + esc(part) + '</p>';
    }).join('');
  }

  function readingSplit(q, questionHtml) {
    return '<div class="rc-split"><div class="rc-passage english-text" dir="ltr" lang="en" tabindex="0" aria-label="קטע הקריאה">' + passageParagraphs(q.passage) + '</div>' +
      '<div class="rc-q">' + questionHtml + '</div></div>';
  }

  var HINTS = {
    sentence: {
      connector:'החסר הוא מילת קישור. סמנו + או − לכל חלק במשפט: כיוון זהה פירושו תוספת או סיבה, וכיוון הפוך פירושו ניגוד.',
      phrase:'החסר הוא חלק מצירוף קבוע. בדקו איזו מילה מתחברת באנגלית למילים שלפני החלל ואחריו.',
      vocabulary:'מצאו את הרמז במשפט: ניגוד, סיבה, דוגמה אחרי נקודה־פסיק או הגדרה אחרי מקף. נחשו מילה משלכם בעברית ואז השוו לאפשרויות.'
    },
    restatement:'פרקו את המשפט לשלד: מי עשה מה, למי, מתי ובאיזו מידה. אפשרות שמשנה אחד מהרכיבים נפסלת.',
    reading:'השאלות מסודרות לפי סדר הקטע. חזרו לפסקה שהשאלה מפנה אליה וחפשו ניסוח מקביל, לא מילים זהות.',
    grammar:'בדקו קודם את המבנה: זמן הפועל, סביל או פעיל, והתאמה בין הנושא לפועל.',
    wordFormation:'קבעו איזה חלק דיבר חסר (שם עצם, תואר, פועל או תואר הפועל) ובאיזה זמן או מספר.',
    vocabulary:'פרקו את המילה לתחילית, שורש וסיומת, ושאלו את עצמכם אם המשמעות חיובית או שלילית.',
    listening:'הקשיבו למילת הקישור האחרונה לפני העצירה: היא קובעת את כיוון ההמשך.'
  };

  function hintText(q) {
    var h = HINTS[q.type] || HINTS[q.skill] || '';
    return typeof h === 'object' ? (h[q.category] || h.vocabulary) : h;
  }

  function trapsMarkup(q) {
    if (!Array.isArray(q.traps) || q.traps.length !== q.options.length) return '';
    return '<ul class="trap-list">' + q.options.map(function (option,index) {
      var isAnswer = index === q.answer;
      return '<li class="' + (isAnswer ? 'is-answer' : '') + '"><b>' + (index + 1) + '</b> ' + (isAnswer ? 'התשובה הנכונה' : esc(q.traps[index])) + '</li>';
    }).join('') + '</ul>';
  }

  // ---- Answer feedback: one tidy box, the right option marked, English kept left-to-right ----
  var glossIndex = null;
  // Finds a word in the bank (or, failing that, in the Wiktionary list), trying common English endings.
  // Returns {id, word, gloss, bank} or null.
  function lookupWord(text) {
    if (!glossIndex) {
      glossIndex = {};
      content.words.forEach(function (w) {
        var k = w.word.toLowerCase();
        if (!glossIndex[k]) glossIndex[k] = {id:w.id, word:w.word, gloss:String(w.translation || '').split(/[;,]/)[0].trim(), bank:w};
      });
      var extra = window.AMIRNET_GLOSSES || {};
      Object.keys(extra).forEach(function (k) {
        if (!glossIndex[k]) glossIndex[k] = {id:'wiktionary:' + k, word:k, gloss:extra[k], bank:null};
      });
      wiktionaryEntries.forEach(function (e) {
        var k = String(e.term || '').toLowerCase();
        if (k && !glossIndex[k] && e.translations && e.translations.length) {
          var seen = [];
          e.translations.forEach(function (t) { if (seen.length < 2 && seen.indexOf(t.word) === -1) seen.push(t.word); });
          glossIndex[k] = {id:'wiktionary:' + e.term, word:e.term, gloss:seen.join(', '), bank:null};
        }
      });
    }
    var t = String(text || '').toLowerCase().trim().replace(/[\u2019']s$/, '').replace(/^[^a-z]+|[^a-z]+$/g, '');
    if (!t) return null;
    if (glossIndex[t]) return glossIndex[t];
    var rules = [['ies','y'],['ied','y'],['es',''],['s',''],['ed',''],['ed','e'],['d',''],['ing',''],['ing','e'],['ly',''],['ily','y'],['ier','y'],['iest','y'],['er',''],['est','']];
    for (var i = 0; i < rules.length; i++) {
      var suf = rules[i][0], base = t.slice(0, -suf.length) + rules[i][1];
      if (t.length > suf.length + 2 && t.slice(-suf.length) === suf && glossIndex[base]) return glossIndex[base];
    }
    // A phrasal verb in any form ("gave up", "took it off", "carrying away") is found through its base form.
    var words = t.split(/\s+/);
    if (words.length > 1 && words.length < 6) {
      var rest = words.slice(1).filter(function (w, k) { return !(k < words.length - 2 && /^(it|him|her|them|you|me|us)$/.test(w)); }).join(' ');
      var first = words[0], bases = [IRREGULAR[first] || first];
      rules.forEach(function (r) {
        if (first.length > r[0].length + 2 && first.slice(-r[0].length) === r[0]) bases.push(first.slice(0, -r[0].length) + r[1]);
      });
      var dbl = first.match(/^(.*([bdgklmnprt]))\2(ed|ing)$/);   // stemmed, dragged, cutting
      if (dbl) bases.push(dbl[1]);
      for (var j = 0; j < bases.length; j++) if (glossIndex[bases[j] + ' ' + rest]) return glossIndex[bases[j] + ' ' + rest];
    }
    return null;
  }
  var IRREGULAR = {broke:'break', broken:'break', brought:'bring', came:'come', gave:'give', given:'give', got:'get', gotten:'get',
    held:'hold', kept:'keep', laid:'lay', led:'lead', made:'make', ran:'run', rose:'rise', risen:'rise', stood:'stand', took:'take',
    taken:'take', went:'go', gone:'go', wrote:'write', written:'write', drew:'draw', drawn:'draw', fell:'fall', fallen:'fall',
    blew:'blow', blown:'blow', bore:'bear', borne:'bear', did:'do', done:'do', does:'do', paid:'pay', woke:'wake', won:'win',
    lost:'lose', sold:'sell', built:'build', spent:'spend', sent:'send', left:'leave', felt:'feel', set:'set', put:'put', cut:'cut', let:'let', sat:'sit', saw:'see', seen:'see', threw:'throw', thrown:'throw', tore:'tear', torn:'tear',
    caught:'catch', fought:'fight', thought:'think', spoke:'speak', spoken:'speak', shook:'shake', shot:'shoot', hung:'hang', dug:'dig'};
  // A word's translation; a short phrase ("recently made") is translated word by word.
  function glossFor(text) {
    var w = lookupWord(text);
    if (w) return w.gloss;
    // Otherwise only "a/the/has + one word" is safe to translate word by word.
    var parts = String(text || '').toLowerCase().split(/\s+/).map(function (p) { return p.replace(/[^a-z'-]/g, ''); }).filter(Boolean);
    if (parts.length < 2 || parts.length > 4) return '';
    if (parts.some(function (p) { return /^(to|of|in|on|at|by|for|from|with|as|that|than|if|so|such|which|who|whom|off|up|out|down|over|away|back|into)$/.test(p); })) return '';
    var content = parts.filter(function (p) { return !EASY_WORDS.test(p); });
    if (content.length !== 1) return '';
    var hit = lookupWord(content[0]);
    return hit ? hit.gloss : '';
  }

  // Two options must never show the same translation (plaintiff/prosecutor both "תובע"): those get their fuller meaning.
  function fullGloss(text) {
    var w = lookupWord(text);
    return w && w.bank && w.bank.translation ? String(w.bank.translation).split(';').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 2).join(' · ') : '';
  }
  function distinctGlosses(q) {
    var g = q.options.map(function (o) { return questionGloss(q, o); });
    g.forEach(function (x, i) {
      if (!x) return;
      var dup = g.some(function (y, j) { return j !== i && y && y === x; });
      if (!dup) return;
      q.options.forEach(function (o, j) { if (g[j] === x) { var f = fullGloss(o); if (f && f !== x) g[j] = f; } });
    });
    return g;
  }

  // The translation that fits this question: "word = meaning" in the explanation itself beats the generic dictionary gloss
  // (e.g. "succeeded = ירש" in a throne sentence, not "הצליח").
  function questionGloss(q, text) {
    var ex = String(q.explanation || ''), parts = ex.split(' · מילים: '), word = String(text || '').trim();
    if (!word || /\s/.test(word) && word.split(/\s+/).length > 4) return glossFor(text);
    var re = new RegExp('(?:^|[^A-Za-z\'-])' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=\\s*([^.;:·\\n]+)', 'i');
    var fix = (window.AMIRNET_QGLOSS || {})[q.id];
    if (fix && q.options && text === q.options[q.answer]) return fix;
    var cands = [];
    for (var i = 0; i < parts.length; i++) {
      var m = re.exec(parts[i]);
      if (m) {
        var g = m[1].trim().replace(/[\s,]+$/, '');
        if (g.length > 40 && g.indexOf(',') > 0) g = g.slice(0, g.indexOf(',')).trim();
        if (/[\u0590-\u05FF]/.test(g)) { if (i === 0) return g; cands.push(g); }
      }
    }
    cands.push(glossFor(text));
    return cands[0] || '';
  }

  // Harder words inside a long option, with their translation ("x = y"), for the feedback list.
  var EASY_WORDS = /^(the|a|an|and|or|but|of|to|in|on|at|by|for|with|from|as|is|are|was|were|be|been|it|its|this|that|these|those|they|their|them|he|she|his|her|we|our|you|not|no|do|did|does|has|have|had|can|could|will|would|more|most|than|then|there|which|who|what|when|while|only|also|so|very|all|some|any|many|much|one|two)$/;
  function keyWordGlosses(text, max, skip) {
    var out = [], seen = Object.assign({}, skip || {});
    String(text || '').split(/[^A-Za-z'-]+/).forEach(function (raw) {
      var t = raw.toLowerCase();
      if (out.length >= (max || 3) || t.length < 5 || EASY_WORDS.test(t) || seen[t]) return;
      var w = lookupWord(t);
      // bank words from level 3 up; dictionary-only words when they are long (usually the rarer ones)
      if (!w || !w.gloss || (w.bank ? plWordLevel(w.bank) < 3 : t.length < 9)) return;
      seen[t] = true;
      out.push([raw, w.gloss]);
    });
    return out;
  }

  // Hebrew text with English words in it: each English run is isolated so the line reads in order.
  // English answers read left to right (number on the left), Hebrew ones right to left.
  function optDir(text) { return /[\u0590-\u05FF]/.test(text) ? 'rtl' : /[A-Za-z]/.test(text) ? 'ltr' : 'auto'; }

  function bidiText(text) {
    var str = String(text || ''), out = '', last = 0, m;
    // one LTR run per English stretch, so "received = was granted, provided that" keeps its order
    var re = /['"‘“(]?[A-Za-z][A-Za-z0-9'’\-]*(?:[ ,.\/()\-=…'"‘’“”]+[A-Za-z0-9][A-Za-z0-9'’\-]*)*['"’”)]?/g;
    while ((m = re.exec(str))) {
      // short English phrases stay on one line, so they are not split across Hebrew lines
      out += esc(str.slice(last, m.index)) + '<bdi class="en-run' + (m[0].length <= 32 ? ' nw' : '') + '" dir="ltr" lang="en">' + esc(m[0]) + '</bdi>';
      last = re.lastIndex;
    }
    return out + esc(str.slice(last));
  }

  function shortOptions(q) {
    return Array.isArray(q.options) && q.options.every(function (o) { return String(o).split(/\s+/).length <= 4; });
  }

  // Self-translation after a right sentence-completion answer: type the Hebrew for each option; a translation is shown only when it was missed.
  var wikiIndex = null;
  function glossVariants(text) {
    var out = [], add = function (s) { String(s || '').split(/[;,\/]/).forEach(function (x) { x = x.trim(); if (x) out.push(x); }); };
    var w = lookupWord(text);
    if (!w) return out;
    add(w.gloss);
    if (w.bank) add(w.bank.translation);
    if (!wikiIndex) {
      wikiIndex = {};
      wiktionaryEntries.forEach(function (e) { if (e.term && e.translations) wikiIndex[String(e.term).toLowerCase()] = e.translations; });
    }
    (wikiIndex[String(w.word).toLowerCase()] || []).forEach(function (t) { add(t.word); });
    return out;
  }

  function hebTokens(s) {
    return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/[^\u05D0-\u05EA\s]/g, ' ').split(/\s+/).filter(function (t) { return t.length > 1; })
      .map(function (t) { return t.length > 3 && /^[הוכלבמש]/.test(t) ? t.slice(1) : t; });
  }

  function selfTranslateMatches(input, variants) {
    var mine = hebTokens(input);
    return mine.length > 0 && variants.some(function (v) {
      var theirs = hebTokens(v);
      return mine.some(function (t) { return theirs.indexOf(t) !== -1; });
    });
  }

  function selfTranslateMarkup(q) {
    var rows = q.options.map(function (o) {
      var cg = questionGloss(q, o), v = (cg ? [cg] : []).concat(glossVariants(o));
      return v.length ? '<div class="st-row" data-ok="' + esc(v.join('|')) + '" data-gloss="' + esc(cg || v[0]) + '"><bdi dir="ltr" lang="en">' + esc(o) + '</bdi>' +
        '<input type="text" dir="rtl" autocomplete="off" aria-label="תרגום ' + esc(o) + '" placeholder="התרגום בעברית"><span class="st-res" aria-live="polite"></span></div>' : '';
    }).join('');
    if (!rows) return null;
    var pref = !!state.selfTranslate;
    return '<div class="st">' + (pref ? '' : '<button class="button secondary st-open" type="button" data-action="st-open">🧠 לתרגם את המילים בעצמי</button>') +
      '<div class="st-box"' + (pref ? '' : ' hidden') + '><p class="st-t"><b>תרגמו בעצמכם</b> את המילים שהיו בשאלה. התרגום ייחשף רק אם טעיתם.</p>' + rows +
      '<div class="st-act"><button class="button primary" type="button" data-action="st-check">בדיקה</button>' +
      '<button class="linkish" type="button" data-action="st-pref" aria-pressed="' + pref + '">' + (pref ? '✓ ' : '') + 'תמיד לתרגם בעצמי לפני חשיפת התשובות</button></div></div></div>';
  }

  // correct: true/false; picked: chosen index (or null for typed answers); extra: html added at the end
  function answerFeedback(q, correct, picked, extra) {
    var main = String(q.explanation || '').split(' · מילים: ')[0];
    var typed = isTyped(q);
    var right = typed ? q.accepted.join(' / ') : q.options[q.answer];
    var selfBox = q.type === 'sentence' && !typed && shortOptions(q) ? selfTranslateMarkup(q) : null;
    var hideG = selfBox && state.selfTranslate ? ' hidden' : '', stG = selfBox ? ' st-g' : '';
    var html = '<div class="afb ' + (correct ? 'ok' : 'no') + '">' +
      '<p class="afb-head">' + (correct ? '✓ נכון!' : '✗ לא נכון') + '</p>' +
      (typed || shortOptions(q) ?
        '<p class="afb-ans"><span>התשובה הנכונה</span><b dir="ltr" lang="en">' + (typed ? '' : (q.answer + 1) + '. ') + esc(right) + '</b>' +
        (!typed && questionGloss(q, right) ? '<em class="' + stG.trim() + '"' + hideG + '>' + esc(questionGloss(q, right)) + '</em>' : '') + '</p>' :
        '<p class="afb-ans"><span>התשובה הנכונה</span><b>תשובה ' + (q.answer + 1) + '</b><em>מסומנת בירוק למעלה</em></p>');
    if (selfBox) html += selfBox;
    var listed = !typed && ((Array.isArray(q.traps) && q.traps.length === q.options.length) || q.options.some(function (o) { return shortOptions(q) ? glossFor(o) : keyWordGlosses(o, 1).length; }));
    if (!correct && picked !== null && picked !== undefined && !typed && !listed) {
      html += '<p class="afb-ans afb-you"><span>בחרת</span><b dir="ltr" lang="en">' + (picked + 1) + '. ' + esc(q.options[picked]) + '</b>' +
        (questionGloss(q, q.options[picked]) ? '<em>' + esc(questionGloss(q, q.options[picked])) + '</em>' : '') + '</p>';
    }
    var tr = (window.AMIRNET_TRANSLATIONS || {})[q.id];
    if (tr) html += '<p class="afb-tr"><span>תרגום המשפט</span>' + esc(tr) + '</p>';
    if (main) {
      // one point per sentence instead of a block of mixed Hebrew and English
      var pts = main.split(/(?<=[.;:])\s+(?=[\u0590-\u05FF(])/).map(function (x) { return x.trim(); }).filter(Boolean)
        .reduce(function (acc, x) { var last = acc[acc.length - 1]; if (last && (/:$/.test(last) || last.length < 12)) acc[acc.length - 1] = last + ' ' + x; else acc.push(x); return acc; }, []);
      html += '<div class="afb-why"><b>למה?</b>' + (pts.length > 1 ?
        '<ul>' + pts.map(function (x) { return '<li>' + bidiText(x) + '</li>'; }).join('') + '</ul>' :
        '<p>' + bidiText(main) + '</p>') + '</div>';
    }
    if (!typed) {
      var traps = Array.isArray(q.traps) && q.traps.length === q.options.length;
      // in long options, skip words that all four share: the translation should point at what differs
      var shared = {};
      if (!shortOptions(q)) {
        var lists = q.options.map(function (o) { return String(o).toLowerCase().split(/[^a-z'-]+/); });
        lists[0].forEach(function (t) { if (t && lists.every(function (l) { return l.indexOf(t) !== -1; })) shared[t] = true; });
      }
      var glosses = shortOptions(q) ? distinctGlosses(q) : q.options.map(function (o) { return keyWordGlosses(o, 3, shared); });
      if (traps || glosses.some(Boolean)) {
        html += '<ul class="afb-opts">' + q.options.map(function (o, k) {
          var note = k === q.answer ? 'התשובה הנכונה' : traps ? q.traps[k] : '';
          var cls = k === q.answer ? 'is-answer' : k === picked ? 'is-picked' : '';
          return '<li class="' + cls + '"><span class="afb-n">' + (k + 1) + '</span>' +
            (shortOptions(q) ? '<bdi class="afb-o" dir="ltr" lang="en">' + esc(o) + '</bdi>' : '') +
            (shortOptions(q) ? (glosses[k] ? '<span class="afb-g' + stG + '"' + hideG + '>' + esc(glosses[k]) + '</span>' : '') :
              (glosses[k].length ? '<span class="afb-kws">' + glosses[k].map(function (g) {
                return '<span class="afb-kw"><bdi dir="ltr" lang="en">' + esc(g[0]) + '</bdi> – ' + esc(g[1]) + '</span>';
              }).join('') + '</span>' : '')) +
            (note ? '<span class="afb-t">' + esc(note) + '</span>' : '') + '</li>';
        }).join('') + '</ul>';
      }
    }
    return html + (extra || '') + '</div>';
  }

  // ---- A mistake comes back later as a different question on the same word or skill ----
  function followUpKey(q) {
    if (q.type === 'vocabulary' && q.terms && q.terms[0]) return {term:String(q.terms[0]).toLowerCase()};
    if (shortOptions(q) && !isTyped(q)) return {term:String(q.options[q.answer]).toLowerCase()};
    if (isTyped(q) && q.base) return {term:String(q.base).toLowerCase()};
    if (q.terms && q.terms.length) return {term:String(q.terms[0]).toLowerCase(), type:q.type};
    if (q.qtype) return {qtype:q.qtype, type:q.type};
    return null;
  }

  function addFollowUp(q) {
    var key = followUpKey(q);
    if (!key) return;
    state.followUps = (state.followUps || []).filter(function (f) { return !(f.term && f.term === key.term) && !(f.qtype && f.qtype === key.qtype); });
    state.followUps.push(Object.assign({from:q.id, due:state.history.length + 3, tries:0}, key));
    if (state.followUps.length > 60) state.followUps.splice(0, state.followUps.length - 60);
  }

  // The words in a question's options feed the vocabulary record:
  // right answer -> the correct word counts as known; wrong answer -> the correct word and the one picked
  // count as mistakes, the other options are scheduled for practice, and the picked word comes back later.
  // Every answer word of a sentence-completion question is a vocabulary word. Answers missing from the word bank
  // (about a thousand) join it here, with the question's sentence as their example, under their own unit.
  var PRACTICE_UNIT = 'מתרגול השלמת משפטים';
  function addPracticeWords() {
    var seen = {};
    content.questions.forEach(function (q) {
      if (q.type !== 'sentence' || !q.options || isTyped(q)) return;
      var ans = String(q.options[q.answer] || '').replace(/^(a|an|the)\s+/i, '');
      if (!/^[A-Za-z][A-Za-z' -]*$/.test(ans) || ans.split(' ').length > 4) return;
      var w = lookupWord(ans);
      if (!w || w.bank || !w.gloss || seen[w.id]) return;
      seen[w.id] = 1;
      // a short everyday word is easy even when its question was hard
      var lv = Math.min(q.difficulty, w.word.length <= 5 ? 2 : w.word.length <= 7 ? 3 : 5);
      var entry = {id:w.id, word:w.word, translation:w.gloss, pronunciation:'', partOfSpeech:/ /.test(w.word) ? 'phrase' : '',
        difficulty:lv >= 4 ? 'advanced' : lv <= 2 ? 'beginner' : 'intermediate', level:lv, frequency:'medium',
        unit:PRACTICE_UNIT, synonyms:[], antonyms:[], wordFamily:[], exampleSentence:String(q.prompt).replace(/_{2,}/, ans), exampleTranslation:'',
        source:'sentence completion ' + q.id};
      content.words.push(entry);
      w.bank = entry;
    });
  }
  // A word becomes known after 3 right sentence completions (since the last miss). Recount from history once,
  // and undo the earlier one-right rule for words that have fewer than 3.
  function backfillSentenceWords() {
    if (state.sentenceWords3) return;
    var count = {};
    state.history.forEach(function (h) {
      var q = h.id && questionById(h.id);
      if (!q || q.type !== 'sentence' || !q.options) return;
      var w = lookupWord(q.options[q.answer]) || lookupWord(String(q.options[q.answer]).replace(/^(a|an|the)\s+/i, ''));
      if (w) count[w.id] = h.correct ? (count[w.id] || 0) + 1 : 0;
    });
    Object.keys(count).forEach(function (id) {
      var p = Object.assign({}, state.wordProgress[id] || {});
      p.sent = count[id];
      if (p.sent >= 3 && p.status !== 'mastered' && !p.weak) {
        p.status = 'mastered'; p.interval = Math.max(p.interval || 0, 14); p.dueAt = dateOffset(14).getTime();
      } else if (p.sent < 3 && p.status === 'mastered' && (p.recent || []).length < 3) {
        p.status = 'learning'; p.interval = 3; p.dueAt = dateOffset(1).getTime();
      }
      state.wordProgress[id] = p;
    });
    state.sentenceWords3 = 1;
    saveState();
  }

  // The 3-successes rule now counts every exercise, not only sentence completion. Recount once from each word's
  // recent answers; words with one or two successes come back in the cards today.
  function backfillAnySuccess() {
    if (state.sentenceWords4) return;
    var now = Date.now();
    Object.keys(state.wordProgress).forEach(function (id) {
      var p = Object.assign({}, state.wordProgress[id]);
      var r = p.recent || [], streak = 0;
      for (var i = r.length - 1; i >= 0 && r[i]; i--) streak++;
      p.sent = Math.max(p.sent || 0, streak);
      if (p.status !== 'mastered' && !p.weak && p.sent >= 3) {
        p.status = 'mastered'; p.interval = Math.max(p.interval || 0, 14); p.dueAt = dateOffset(14).getTime();
      } else if (p.status !== 'mastered' && p.sent > 0) {
        p.dueAt = Math.min(p.dueAt || now, now);
      }
      state.wordProgress[id] = p;
    });
    state.sentenceWords4 = 1;
    saveState();
  }

  function rateOptionWords(q, correct, picked) {
    var learned = [];
    learned.steps = [];
    if (!q || !q.options || isTyped(q) || q.type === 'listening') return learned;
    var seen = {};
    var rate = function (text, rating) {
      var w = lookupWord(text) || lookupWord(String(text || '').replace(/^(a|an|the)\s+/i, ''));
      if (!w || seen[w.id] || (q.wordId && w.id === q.wordId)) return null;
      seen[w.id] = true;
      if (rateWord(w.id, rating, true)) learned.push(w.word);
      else if (rating === 'sentence-right' || rating === 'known') { var sp = state.wordProgress[w.id] || {}; if (sp.status !== 'mastered' && sp.sent) learned.steps.push({word:w.word, n:Math.min(sp.sent, 2)}); }
      return w;
    };
    if (!shortOptions(q) || !/[A-Za-z]/.test(q.options[q.answer])) {
      if (!correct) (q.terms || []).forEach(function (t) { rate(t, 'seen-wrong'); });
      return learned;
    }
    if (correct) { rate(q.options[q.answer], q.type === 'sentence' ? 'sentence-right' : 'known'); return learned; }
    rate(q.options[q.answer], 'difficult');
    var pw = picked !== null && picked !== undefined ? rate(q.options[picked], 'difficult') : null;
    q.options.forEach(function (o) { rate(o, 'seen-wrong'); });
    if (pw && pw.bank) {
      var term = pw.word.toLowerCase();
      state.followUps = (state.followUps || []).filter(function (f) { return f.term !== term; });
      state.followUps.push({from:q.id, due:state.history.length + 6, tries:0, term:term});
    }
    return learned;
  }
  function learnedNote(list) {
    if (!list) return '';
    var html = list.length ? '<p class="afb-known">✓ נוספו למילים שאתה יודע: <bdi dir="ltr">' + esc(list.join(', ')) + '</bdi></p>' : '';
    (list.steps || []).forEach(function (st) {
      html += '<p class="afb-step"><b><bdi dir="ltr">' + esc(st.word) + '</bdi></b>: ' + st.n + ' מתוך 3 הצלחות. עוד ' + (st.n === 2 ? 'אחת' : 'שתיים') + ' (גם בכרטיסיות) והיא נכנסת למילים שאתה יודע</p>';
    });
    return html;
  }

  function hasWord(text, term) {
    return new RegExp('\\b' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(text || '');
  }

  // Another question that tests the same thing in a different way; a word quiz when the bank has none.
  function followUpQuestion(f, skip, onlyType) {
    var mem = questionMemory();
    var pool = content.questions.filter(function (q) {
      if (q.id === f.from || skip[q.id] || q.type === 'listening' || isTyped(q) || !q.options) return false;
      if (onlyType && q.type !== onlyType) return false;
      if (f.qtype) return q.qtype === f.qtype;
      var right = String(q.options[q.answer] || '').toLowerCase();
      return right === f.term || (q.terms || []).some(function (t) { return String(t).toLowerCase() === f.term; }) ||
        (q.type !== 'sentence' && hasWord(q.prompt + ' ' + q.options[q.answer], f.term));
    });
    var fresh = pool.filter(function (q) { return !mem[q.id]; });
    if (fresh.length || pool.length) return shuffle(fresh.length ? fresh : pool)[0];
    if (f.term && !onlyType) {
      var found = lookupWord(f.term);
      var word = found && found.bank;
      if (word) return createWordQuiz(word, 'mixed');
    }
    return null;
  }

  // At most every other question is a returning mistake, so new material keeps coming.
  var lastServedFollowUp = false;
  function dueFollowUp(skip, onlyType) {
    if (lastServedFollowUp) { lastServedFollowUp = false; return null; }
    var found = findFollowUp(skip, onlyType);
    lastServedFollowUp = !!found;
    return found;
  }
  function findFollowUp(skip, onlyType) {
    var list = state.followUps || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].due > state.history.length) continue;
      if (onlyType) {   // in a section, only mistakes made in that section come back
        var origin = questionById(list[i].from);
        if (!origin || origin.type !== onlyType) continue;
      }
      var q = followUpQuestion(list[i], skip || {}, onlyType);
      if (q) return {f:list[i], q:q};
      if (!onlyType) { list.splice(i, 1); i--; }   // inside a section, a follow-up of another type waits for its own section
    }
    return null;
  }

  function settleFollowUp(f, correct) {
    if (!f || !state.followUps) return;
    var i = -1;
    state.followUps.forEach(function (x, k) { if (x.from === f.from && x.term === f.term && x.qtype === f.qtype) i = k; });
    if (i === -1) return;
    var cur = state.followUps[i];
    if (correct || cur.tries >= 2) state.followUps.splice(i, 1);
    else { cur.tries++; cur.due = state.history.length + 5; }
  }

  function followUpTag(f, answered) {
    return '<span class="tag fu-tag">🔁 חוזרת מטעות' + (f.term && answered ? ': <bdi dir="ltr">' + esc(f.term) + '</bdi>' : '') + '</span>';
  }

  function todayKey(date) {
    var d = date || new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }

  function touchActivity() {
    state.activityDays[todayKey()] = true;
  }

  function shuffle(list) {
    var result = list.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  function percent(value) {
    return Math.round((Number(value) || 0) * 100);
  }

  function formatDate(value) {
    if (!value) return '—';
    return new Date(value).toLocaleDateString('he-IL');
  }

  function dateOffset(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  }

  var questionIndex = null;
  function questionById(id) {
    if (!questionIndex) {
      questionIndex = {};
      content.questions.forEach(function (q) { questionIndex[q.id] = q; });
    }
    return questionIndex[id] || null;
  }

  function wordById(id) {
    for (var i = 0; i < content.words.length; i++) {
      if (content.words[i].id === id) return content.words[i];
    }
    return null;
  }

  function skillLabel(skill) {
    return skillNames[skill] || skill;
  }

  /* ================= placement test v2 =================
     Built like the real AMIRNET: six sections (sentence completion, reading, restatement), the first at medium
     difficulty and every later one chosen from the ability estimated so far. Free movement and flags inside a
     section, no way back to a finished one, and no right/wrong feedback until the very end.
     A short adaptive vocabulary part follows (not in the real exam; it sets the starting point of the word trainer). */
  var PL_PLAN = [
    {type:'sentence',count:4,minutes:4,title:'השלמת משפטים'},
    {type:'sentence',count:4,minutes:4,title:'השלמת משפטים'},
    {type:'reading',count:5,minutes:15,title:'הבנת הנקרא'},
    {type:'restatement',count:3,minutes:6,title:'ניסוח מחדש'},
    {type:'restatement',count:3,minutes:6,title:'ניסוח מחדש'},
    {type:'sentence',count:4,minutes:4,title:'השלמת משפטים'}
  ];
  var PL_VOCAB = 10;
  var PL_BANDS = [[50,69,'טרום בסיסי א'],[70,84,'טרום בסיסי ב'],[85,99,'בסיסי'],[100,119,'מתקדמים א'],[120,133,'מתקדמים ב'],[134,150,'פטור']];
  var plTimer = null;

  function plB(difficulty) { return ((Number(difficulty) || 3) - 3) * 1.1; }
  // Expected a posteriori ability with a normal prior; 3PL-style guessing floor for 4 options.
  function plEstimate(items, mu) {
    var num = 0, num2 = 0, den = 0;
    mu = mu || 0;
    for (var t = -4; t <= 4.0001; t += 0.05) {
      var w = Math.exp(-(t - mu) * (t - mu) / 2);
      for (var i = 0; i < items.length; i++) {
        var p = 0.2 + 0.8 / (1 + Math.exp(-1.2 * (t - items[i].b)));
        w *= items[i].x ? p : 1 - p;
      }
      num += t * w; num2 += t * t * w; den += w;
    }
    var m = den ? num / den : 0;
    return {theta:m, se:Math.sqrt(Math.max(0, num2 / Math.max(den, 1e-300) - m * m))};
  }
  function plLevel(theta) { return Math.max(1, Math.min(5, Math.round(3 + theta / 1.1))); }
  function plScore(theta) { return Math.max(50, Math.min(150, Math.round(100 + 17 * theta))); }
  function plBand(score) { for (var i = 0; i < PL_BANDS.length; i++) if (score <= PL_BANDS[i][1]) return i; return PL_BANDS.length - 1; }
  // The estimated score: the last three measurements (the placement test and full simulations), the newest weighs
  // most (3:2:1). The range narrows with more measurements and widens when they disagree.
  function estimatedScore() {
    var pts = [];
    var P = state.placement;
    if (P && P.v === 2 && typeof P.score === 'number') pts.push({score:P.score, at:P.completedAt || 0, sim:false, margin:P.margin || 10});
    state.simulations.forEach(function (r) {
      if (typeof r.score === 'number' && (r.fixedId || r.type === 'full')) pts.push({score:r.score, at:r.at, sim:true});
    });
    if (!pts.length) return null;
    pts.sort(function (a, b) { return a.at - b.at; });
    var recent = pts.slice(-3), sum = 0, wsum = 0;
    recent.forEach(function (p, i) { sum += p.score * (i + 1); wsum += i + 1; });
    var score = Math.round(sum / wsum);
    var sims = recent.filter(function (p) { return p.sim; }).length;
    var spread = Math.sqrt(recent.reduce(function (s, p) { return s + (p.score - score) * (p.score - score); }, 0) / recent.length);
    var margin = sims ? Math.round(Math.max(4, Math.min(15, 10 / Math.sqrt(recent.length) + spread / 2))) : recent[0].margin;
    var band = plBand(score);
    return {score:score, margin:margin, bandIndex:band, band:PL_BANDS[band][2], sims:sims, count:recent.length, last:recent[recent.length - 1]};
  }
  function plItems(session, filter) {
    return Object.keys(session.answers).map(function (id) {
      var q = questionById(id);
      if (!q || (filter && !filter(q))) return null;
      return {b:plB(q.difficulty), x:session.answers[id] === q.answer};
    }).filter(Boolean);
  }
  function plAnsweredIds(session) {
    var out = [];
    session.sections.forEach(function (sec) { if (sec.done) out = out.concat(sec.ids); });
    return out;
  }
  function plCoreEstimate(session) {
    var done = plAnsweredIds(session), items = [];
    done.forEach(function (id) { var q = questionById(id); if (q) items.push({b:plB(q.difficulty), x:session.answers[id] === q.answer}); });
    return plEstimate(items);
  }

  function plPick(type, count, level, used) {
    var pool = content.questions.filter(function (q) {
      return q.type === type && !isTyped(q) && Array.isArray(q.options) && q.options.length === 4 && used.indexOf(q.id) === -1;
    });
    var plMem = questionMemory();
    var plFresh = pool.filter(function (q) { return !plMem[q.id]; });
    if (type === 'reading') {
      var plTouched = {};
      pool.forEach(function (q) { if (plMem[q.id]) plTouched[q.passage] = true; });
      var plWhole = pool.filter(function (q) { return !plTouched[q.passage]; });
      if (plWhole.length >= count) pool = plWhole;
    } else if (plFresh.length >= count) pool = plFresh;
    if (type === 'reading') {
      var groups = {};
      pool.forEach(function (q) { (groups[q.passage] = groups[q.passage] || []).push(q); });
      var keys = Object.keys(groups).filter(function (k) { return groups[k].length >= 4; });
      if (keys.length) {
        var avg = function (k) { return groups[k].reduce(function (s, q) { return s + q.difficulty; }, 0) / groups[k].length; };
        keys.sort(function (a, b) { return Math.abs(avg(a) - level) - Math.abs(avg(b) - level); });
        var best = keys.filter(function (k) { return Math.abs(Math.abs(avg(k) - level) - Math.abs(avg(keys[0]) - level)) < 0.35; });
        var chosen = shuffle(best)[0];
        return groups[chosen].slice(0, count).map(function (q) { return q.id; });
      }
    }
    // closest difficulty first, random inside each distance band, so a retake gets different questions
    var byDist = {};
    pool.forEach(function (q) { var d = Math.abs(q.difficulty - level); (byDist[d] = byDist[d] || []).push(q); });
    var out = [];
    Object.keys(byDist).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) {
      shuffle(byDist[d]).forEach(function (q) { if (out.length < count) out.push(q.id); });
    });
    return out;
  }

  function plOpenSection(session, index) {
    var sec = session.sections[index];
    var inSession = [];
    session.sections.forEach(function (s) { inSession = inSession.concat(s.ids || []); });
    var lastAttempt = (state.placementAttempts || []).slice(-1)[0];
    var level = index === 0 ? 3 : plLevel(plCoreEstimate(session).theta);
    sec.level = level;
    // prefer questions that were not in the previous attempt, so a retake is a fresh test
    sec.ids = plPick(sec.type, sec.count, level, inSession.concat(lastAttempt && lastAttempt.ids || []));
    if (sec.ids.length < sec.count) sec.ids = plPick(sec.type, sec.count, level, inSession);
    sec.startedAt = Date.now();
    sec.deadline = session.mode === 'timed' ? sec.startedAt + sec.minutes * 60000 : 0;
    session.sec = index;
    session.q = 0;
    session.qShownAt = Date.now();
  }

  function showGate() {
    landingScreen.hidden = false;
    landingDetails.hidden = false;
    var live = state.placementSession && state.placementSession.v === 2 ? state.placementSession : null;
    if (state.placementSession && !live) state.placementSession = null;
    landingEnter.textContent = live ? 'להמשיך במבדק הרמה ←' : 'למבדק הרמה ←';
    gate.hidden = false;
    testScreen.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    var resume = document.getElementById('placement-resume');
    if (live) {
      resume.hidden = false;
      resume.innerHTML = '<p>יש מבדק לא גמור (' + (live.phase === 'vocab' ? 'בחלק של אוצר המילים' : 'פרק ' + (live.sec + 1) + ' מתוך ' + PL_PLAN.length) + '). אפשר להמשיך מהמקום שבו עצרת.</p><button class="button secondary" type="button" data-action="resume-placement">להמשיך במבדק</button>';
    } else {
      resume.hidden = true;
      resume.textContent = '';
    }
  }

  function startPlacement() { plIntro(); }

  function plShowTest() {
    document.getElementById('placement-required').hidden = true;
    landingScreen.hidden = true;
    landingDetails.hidden = true;
    gate.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    testScreen.hidden = false;
  }

  function plIntro() {
    plStopTimer();
    plShowTest();
    var minutes = PL_PLAN.reduce(function (s, p) { return s + p.minutes; }, 0);
    var questions = PL_PLAN.reduce(function (s, p) { return s + p.count; }, 0);
    testScreen.innerHTML = '<div class="pl-intro panel"><p class="eyebrow">מבדק רמה · במבנה של אמירנט</p><h1>לפני שמתחילים</h1>' +
      '<ol class="pl-steps"><li><b>' + PL_PLAN.length + ' פרקים, ' + questions + ' שאלות</b><span>השלמת משפטים, קטע קריאה וניסוח מחדש, באותו סדר ובאותם זמנים כמו בבחינה.</span></li>' +
      '<li><b>הקושי מתאים את עצמו</b><span>הפרק הראשון ברמה בינונית. אחרי כל פרק המבדק מעריך את הרמה ובוחר את הפרק הבא לפיה.</span></li>' +
      '<li><b>בלי משוב באמצע</b><span>לא תראו נכון או לא נכון עד הסוף. אפשר לעבור בין השאלות בתוך פרק, לשנות תשובות ולסמן שאלות, אבל אי אפשר לחזור לפרק שהסתיים.</span></li>' +
      '<li><b>בסוף: ' + PL_VOCAB + ' מילים</b><span>חלק קצר של אוצר מילים (לא חלק מהבחינה האמיתית) שקובע מאיזו רמה מתחיל מאמן המילים.</span></li></ol>' +
      '<p class="muted small">התוצאה היא הערכה של טווח ציון ורמה, לא ציון רשמי של מאל"ו.</p>' +
      '<div class="pl-modes"><button class="button primary" type="button" data-action="pl-start" data-mode="timed">עם זמנים כמו בבחינה · ' + minutes + ' דק׳</button>' +
      '<button class="button secondary" type="button" data-action="pl-start" data-mode="untimed">בלי טיימר</button></div></div>';
    testScreen.scrollIntoView({block:'start'});
  }

  function plBegin(mode) {
    var session = {v:2, mode:mode === 'untimed' ? 'untimed' : 'timed', startedAt:Date.now(), phase:'core', sec:0, q:0, answers:{}, flags:{}, times:{},
      sections:PL_PLAN.map(function (p, i) { return {type:p.type, count:p.count, minutes:p.minutes, title:p.title + ' · פרק ' + (i + 1), ids:[], done:false}; }),
      vocab:null};
    plOpenSection(session, 0);
    state.placementSession = session;
    saveState();
    renderPlacement();
    testScreen.scrollIntoView({block:'start'});
  }

  function plStopTimer() { if (plTimer) { clearInterval(plTimer); plTimer = null; } }
  function plClock(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function plTick() {
    var session = state.placementSession;
    if (!session || session.phase !== 'core') return plStopTimer();
    var sec = session.sections[session.sec], el = document.getElementById('pl-clock');
    if (!el) return;
    if (sec.deadline) {
      var left = sec.deadline - Date.now();
      el.textContent = plClock(left);
      el.classList.toggle('low', left < 60000);
      if (left <= 0) plEndSection(true);
    } else el.textContent = plClock(Date.now() - sec.startedAt);
  }

  function renderPlacement() {
    var session = state.placementSession;
    if (!session || session.v !== 2) { state.placementSession = null; return showGate(); }
    plShowTest();
    if (session.phase === 'vocab') return plRenderVocab();
    var sec = session.sections[session.sec];
    if (sec.deadline && Date.now() >= sec.deadline) return plEndSection(true);
    var id = sec.ids[session.q], q = questionById(id);
    if (!q) { showNotice('שאלה שמורה אינה זמינה. אפשר להתחיל מבדק חדש.'); return; }
    var selected = session.answers.hasOwnProperty(id) ? session.answers[id] : null;
    var dots = sec.ids.map(function (qid, i) {
      var cls = 'pl-dot' + (i === session.q ? ' on' : '') + (session.answers.hasOwnProperty(qid) ? ' done' : '') + (session.flags[qid] ? ' flag' : '');
      return '<button type="button" class="' + cls + '" data-action="pl-go" data-q="' + i + '" aria-label="שאלה ' + (i + 1) + (session.answers.hasOwnProperty(qid) ? ', נענתה' : ', לא נענתה') + (session.flags[qid] ? ', מסומנת' : '') + '"' + (i === session.q ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>';
    }).join('');
    var options = q.options.map(function (option, index) {
      return '<li><button class="option-button" type="button" data-pl-answer="' + index + '" aria-pressed="' + (selected === index) + '"><span class="option-letter">' + (index + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
    var last = session.q === sec.ids.length - 1;
    testScreen.innerHTML = '<div class="pl-head"><div><p class="eyebrow">מבדק רמה · פרק ' + (session.sec + 1) + ' מתוך ' + PL_PLAN.length + '</p><h1>' + esc(sec.title.split(' · ')[0]) + '</h1></div>' +
      '<span class="pl-clock' + (sec.deadline ? '' : ' up') + '" id="pl-clock" aria-label="' + (sec.deadline ? 'זמן שנותר לפרק' : 'זמן שעבר') + '"></span></div>' +
      '<div class="pl-sections" aria-hidden="true">' + PL_PLAN.map(function (p, i) { return '<span class="' + (i < session.sec ? 'past' : i === session.sec ? 'now' : '') + '"></span>'; }).join('') + '<span class="vocab"></span></div>' +
      '<nav class="pl-dots" aria-label="השאלות בפרק">' + dots + '</nav>' +
      '<article class="question-card pl-card" dir="rtl">' + (function () {
        var inner = '<p class="question-prompt english-text" dir="ltr">' + esc(q.prompt) + '</p><ol class="options">' + options + '</ol>';
        return q.passage ? readingSplit(q, inner) : inner;
      }()) + '</article>' +
      '<div class="pl-actions"><button class="button secondary" type="button" data-action="pl-flag" aria-pressed="' + !!session.flags[id] + '">' + (session.flags[id] ? '★ מסומנת' : '☆ סימון לחזרה') + '</button>' +
      '<span class="pl-move"><button class="button secondary" type="button" data-action="pl-prev"' + (session.q === 0 ? ' disabled' : '') + '>→ הקודמת</button>' +
      (last ? '<button class="button primary" type="button" data-action="pl-end">סיום הפרק</button>' : '<button class="button primary" type="button" data-action="pl-next">הבאה ←</button>') + '</span></div>' +
      '<p class="muted small pl-note">אין משוב בזמן המבדק. אחרי סיום הפרק אי אפשר לחזור אליו.</p>';
    plStopTimer();
    plTick();
    plTimer = setInterval(plTick, 1000);
  }

  function plRecordTime(session) {
    var sec = session.sections[session.sec], id = sec && sec.ids[session.q];
    if (!id) return;
    var now = Date.now();
    session.times[id] = (session.times[id] || 0) + Math.max(0, now - (session.qShownAt || now));
    session.qShownAt = now;
  }

  function plGo(index) {
    var session = state.placementSession;
    if (!session) return;
    plRecordTime(session);
    var sec = session.sections[session.sec];
    session.q = Math.max(0, Math.min(sec.ids.length - 1, index));
    session.qShownAt = Date.now();
    saveState();
    renderPlacement();
  }

  function plEndSection(timeUp) {
    var session = state.placementSession;
    if (!session || session.phase !== 'core') return;
    var sec = session.sections[session.sec];
    if (!timeUp) {
      var open = sec.ids.filter(function (id) { return !session.answers.hasOwnProperty(id); }).length;
      var flagged = sec.ids.filter(function (id) { return session.flags[id]; }).length;
      var msg = open ? 'נשארו ' + open + ' שאלות בלי תשובה בפרק הזה. לסיים את הפרק בכל זאת? אי אפשר יהיה לחזור אליו.' : flagged ? 'יש ' + flagged + ' שאלות מסומנות. לסיים את הפרק? אי אפשר יהיה לחזור אליו.' : '';
      if (msg && !window.confirm(msg)) return;
    }
    plRecordTime(session);
    sec.done = true;
    sec.endedAt = Date.now();
    sec.timeUp = !!timeUp;
    plStopTimer();
    if (session.sec < session.sections.length - 1) {
      plOpenSection(session, session.sec + 1);
      session.qShownAt = Date.now();
      saveState();
      if (timeUp) showNotice('הזמן של הפרק נגמר. עוברים לפרק הבא.');
      return renderPlacement();
    }
    session.phase = 'vocab';
    session.vocab = {level:plLevel(plCoreEstimate(session).theta), items:[], used:[]};
    saveState();
    renderPlacement();
  }

  /* ---- vocabulary part: one word at a time, up a level after a right answer and down after a wrong one ---- */
  function plWordLevel(word) {
    if (typeof word.level === 'number') return word.level;
    return {beginner:2, intermediate:3, advanced:4}[word.difficulty] || 3;
  }
  function plGloss(word) { return String(word.translation || '').split(/[;,]/)[0].trim(); }
  function plVocabItem(v) {
    var pool = content.words.filter(function (w) { return v.used.indexOf(w.id) === -1 && plGloss(w); });
    var near = function (d) { return pool.filter(function (w) { return Math.abs(plWordLevel(w) - v.level) === d; }); };
    var cand = near(0); if (!cand.length) cand = near(1); if (!cand.length) cand = pool;
    var word = shuffle(cand.slice())[0];
    if (!word) return null;
    var gloss = plGloss(word);
    var others = shuffle(content.words.filter(function (w) { return w.id !== word.id && w.partOfSpeech === word.partOfSpeech && plGloss(w) && plGloss(w) !== gloss; })).slice(0, 3).map(plGloss);
    var options = shuffle([gloss].concat(others));
    v.used.push(word.id);
    return {wordId:word.id, word:word.word, pos:word.partOfSpeech, level:plWordLevel(word), options:options, answer:options.indexOf(gloss), selected:null};
  }
  function plRenderVocab() {
    plStopTimer();
    var session = state.placementSession, v = session.vocab;
    var item = v.items[v.items.length - 1];
    if (!item || item.selected !== null) {
      if (v.items.length >= PL_VOCAB) return finishPlacement();
      item = plVocabItem(v);
      if (!item) return finishPlacement();
      v.items.push(item);
      saveState();
    }
    testScreen.innerHTML = '<div class="pl-head"><div><p class="eyebrow">חלק אחרון · אוצר מילים</p><h1>מה פירוש המילה?</h1></div><span class="pill">' + v.items.length + ' / ' + PL_VOCAB + '</span></div>' +
      '<div class="pl-sections" aria-hidden="true">' + PL_PLAN.map(function () { return '<span class="past"></span>'; }).join('') + '<span class="vocab now"></span></div>' +
      '<article class="question-card pl-card pl-word"><p class="pl-word-en english-text" dir="ltr">' + esc(item.word) + '</p><p class="muted small">' + esc(item.pos || '') + '</p>' +
      '<ol class="options">' + item.options.map(function (o, i) { return '<li><button class="option-button" type="button" data-pl-vocab="' + i + '"><span class="option-letter">' + (i + 1) + '</span><span class="option-text">' + esc(o) + '</span></button></li>'; }).join('') +
      '<li><button class="option-button pl-idk" type="button" data-pl-vocab="-1"><span class="option-letter">?</span><span class="option-text">לא מכיר/ה את המילה</span></button></li></ol></article>' +
      '<p class="muted small pl-note">גם כאן אין משוב באמצע. בחירה מעבירה מיד למילה הבאה.</p>';
  }
  function plAnswerVocab(index) {
    var session = state.placementSession, v = session && session.vocab;
    if (!v) return;
    var item = v.items[v.items.length - 1];
    if (!item || item.selected !== null) return;
    item.selected = index;
    v.level = Math.max(1, Math.min(5, v.level + (index === item.answer ? 1 : -1)));
    saveState();
    renderPlacement();
  }

  function finishPlacement() {
    var session = state.placementSession;
    if (!session) return;
    plStopTimer();
    var ids = [];
    session.sections.forEach(function (sec) { ids = ids.concat(sec.ids); });
    var core = plCoreEstimate(session);
    var score = plScore(core.theta), band = plBand(score);
    var margin = Math.max(4, Math.round(17 * core.se));
    var stats = {};
    skills.forEach(function (skill) {
      var mine = ids.filter(function (id) { var q = questionById(id); return q && q.skill === skill; });
      var correct = mine.filter(function (id) { return session.answers[id] === questionById(id).answer; }).length;
      var est = mine.length ? plEstimate(mine.map(function (id) { var q = questionById(id); return {b:plB(q.difficulty), x:session.answers[id] === q.answer}; })) : core;
      stats[skill] = {answered:mine.length, correct:correct, accuracy:mine.length ? correct / mine.length : 0, level:plLevel(est.theta), theta:est.theta};
    });
    var vItems = (session.vocab && session.vocab.items || []).filter(function (it) { return it.selected !== null; });
    var vEst = plEstimate(vItems.map(function (it) { return {b:plB(it.level), x:it.selected === it.answer}; }));
    var vCorrect = vItems.filter(function (it) { return it.selected === it.answer; }).length;
    stats.vocabulary = {answered:vItems.length, correct:vCorrect, accuracy:vItems.length ? vCorrect / vItems.length : 0, level:plLevel(vEst.theta), theta:vEst.theta};
    stats.grammar = {answered:0, correct:0, accuracy:0, level:plLevel(core.theta), theta:core.theta};
    var total = ids.length, totalCorrect = ids.filter(function (id) { return session.answers[id] === questionById(id).answer; }).length;
    var attempt = {at:Date.now(), v:2, score:score, band:PL_BANDS[band][2], margin:margin, correct:totalCorrect, total:total, ids:ids};
    state.placementAttempts.push(attempt);
    state.placement = {
      v:2, completedAt:attempt.at, mode:session.mode,
      score:score, margin:margin, band:PL_BANDS[band][2], bandIndex:band, theta:core.theta,
      stats:stats, correct:totalCorrect, total:total,
      level:band + 1,
      readiness:band >= 4 ? 'קרוב לפטור · מתרגלים דיוק ותזמון' : band >= 2 ? 'בסיס טוב · מתרגלים לפי התחום החלש' : 'בונים יסודות · אוצר מילים ומבנה משפט',
      startingDifficulty:plLevel(core.theta),
      vocabLevel:stats.vocabulary.level,
      sections:session.sections.map(function (sec) { return {type:sec.type, title:sec.title, level:sec.level, ids:sec.ids, ms:(sec.endedAt || Date.now()) - sec.startedAt, timeUp:!!sec.timeUp}; }),
      answers:session.answers, flags:session.flags, vocab:vItems
    };
    state.profile.level = band + 1;
    // every practice tool starts from these estimates (continuous 1-5 scale used by the adaptive practice)
    state.ability = {};
    skills.forEach(function (skill) { state.ability[skill] = Math.max(1, Math.min(5, 3 + stats[skill].theta / 1.1)); });
    state.placementSession = null;
    if (!state.plan.startDate) state.plan.startDate = todayKey();
    saveState();
    renderPlacementReport();
  }

  function renderPlacementReport() {
    plStopTimer();
    gate.hidden = true;
    testScreen.hidden = true;
    appScreen.hidden = true;
    reportScreen.hidden = false;
    var p = state.placement;
    if (!p) return showGate();
    if (p.v !== 2) {
      reportScreen.innerHTML = '<div class="panel report-card"><h1>מבדק הרמה עודכן</h1><p>המבדק נבנה מחדש במבנה של אמירנט, עם התאמת קושי בין פרקים ובלי משוב באמצע. כדאי לעשות אותו שוב כדי לקבל הערכת טווח ציון.</p><button class="button primary" type="button" data-action="retake-placement">למבדק החדש</button> <button class="button secondary" type="button" data-action="open-dashboard">לסביבת הלמידה</button></div>';
      return;
    }
    var lo = Math.max(50, p.score - p.margin), hi = Math.min(150, p.score + p.margin);
    var scale = PL_BANDS.map(function (b, i) {
      return '<li class="' + (i === p.bandIndex ? 'on' : '') + '" style="--w:' + (b[1] - b[0] + 1) + '"><b>' + b[2] + '</b><span dir="ltr">' + b[0] + '–' + b[1] + '</span></li>';
    }).join('');
    var pin = Math.round((p.score - 50) / 100 * 1000) / 10;
    var types = ['sentence', 'restatement', 'reading', 'vocabulary'].map(function (skill) {
      var s = p.stats[skill];
      if (!s || !s.answered) return '';
      return '<li><span>' + esc(skillLabel(skill)) + '</span><span class="mini-bar"><span style="width:' + percent(s.accuracy) + '%"></span></span><b>' + s.correct + '/' + s.answered + '</b><span class="tag">רמה ' + s.level + '/5</span></li>';
    }).join('');
    var ranked = ['sentence', 'restatement', 'reading', 'vocabulary'].filter(function (k) { return p.stats[k] && p.stats[k].answered; }).sort(function (a, b) { return p.stats[a].theta - p.stats[b].theta; });
    var weak = ranked[0], strong = ranked[ranked.length - 1];
    var path = p.sections.map(function (sec, i) {
      var ok = sec.ids.filter(function (id) { var q = questionById(id); return q && p.answers[id] === q.answer; }).length;
      return '<li><span>פרק ' + (i + 1) + ' · ' + esc(sec.title.split(' · ')[0]) + '</span><span class="tag">קושי ' + sec.level + '/5</span><b>' + ok + '/' + sec.ids.length + '</b><span class="muted">' + plClock(sec.ms) + (sec.timeUp ? ' · נגמר הזמן' : '') + '</span></li>';
    }).join('');
    var review = p.sections.map(function (sec, i) {
      return '<details class="pl-rev"><summary>פרק ' + (i + 1) + ' · ' + esc(sec.title.split(' · ')[0]) + '</summary>' + sec.ids.map(function (id, n) {
        var q = questionById(id);
        if (!q) return '';
        var mine = p.answers.hasOwnProperty(id) ? p.answers[id] : null, right = mine === q.answer;
        return '<article class="pl-rq ' + (mine === null ? 'skip' : right ? 'ok' : 'no') + '"><h4>שאלה ' + (n + 1) + ' · ' + (mine === null ? 'לא נענתה' : right ? 'נכון' : 'לא נכון') + '</h4>' +
          (q.passage && n === 0 ? '<details class="pl-pass"><summary>הקטע</summary><p class="english-text" dir="ltr">' + esc(q.passage) + '</p></details>' : '') +
          '<p class="english-text" dir="ltr">' + esc(q.prompt) + '</p><ol class="pl-ropts">' + q.options.map(function (o, k) {
            return '<li class="' + (k === q.answer ? 'right' : k === mine ? 'mine' : '') + '" dir="ltr">' + esc(o) + (k === q.answer ? ' <span dir="rtl">✓ התשובה</span>' : k === mine ? ' <span dir="rtl">· הבחירה שלך</span>' : '') + '</li>';
          }).join('') + '</ol><p class="pl-why">' + esc(q.explanation || '') + '</p></article>';
      }).join('') + '</details>';
    }).join('');
    var vocabRows = (p.vocab || []).map(function (it) {
      var right = it.selected === it.answer;
      return '<li class="' + (right ? 'ok' : 'no') + '"><b dir="ltr">' + esc(it.word) + '</b> = ' + esc(it.options[it.answer]) + (right ? '' : ' <span class="muted">(' + (it.selected === -1 ? 'לא ידעת' : 'בחרת: ' + esc(it.options[it.selected])) + ')</span>') + '</li>';
    }).join('');
    reportScreen.innerHTML = '<div class="panel report-card pl-report"><p class="eyebrow">תוצאות מבדק הרמה</p>' +
      '<div class="pl-score"><div><span class="pl-num">' + p.score + '</span><span class="pl-range">טווח משוער <bdi dir="ltr">' + lo + '–' + hi + '</bdi></span></div><div><span class="pl-band">' + esc(p.band) + '</span><span class="muted">' + esc(p.readiness) + '</span></div></div>' +
      '<div class="pl-scale"><span class="pl-pin" style="--x:' + pin + '%"></span><ol>' + scale + '</ol></div>' +
      '<p class="muted small">הערכה לפי ' + p.total + ' שאלות ברמות קושי שהותאמו לך, על סולם 50–150 של אמירנט. החלוקה לרמות היא הנפוצה במוסדות; את סף הפטור קובע כל מוסד. זה לא ציון רשמי.</p>' +
      '<h2>לפי סוג שאלה</h2><ul class="pl-types">' + types + '</ul>' +
      '<p><b>הכי חזק:</b> ' + esc(skillLabel(strong)) + ' · <b>הכי כדאי לחזק:</b> ' + esc(skillLabel(weak)) + '. התרגול, המילים והסימולציות כבר מותאמים לרמות האלה ויתעדכנו אחרי כל תשובה.</p>' +
      '<h2>מסלול המבדק</h2><ul class="pl-path">' + path + '</ul>' +
      '<h2>כל השאלות, עם הסברים</h2>' + review +
      (vocabRows ? '<details class="pl-rev"><summary>אוצר מילים · ' + p.stats.vocabulary.correct + '/' + p.stats.vocabulary.answered + '</summary><ul class="pl-vlist">' + vocabRows + '</ul></details>' : '') +
      '<div class="pl-modes"><button class="button primary" type="button" data-action="open-dashboard">לסביבת הלמידה</button><button class="button secondary" type="button" data-action="start-recommended-practice">לתרגל עכשיו: ' + esc(skillLabel(weak)) + '</button><button class="button secondary" type="button" data-action="retake-placement">מבדק נוסף</button></div></div>';
    reportScreen.scrollIntoView({block:'start'});
  }

  function metricsFor(skill) {
    var items = state.history.filter(function (entry) { return entry.skill === skill; });
    if (!items.length && state.placement && state.placement.stats[skill]) {
      var placed = state.placement.stats[skill];
      return {answered:placed.answered,correct:placed.correct,accuracy:placed.accuracy,source:'placement'};
    }
    var correct = items.filter(function (entry) { return entry.correct; }).length;
    return {answered:items.length,correct:correct,accuracy:items.length ? correct / items.length : 0,source:'practice'};
  }

  // Weakest = lowest adaptive level among skills with any data; ties go to lower accuracy.
  // (Placement sections ask different numbers of questions per skill, so counts must not decide.)
  function weakSection() {
    return ['sentence','reading','restatement'].sort(function (a, b) {
      var ma = metricsFor(a), mb = metricsFor(b);
      if (!ma.answered !== !mb.answered) return ma.answered ? 1 : -1;   // a section never practised comes first
      return abilityFor(a) - abilityFor(b) || ma.accuracy - mb.accuracy;
    })[0];
  }

  function getWeakSkill() {
    return skills.slice().sort(function (a,b) {
      var ma = metricsFor(a);
      var mb = metricsFor(b);
      if (!ma.answered !== !mb.answered) return ma.answered ? -1 : 1;
      return abilityFor(a) - abilityFor(b) || ma.accuracy - mb.accuracy;
    })[0];
  }

  function recommendation() {
    var weak = getWeakSkill();
    var metric = metricsFor(weak);
    if (!metric.answered) return 'התחילו בתרגול ' + skillLabel(weak) + ' כדי לאסוף נתוני ביצוע ראשונים.';
    var count = weak === 'vocabulary' ? 'למדו 10 מילים חדשות וחזרו על מילים שמועד החזרה שלהן הגיע.' :
      'פתרו 8 שאלות ב' + skillLabel(weak) + ' ועיינו בהסברים לאחר כל תשובה.';
    return 'ב' + skillLabel(weak) + ' הדיוק שלך הוא ' + percent(metric.accuracy) + '%. ' + count;
  }

  function masteredCount() {
    return content.words.filter(function (word) {
      var progress = state.wordProgress[word.id];
      return progress && progress.status === 'mastered';
    }).length;
  }

  // The flashcard queue: words due for review (oldest first), then words still in learning,
  // then new words closest to the current vocabulary level, common words before rare ones.
  function vocabTarget() { return abilityFor('vocabulary'); }
  function adaptiveWordQueue() {
    var now = Date.now(), target = vocabTarget();
    var freq = {high:0, medium:1, low:2};
    var due = [], learning = [], fresh = [];
    content.words.forEach(function (word) {
      var p = state.wordProgress[word.id];
      if (p && p.status === 'mastered' && !(p.dueAt && p.dueAt <= now)) return;
      if (p && p.dueAt && p.dueAt <= now) due.push(word);
      else if (p && p.status === 'learning') learning.push(word);
      else if (!p || p.status === 'new') fresh.push(word);
    });
    due.sort(function (a,b) {
      var pa = state.wordProgress[a.id], pb = state.wordProgress[b.id];
      return (pb.weak ? 1 : 0) - (pa.weak ? 1 : 0) || ((pb.wrong || 0) - (pb.right || 0)) - ((pa.wrong || 0) - (pa.right || 0)) || pa.dueAt - pb.dueAt;
    });
    learning.sort(function (a,b) { return state.wordProgress[a.id].dueAt - state.wordProgress[b.id].dueAt; });
    // A fixed pseudo-random order inside each band, so topics and letters are mixed but the queue stays stable.
    var mix = function (id) { var h = 2166136261; for (var k = 0; k < id.length; k++) h = Math.imul(h ^ id.charCodeAt(k), 16777619); h ^= h >>> 13; h = Math.imul(h, 2246822507); return (h ^ (h >>> 16)) >>> 0; };
    var band = function (w) { return Math.round(Math.abs(plWordLevel(w) - target)); };
    fresh.sort(function (a,b) {
      return band(a) - band(b) || (freq[a.frequency] || 1) - (freq[b.frequency] || 1) || mix(a.id) - mix(b.id);
    });
    return {due:due, learning:learning, fresh:fresh, ids:due.concat(fresh.slice(0, 40), learning).map(function (w) { return w.id; })};
  }

  function dueWords() {
    var now = Date.now();
    return content.words.filter(function (word) {
      var progress = state.wordProgress[word.id];
      return progress && progress.dueAt && progress.dueAt <= now && progress.status !== 'mastered';
    });
  }

  function streakCount() {
    var count = 0;
    var day = new Date();
    if (!state.activityDays[todayKey(day)]) day.setDate(day.getDate() - 1);
    while (state.activityDays[todayKey(day)]) {
      count++;
      day.setDate(day.getDate() - 1);
    }
    return count;
  }

  function renderDashboard() {
    var weak = getWeakSkill();
    var skillsHtml = skills.map(function (skill) {
      var m = metricsFor(skill);
      return '<div class="level-row"><strong>' + esc(skillLabel(skill)) + '</strong><div class="mini-bar"><span style="width:' + percent(m.accuracy) + '%"></span></div><span>' + (m.answered ? percent(m.accuracy) + '%' : 'חדש') + '</span><span class="tag">רמה ' + targetDifficulty(skill) + '/5</span></div>';
    }).join('');
    var weakLesson = lessonById({sentence:'sentence',restatement:'restatement',reading:'reading',vocabulary:'vocabulary',grammar:'grammar'}[weak]);
    var qCount = state.history.length;
    var correct = state.history.filter(function (entry) { return entry.correct; }).length;
    var accuracy = qCount ? Math.round((correct / qCount) * 100) : null;
    var placementLevel = state.placement ? (state.placement.v === 2 ? state.placement.score + ' · ' + state.placement.band : levelNames[state.placement.level]) : '—';
    var vocabTotal = content.words.length;
    var simRows = state.simulations.slice(-3).reverse().map(function (sim) {
      return '<li>' + formatDate(sim.at) + ' · ' + sim.correct + '/' + sim.total + ' תשובות נכונות</li>';
    }).join('') || '<li>הסימולציות שהשלמת יופיעו כאן.</li>';
    var courseState = courseProgress();
    var coursePanel = courseLessons.length ? '<article class="panel wide course-panel"><h3>הקורס שלי · ' + courseState.done + '/' + courseState.total + ' שיעורים</h3>' +
      '<div class="progress-track"><span style="width:' + Math.round((courseState.done / Math.max(1,courseState.total)) * 100) + '%"></span></div>' +
      (courseState.next ? '<p>השיעור הבא: <b>' + esc(courseState.next.title) + '</b> · ' + esc(courseState.next.subtitle) + '</p><button class="button primary" type="button" data-action="open-course" data-lesson="' + esc(courseState.next.id) + '">להמשיך בקורס</button>' :
        '<p>סיימתם את כל השיעורים. עכשיו מתרגלים: סימולציות מלאות ותרגול בתחום החלש.</p><button class="button secondary" type="button" data-view="course">לחזור לשיעורים</button>') + '</article>' : '';
    var P = estimatedScore(), hero;
    if (P) {
      var lo = Math.max(50, P.score - P.margin), hi = Math.min(150, P.score + P.margin);
      var scale = PL_BANDS.map(function (bd, i) {
        return '<li class="' + (i === P.bandIndex ? 'on' : '') + '" style="--w:' + (bd[1] - bd[0] + 1) + '"><b>' + bd[2] + '</b><span dir="ltr">' + bd[0] + '–' + bd[1] + '</span></li>';
      }).join('');
      var toExempt = 134 - P.score;
      var next = PL_BANDS[P.bandIndex + 1];
      var goal = toExempt <= 0 ? 'ברמת פטור. עכשיו שומרים על דיוק וקצב.' :
        'עוד <b>' + toExempt + '</b> נקודות לפטור' + (next && next[2] !== 'פטור' ? ', ' + (next[0] - P.score) + ' לרמת ' + next[2] : '') + '.';
      var daysLeft = state.plan.examDate ? planDiff(todayKey(), state.plan.examDate) : -1;
      hero = '<section class="panel dh"><div class="dh-top">' +
        '<div class="dh-cell dh-score"><span class="dh-k">ציון משוער</span><b>' + P.score + '</b><span class="dh-s">טווח <bdi dir="ltr">' + lo + '–' + hi + '</bdi></span></div>' +
        '<div class="dh-cell dh-band"><span class="dh-k">רמה</span><b>' + esc(P.band) + '</b><span class="dh-s">' + goal + '</span></div>' +
        (daysLeft >= 0 ? '<button class="dh-cell dh-days" type="button" data-view="plan"><span class="dh-k">לבחינה</span><b>' + daysLeft + '</b><span class="dh-s">' + (daysLeft === 1 ? 'יום' : 'ימים') + '</span></button>' : '') +
        '</div><div class="pl-scale"><span class="pl-pin" style="--x:' + Math.round((P.score - 50) / 100 * 1000) / 10 + '%"></span><ol>' + scale + '</ol></div>' +
        '<p class="dh-note">' + (P.sims ? 'לפי ' + (P.count === 1 ? 'הסימולציה האחרונה' : P.count + ' המדידות האחרונות (' + (P.sims === 1 ? 'סימולציה אחת' : P.sims + ' סימולציות') + (P.count > P.sims ? ' ומבדק הרמה' : '') + '), האחרונה שוקלת הכי הרבה') + ' · עודכן ' + formatDate(P.last.at) : 'לפי המבדק מ־' + formatDate(P.last.at) + ' · יתעדכן אחרי כל סימולציה מלאה') + '. הערכה לתרגול, לא ציון רשמי. <button class="linkish" type="button" data-action="retake-placement">מבדק חוזר</button></p></section>';
    } else {
      hero = '<section class="panel dh"><div class="dh-top"><div class="dh-cell dh-band"><span class="dh-k">רמה משוערת</span><b>' + esc(placementLevel) + '</b><span class="dh-s">המבדק עודכן: 6 פרקים אדפטיביים וציון בסולם של הבחינה.</span></div></div>' +
        '<p class="dh-note"><button class="button primary" type="button" data-action="retake-placement">למבדק החדש</button></p></section>';
    }
    // Home: the score, one "continue" button, the three sections, words and a full simulation. Nothing else.
    var weakSec = weakSection();
    var planOn = state.plan && state.plan.examDate && state.plan.startDate && planDiff(todayKey(), state.plan.examDate) > 0;
    var cont = planOn ?
      '<button class="home-go" type="button" data-view="session"><b>השיעור של היום</b><span>מילים, שאלות וחזרה על טעויות לפי התוכנית שלך</span></button>' :
      '<button class="home-go" type="button" data-view="sec-' + weakSec + '"><b>להמשיך לתרגל: ' + esc(SECTION_NAMES[weakSec]) + '</b><span>התחום שהכי כדאי לחזק עכשיו</span></button>';
    var card = function (type) {
      var m = metricsFor(type);
      return '<button class="home-sec" type="button" data-view="sec-' + type + '"><b>' + esc(SECTION_NAMES[type]) + '</b>' +
        '<span class="home-bar"><i style="width:' + (m.answered ? percent(m.accuracy) : 0) + '%"></i></span>' +
        '<small>רמה ' + targetDifficulty(type) + '/5 · ' + (m.answered ? percent(m.accuracy) + '% נכונות' : 'עוד לא תרגלת') + '</small></button>';
    };
    var due = dueWords().length;
    var lastSim = state.simulations.filter(function (r) { return typeof r.score === 'number'; }).slice(-1)[0];
    root.innerHTML = hero + cont + examPanelMarkup() +
      '<div class="home-secs">' + card('sentence') + card('reading') + card('restatement') + '</div>' +
      '<div class="home-more">' +
      '<button class="home-tile" type="button" data-view="vocabulary"><b>מילים</b><small>' + masteredCount().toLocaleString('he-IL') + ' ידועות' + (due ? ' · ' + due + ' לחזרה' : '') + '</small></button>' +
      '<button class="home-tile" type="button" data-view="simulation"><b>סימולציה מלאה</b><small>' + (lastSim ? 'האחרונה: ' + lastSim.score : 'כמו הבחינה, אדפטיבית') + '</small></button></div>' +
      '<p class="home-links"><button class="linkish" type="button" data-view="plan">תוכנית עד הבחינה</button> · <button class="linkish" type="button" data-view="mistakes">הטעויות שלי</button> · <button class="linkish" type="button" data-view="course">טיפים לכל פרק</button></p>';
  }

  // ---- Mistake review: every question whose latest attempt was wrong, the traps behind them,
  // and the words and terms to go over again ----
  var mistakeFilter = 'all';
  var mistakeShown = 20;

  function mistakeEntries() {
    var last = {};
    var pa = state.placement && state.placement.answers, at = state.placement && state.placement.completedAt || 0;
    if (pa) Object.keys(pa).forEach(function (id) {
      var q = questionById(id), saved = pa[id];
      if (!q) return;
      var idx = saved && typeof saved === 'object' ? saved.selected : saved;
      var ok = saved && typeof saved === 'object' ? !!saved.correct : idx === q.answer;
      last[id] = {id:id, correct:ok, selected:typeof idx === 'number' && q.options ? q.options[idx] : null, at:at, source:'placement'};
    });
    state.history.forEach(function (h) { if (h.id && !/^word-/.test(h.id) && questionById(h.id)) last[h.id] = h; });
    return Object.keys(last).map(function (id) { return last[id]; }).filter(function (h) { return !h.correct && !resetHides(questionById(h.id), h.at); })
      .sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
  }

  function trapStats(entries) {
    var traps = {}, cats = {}, qtypes = {};
    entries.forEach(function (h) {
      var q = questionById(h.id);
      if (!q) return;
      if (Array.isArray(q.traps) && q.options) {
        var idx = q.options.indexOf(h.selected);
        if (idx !== -1 && q.traps[idx] && q.traps[idx] !== '—') traps[q.traps[idx]] = (traps[q.traps[idx]] || 0) + 1;
      }
      if (q.type === 'sentence' && q.category) cats[q.category] = (cats[q.category] || 0) + 1;
      if (q.type === 'reading' && q.qtype) qtypes[q.qtype] = (qtypes[q.qtype] || 0) + 1;
    });
    return {traps:traps, cats:cats, qtypes:qtypes};
  }

  function mistakeTerms(entries) {
    var bankByWord = {};
    content.words.forEach(function (w) { bankByWord[w.word.toLowerCase()] = w; });
    var seen = {}, out = [];
    entries.forEach(function (h) {
      var q = questionById(h.id);
      ((q && q.terms) || []).forEach(function (t) {
        var key = String(t).toLowerCase().trim();
        if (!key || seen[key]) return;
        seen[key] = 1;
        out.push({term:t, word:bankByWord[key] || null});
      });
    });
    return out;
  }

  function renderMistakes() {
    var all = mistakeEntries();
    var types = [['all','הכול'],['sentence','השלמת משפטים'],['restatement','ניסוח מחדש'],['reading','הבנת הנקרא'],['grammar','דקדוק'],['wordFormation','יצירת מילה'],['listening','האזנה']];
    var count = function (t) { return t === 'all' ? all.length : all.filter(function (h) { var q = questionById(h.id); return q && q.type === t; }).length; };
    var savedIds = Object.keys(state.saved || {}).filter(function (id) { return questionById(id); }).sort(function (a, b) { return state.saved[b] - state.saved[a]; });
    var list = mistakeFilter === 'saved' ? savedIds.map(function (id) { var h = all.filter(function (x) { return x.id === id; })[0]; return h || {id:id, saved:true, at:state.saved[id]}; }) :
      mistakeFilter === 'all' ? all : all.filter(function (h) { var q = questionById(h.id); return q && q.type === mistakeFilter; });
    var stats = trapStats(all);
    var LESSON_FOR_TRAP = {'היפוך סיבה ותוצאה':'db02','שינוי זמן':'db01','שינוי מידה או כמות':'db03','היפוך שלילה':'db04','שינוי תנאי או ודאות':'db09','החלפת נושא או תפקידים':'db12'};
    var trapRows = Object.keys(stats.traps).sort(function (a, b) { return stats.traps[b] - stats.traps[a]; }).slice(0, 6).map(function (t) {
      var lesson = LESSON_FOR_TRAP[t] && lessonById(LESSON_FOR_TRAP[t]);
      return '<li><b>' + esc(t) + '</b><span class="pill">×' + stats.traps[t] + '</span>' + (lesson ? '<button class="button secondary" type="button" data-action="open-course" data-lesson="' + esc(lesson.id) + '">לשיעור</button>' : '') + '</li>';
    }).join('');
    var CAT_HE = {vocabulary:'משמעות מילה',connector:'מילות קישור',phrase:'צירופים קבועים'};
    var QT_HE = {'main-idea':'רעיון מרכזי',detail:'פרט',inference:'הסקה',vocabulary:'מילה בהקשר',reference:'הפניה',purpose:'מטרת המחבר',attitude:'עמדה וטון',title:'כותרת',except:'EXCEPT / NOT'};
    var weakSpots = Object.keys(stats.cats).map(function (c) { return [CAT_HE[c] || c, stats.cats[c]]; })
      .concat(Object.keys(stats.qtypes).map(function (c) { return ['קריאה · ' + (QT_HE[c] || c), stats.qtypes[c]]; }))
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6).map(function (r) { return '<li>' + esc(r[0]) + '<span class="pill">×' + r[1] + '</span></li>'; }).join('');
    var terms = mistakeTerms(all).slice(0, 40).map(function (t) {
      return '<li class="term-chip"><b dir="ltr">' + esc(t.term) + '</b>' + (t.word ? '<span>' + esc(t.word.translation.split(';')[0]) + '</span>' : '') + '</li>';
    }).join('');
    var hardWords = content.words.filter(function (w) { return bookStatus(w) === 'hard'; });
    var cards = list.slice(0, mistakeShown).map(function (h) {
      var q = questionById(h.id);
      var right = isTyped(q) ? q.accepted.join(' / ') : q.options[q.answer];
      return '<article class="mistake-card' + (h.saved ? ' saved' : '') + '"><div class="question-meta"><span class="tag">' + esc(skillLabel(q.skill)) + '</span><span class="tag">רמה ' + q.difficulty + '</span>' +
        (h.at ? '<span class="tag">' + formatDate(h.at) + (h.source === 'placement' ? ' · מבדק רמה' : '') + '</span>' : '') + '</div>' +
        (q.passage && q.type !== 'listening' ? '<details class="mistake-passage"><summary>הקטע</summary><div class="english-text" dir="ltr">' + passageParagraphs(q.passage) + '</div></details>' : '') +
        '<p class="question-prompt english-text" dir="ltr">' + esc(q.prompt) + '</p>' +
        (h.saved ? '' : '<p class="mistake-answer wrong">התשובה שלך: <bdi dir="ltr">' + esc(h.selected == null || h.selected === '' ? 'לא נענתה' : h.selected) + '</bdi></p>') +
        '<p class="mistake-answer right">התשובה הנכונה: <bdi dir="ltr">' + esc(right) + '</bdi></p>' +
        '<details><summary>הסבר</summary><p>' + esc(q.explanation || '') + '</p>' + trapsMarkup(q) + '</details>' +
        '<button class="button secondary" type="button" data-action="retry-question" data-qid="' + esc(q.id) + '">לנסות שוב</button></article>';
    }).join('');
    root.innerHTML = '<div class="view-title"><div><h2>תחקור וחזרה על טעויות</h2><p>כל שאלה שהתשובה האחרונה שלך עליה הייתה שגויה, המלכודות שתפסו אותך, והמילים והמושגים שכדאי לחזור עליהם. תשובה נכונה בניסיון חוזר מוציאה את השאלה מהרשימה.</p></div></div>' +
      '<div class="grid"><article class="panel"><div class="metric">' + all.length + '</div><div class="metric-label">שאלות לתיקון</div></article>' +
      '<article class="panel"><div class="metric">' + hardWords.length + '</div><div class="metric-label">מילים שסימנת "עוד לא"</div></article>' +
      '<article class="panel"><div class="metric">' + mistakeTerms(all).length + '</div><div class="metric-label">מילים ומושגים מהטעויות</div></article></div>' +
      (all.length ? '<section class="panel mistakes-actions"><button class="button primary" type="button" data-action="practice-mistakes">לתרגל את הטעויות ←</button>' +
        '<button class="button secondary" type="button" data-action="review-hard-words"' + (hardWords.length ? '' : ' disabled') + '>לחזור על המילים הקשות במילון</button></section>' : '') +
      '<div class="grid two">' +
      '<section class="panel"><h3>המלכודות שתפסו אותך</h3>' + (trapRows ? '<ul class="trap-stats">' + trapRows + '</ul>' : '<p class="muted">עוד אין מספיק טעויות בניסוח מחדש כדי לזהות דפוס.</p>') + '</section>' +
      '<section class="panel"><h3>איפה הכי קשה לך</h3>' + (weakSpots ? '<ul class="trap-stats">' + weakSpots + '</ul>' : '<p class="muted">יופיע אחרי כמה טעויות בהשלמת משפטים ובהבנת הנקרא.</p>') + '</section></div>' +
      '<section class="panel"><h3>מילים ומושגים מהטעויות</h3>' + (terms ? '<ul class="term-chips">' + terms + '</ul>' : '<p class="muted">המילים והמבנים שהופיעו בשאלות שטעית בהן יופיעו כאן.</p>') + '</section>' +
      '<section class="panel"><div class="mistake-filters">' + types.map(function (t) {
        var n = count(t[0]);
        return n || t[0] === 'all' ? '<button type="button" data-action="mistake-filter" data-filter="' + t[0] + '" aria-pressed="' + (mistakeFilter === t[0]) + '">' + t[1] + ' · ' + n + '</button>' : '';
      }).join('') + (savedIds.length ? '<button type="button" data-action="mistake-filter" data-filter="saved" aria-pressed="' + (mistakeFilter === 'saved') + '">★ שמורות · ' + savedIds.length + '</button>' : '') + '</div>' +
      (cards ? '<div class="mistake-list">' + cards + '</div>' : '<div class="empty-state">אין כרגע טעויות פתוחות. כל הכבוד! המשיכו לתרגל, וכל טעות חדשה תופיע כאן לתחקור.</div>') +
      (list.length > mistakeShown ? '<button class="button secondary" type="button" data-action="mistakes-more">להציג עוד ' + Math.min(20, list.length - mistakeShown) + '</button>' : '') + '</section>';
  }

  function backupMarkup() {
    return '<section class="panel backup-panel"><h3>גיבוי והעברה בין מכשירים</h3><p>ההתקדמות נשמרת בדפדפן הזה. אפשר להוריד קובץ גיבוי ולטעון אותו במחשב או בטלפון אחר.</p>' +
      '<div class="practice-tools"><button class="button secondary" type="button" data-action="export-progress">הורדת גיבוי</button>' +
      '<button class="button secondary" type="button" data-action="import-progress">טעינת גיבוי</button><input id="import-file" type="file" accept="application/json,.json" hidden></div></section>';
  }

  function renderAnalytics() {
    var rows = skills.map(function (skill) {
      var m = metricsFor(skill);
      return '<div class="level-row"><strong>' + esc(skillLabel(skill)) + '</strong><div class="mini-bar"><span style="width:' + percent(m.accuracy) + '%"></span></div><span>' + (m.answered ? percent(m.accuracy) + '%' : '—') + '</span></div>';
    }).join('');
    var recent = state.history.slice(-12).reverse().map(function (entry) {
      return '<li><b>' + esc(skillLabel(entry.skill)) + '</b> · ' + (entry.correct ? 'נכון' : 'דורש חזרה') + ' · ' + formatDate(entry.at) + '</li>';
    }).join('') || '<li>לא נרשמו עדיין תשובות תרגול.</li>';
    var sims = state.simulations.slice().reverse().map(function (sim) {
      return '<li><b>' + formatDate(sim.at) + '</b> · ' + sim.correct + '/' + sim.total + ' שאלות נכונות · ' + esc(sim.mode === 'timed' ? 'מתוזמנת' : 'ללא הגבלת זמן') + '</li>';
    }).join('') || '<li>לא הושלמו עדיין סימולציות.</li>';
    var days = [];
    for (var offset = 6; offset >= 0; offset--) {
      var date = new Date();
      date.setDate(date.getDate() - offset);
      var key = todayKey(date);
      var entries = state.history.filter(function (entry) {
        return todayKey(new Date(entry.at)) === key;
      });
      var dayCorrect = entries.filter(function (entry) { return entry.correct; }).length;
      var dayAccuracy = entries.length ? dayCorrect / entries.length : 0;
      days.push('<div class="level-row"><strong>' + esc(date.toLocaleDateString('he-IL',{day:'numeric',month:'short'})) + '</strong><div class="mini-bar"><span style="width:' + percent(dayAccuracy) + '%"></span></div><span>' + (entries.length ? percent(dayAccuracy) + '% · ' + entries.length : '—') + '</span></div>');
    }
    root.innerHTML = '<div class="view-title"><div><h2>התקדמות וניתוח ביצועים</h2><p>המדדים מחושבים מהתשובות שנשמרו במכשיר הזה.</p></div></div>' +
      '<div class="grid"><article class="panel wide"><h3>דיוק לפי מיומנות</h3><div class="level-list">' + rows + '</div></article>' +
      '<article class="panel wide"><h3>דיוק בשבעת הימים האחרונים</h3><div class="level-list">' + days.join('') + '</div><p class="muted small">לכל יום מוצגים אחוז התשובות הנכונות ומספר התשובות שנענו.</p></article>' +
      '<article class="panel"><h3>אוצר מילים</h3><p>' + masteredCount() + ' מילים משולטות מתוך ' + content.words.length + ' במאגר המקורי.</p><p>' + dueWords().length + ' מילים ממתינות לתרגול חוזר.</p><p>' + content.words.filter(function (word) { return !!state.wordProgress[word.id]; }).length + ' מילים קיבלו סטטוס למידה.</p></article>' +
      '<article class="panel"><h3>תשובות אחרונות</h3><ul class="result-list">' + recent + '</ul></article>' +
      '<article class="panel"><h3>היסטוריית סימולציות</h3><ul class="result-list">' + sims + '</ul></article></div>' + backupMarkup();
  }

  function getWordProgress(wordId) {
    return state.wordProgress[wordId] || {status:'new',reps:0,interval:0,ease:2.5,dueAt:0,favorite:false};
  }

  function wordStatus(word) {
    var progress = getWordProgress(word.id);
    if (progress.status === 'mastered') return 'mastered';
    if (progress.weak) return 'weak';
    if (progress.dueAt && progress.dueAt <= Date.now()) return 'due';
    return progress.status || 'new';
  }

  function wordStatusName(status) {
    return {new:'חדשה',learning:'בלמידה',mastered:'✓ ידועה',due:'לחזרה',weak:'⚠ מתקשה'}[status] || status;
  }

  // "✓ ידועה" / "⚠ מתקשה" next to a term, from the bank word or the dictionary entry with that spelling.
  function termBadge(term) {
    var w = lookupWord(term), ids = ['wiktionary:' + term];
    if (w) ids.unshift(w.id);
    for (var i = 0; i < ids.length; i++) {
      var p = state.wordProgress[ids[i]];
      if (p && p.status === 'mastered') return '<span class="word-badge known">✓ ידועה</span>';
      if (p && p.weak) return '<span class="word-badge weak">⚠ מתקשה</span>';
    }
    return '';
  }

  function normalizeDictionaryText(value) {
    return String(value || '').normalize('NFD').replace(/[\u0591-\u05c7]/g, '').toLowerCase().trim();
  }

  function renderDictionaryCard() {
    var container = document.getElementById('wiktionary-card');
    if (!container) return;
    var entry = wiktionaryEntries[dictionaryIndex];
    if (!entry) {
      container.innerHTML = '<p class="empty-state">מילון העזר לא זמין כרגע.</p>';
      return;
    }
    var words = [];
    entry.translations.forEach(function (translation) {
      if (words.indexOf(translation.word) === -1) words.push(translation.word);
    });
    var progress = getWordProgress('wiktionary:' + entry.term);
    var due = wiktionaryEntries.filter(function (item) {
      var saved = state.wordProgress['wiktionary:' + item.term];
      return saved && saved.dueAt && saved.dueAt <= Date.now() && saved.status !== 'mastered';
    });
    container.innerHTML = '<article class="flashcard dictionary-card" tabindex="-1"><span class="tag">Wiktionary · ' +
      (dictionaryIndex + 1) + ' / ' + wiktionaryEntries.length + '</span><h3 class="flash-word">' + esc(entry.term) + '</h3>' +
      (dictionaryRevealed ? '<p class="flash-translation" dir="rtl">' + words.map(esc).join(' · ') + '</p>' :
      '<p class="muted">מה המשמעות בעברית?</p>') +
      '<div class="flash-controls">' + (dictionaryRevealed ? '' : '<button type="button" data-action="dictionary-reveal">חשיפת התרגום</button>') +
      '<button class="known" type="button" data-action="dictionary-rate" data-rating="known">ידעתי</button>' +
      '<button class="difficult" type="button" data-action="dictionary-rate" data-rating="difficult">קשה לי</button>' +
      '<button type="button" data-action="dictionary-previous"' + (dictionaryIndex === 0 ? ' disabled' : '') + '>הקודמת</button>' +
      '<button type="button" data-action="dictionary-next"' + (dictionaryIndex === wiktionaryEntries.length - 1 ? ' disabled' : '') + '>הבאה</button>' +
      '<button type="button" data-action="dictionary-due"' + (due.length ? '' : ' disabled') + '>לחזרה (' + due.length + ')</button></div>' +
      '<p class="muted small">חזרה הבאה: ' + (progress.dueAt ? formatDate(progress.dueAt) : 'לא תוזמנה עדיין') + '</p></article>';
  }

  function renderWiktionaryResults(query) {
    var results = document.getElementById('wiktionary-search-results');
    if (!results) return;
    if (!wiktionaryEntries.length) {
      results.innerHTML = '<p class="empty-state">מילון העזר לא זמין כרגע.</p>';
      return;
    }
    var normalized = normalizeDictionaryText(query);
    if (normalized.length < 2) {
      results.innerHTML = '<p class="muted small">הקלידו לפחות שתי אותיות כדי לחפש במילון.</p>';
      return;
    }
    var matches = wiktionaryEntries.map(function (entry, index) {
      var matchesQuery = normalizeDictionaryText(entry.term).indexOf(normalized) !== -1 ||
        entry.translations.some(function (translation) {
          return normalizeDictionaryText(translation.word).indexOf(normalized) !== -1;
        });
      return matchesQuery ? {entry:entry,index:index} : null;
    }).filter(function (match) {
      return match !== null;
    });
    var visible = matches.slice(0, 20);
    var rows = visible.map(function (match) {
      var entry = match.entry;
      var words = [];
      var parts = [];
      var romanizations = [];
      entry.translations.forEach(function (translation) {
        if (words.indexOf(translation.word) === -1) words.push(translation.word);
        if (translation.partOfSpeech && parts.indexOf(translation.partOfSpeech) === -1) parts.push(translation.partOfSpeech);
        if (translation.romanization && romanizations.indexOf(translation.romanization) === -1) romanizations.push(translation.romanization);
      });
      return '<article class="wiktionary-row"><div class="wiktionary-term">' + esc(entry.term) + ' ' + termBadge(entry.term) + '</div>' +
        '<p class="wiktionary-translation" dir="rtl">' + words.map(esc).join(' · ') + '</p>' +
        '<p class="wiktionary-meta">' + esc(parts.join(', ')) + (romanizations.length ? ' · ' + esc(romanizations.join(', ')) : '') + '</p>' +
        '<button type="button" class="button secondary" data-action="dictionary-select" data-dictionary-index="' + match.index + '">לכרטיסייה</button></article>';
    }).join('');
    results.innerHTML = '<p class="muted small">מוצגות ' + visible.length + ' מתוך ' + matches.length + ' התאמות' +
      (matches.length > visible.length ? ' (עד 20 בכל חיפוש).' : '.') + '</p>' +
      (rows || '<p class="empty-state">לא נמצאו התאמות. נסו מונח אחר באנגלית או בעברית.</p>');
  }

  function renderVocabulary() {
    if (vocabTab === 'book') return renderBook();
    var units = Array.from(new Set(content.words.map(function (word) { return word.unit; }))).sort();
    var parts = Array.from(new Set(content.words.map(function (word) { return word.partOfSpeech; }))).sort();
    var difficulties = ['beginner','intermediate','advanced'];
    var filtered = content.words.filter(function (word) {
      var progress = getWordProgress(word.id);
      var query = (vocabFilters.query || '').trim().toLowerCase();
      var searchable = [word.word,word.translation,word.exampleSentence].join(' ').toLowerCase();
      if (query && searchable.indexOf(query) === -1) return false;
      if (vocabFilters.unit && word.unit !== vocabFilters.unit) return false;
      if (vocabFilters.part && word.partOfSpeech !== vocabFilters.part) return false;
      if (vocabFilters.difficulty && word.difficulty !== vocabFilters.difficulty) return false;
      if (vocabFilters.frequency && word.frequency !== vocabFilters.frequency) return false;
      if (vocabFilters.status === 'favorites' && !progress.favorite) return false;
      if (vocabFilters.status === 'due' && wordStatus(word) !== 'due') return false;
      if (vocabFilters.status && ['new','learning','mastered','weak'].indexOf(vocabFilters.status) !== -1 && wordStatus(word) !== vocabFilters.status) return false;
      return true;
    });
    var unitsHtml = '<option value="">כל היחידות</option>' + units.map(function (unit) { return '<option value="' + esc(unit) + '">' + esc(unit) + '</option>'; }).join('');
    var partsHtml = '<option value="">כל סוגי המילים</option>' + parts.map(function (part) { return '<option value="' + esc(part) + '">' + esc(part) + '</option>'; }).join('');
    var shown = vocabFilters.shown || 60;
    var rows = filtered.slice(0, shown).map(function (word) {
      var status = wordStatus(word);
      return '<article class="vocab-row"><div><div class="vocab-word">' + esc(word.word) + ' ' + termBadge(word.word) + '</div>' +
        '<div class="vocab-detail">' + esc(word.translation) + (word.pronunciation ? ' · ' + esc(word.pronunciation) : '') + '</div>' +
        '<div class="vocab-detail" dir="ltr" lang="en">' + esc(word.exampleSentence) + '</div>' +
        '<span class="tag">' + esc(word.unit) + '</span><span class="tag">' + esc(wordStatusName(status)) + '</span><span class="tag">' + esc(wordLevelTag(word)) + '</span></div>' +
        '<button type="button" data-action="focus-word" data-word="' + esc(word.id) + '">כרטיסייה</button></article>';
    }).join('');
    var queue = adaptiveWordQueue();
    cardQueue = queue.ids.length ? queue.ids : content.words.map(function (word) { return word.id; });
    // Cards passed over this visit go to the back of the queue.
    cardQueue = cardQueue.filter(function (id) { return cardSkip.indexOf(id) === -1; }).concat(cardSkip.filter(function (id) { return cardQueue.indexOf(id) !== -1; }));
    if (forcedCardId) {
      cardQueue = [forcedCardId].concat(cardQueue.filter(function (id) { return id !== forcedCardId; }));
      forcedCardId = '';
      cardIndex = 0;
    }
    cardIndex = cardQueue.length ? cardIndex % cardQueue.length : 0;
    var currentWord = wordById(cardQueue[cardIndex]);
    var flash = currentWord ? flashcardMarkup(currentWord) : '<div class="empty-state">אין כרגע מילים להצגה.</div>';
    root.innerHTML = vocabTabs() + '<div class="view-title"><div><h2>מרכז אוצר המילים</h2><p>' + content.words.length.toLocaleString('he-IL') + ' מילים עם פירוש ומשפט לדוגמה. הכרטיסיות מתחילות במילים שמחכות לחזרה, ואחריהן מילים חדשות ברמה שלך (כרגע ' + vocabTarget().toFixed(1) + ' מתוך 5). המאגר אינו רשימה רשמית.</p></div></div>' +
      '<div class="grid"><article class="panel"><div class="metric">' + masteredCount() + '/' + content.words.length + '</div><div class="metric-label">מילים שאתה יודע</div></article>' +
      '<article class="panel"><div class="metric">' + dueWords().length + '</div><div class="metric-label">מילים שמועד החזרה שלהן הגיע</div></article>' +
      '<article class="panel"><div class="metric">' + streakCount() + '</div><div class="metric-label">ימי פעילות ברצף</div></article></div>' +
      '<div class="flashcard-wrap">' + flash + '</div>' +
      '<section class="panel vocab-browser"><h3>חיפוש ומסננים</h3><div class="vocab-tools">' +
      '<input id="vocab-search" type="search" placeholder="חיפוש באנגלית, בעברית או בדוגמה" value="' + esc(vocabFilters.query || '') + '" aria-label="חיפוש במאגר">' +
      '<select id="vocab-unit" aria-label="סינון לפי יחידה">' + unitsHtml + '</select>' +
      '<select id="vocab-part" aria-label="סינון לפי סוג מילה">' + partsHtml + '</select>' +
      '<select id="vocab-difficulty" aria-label="סינון לפי רמה"><option value="">כל הרמות</option>' + difficulties.map(function (level) { return '<option value="' + level + '">' + {beginner:'בסיסית (1–2)',intermediate:'בינונית (3)',advanced:'מתקדמת (4–5)'}[level] + '</option>'; }).join('') + '</select>' +
      '<select id="vocab-frequency" aria-label="סינון לפי שכיחות"><option value="">כל התדירויות</option><option value="high">גבוהה</option><option value="medium">בינונית</option><option value="low">נמוכה</option></select>' +
      '<select id="vocab-status" aria-label="סינון לפי מצב למידה"><option value="">כל המצבים</option><option value="new">חדשות</option><option value="learning">בלמידה</option><option value="due">לחזרה</option><option value="mastered">ידועות</option><option value="weak">מתקשה</option><option value="favorites">מועדפות</option></select></div>' +
      '<p class="muted small">נמצאו ' + filtered.length.toLocaleString('he-IL') + ' מתוך ' + content.words.length.toLocaleString('he-IL') + ' מילים' + (filtered.length > shown ? ', מוצגות ' + shown : '') + '.</p><div class="vocab-list">' + (rows || '<div class="empty-state">לא נמצאו מילים לפי המסננים. נסו לשנות את החיפוש.</div>') + '</div>' +
      (filtered.length > shown ? '<button class="button secondary vocab-more" type="button" data-action="vocab-more">להציג עוד ' + Math.min(60, filtered.length - shown) + ' מילים</button>' : '') + '</section>' +
      '<section class="panel wiktionary-browser"><h3>מילון עזר אנגלית–עברית · Wiktionary</h3>' +
      '<p>' + wiktionaryEntries.length.toLocaleString('he-IL') + ' מונחי חיפוש וכרטיסיות ממאגר רחב. המילון אינו רשימת אמירנט רשמית, התרגומים נגזרו ממילון עברי ועשויים להיות תלויי הקשר; הם אינם חלק מהבוחנים.</p>' +
      '<div id="wiktionary-card"></div>' +
      '<label class="sr-only" for="wiktionary-search">חיפוש במילון Wiktionary</label>' +
      '<div class="vocab-tools"><input id="wiktionary-search" type="search" placeholder="חיפוש באנגלית או בעברית" aria-label="חיפוש במילון Wiktionary"></div>' +
      '<div id="wiktionary-search-results" class="wiktionary-results" role="status" aria-live="polite"></div></section>' +
      '<section class="panel practice-vocab"><h3>בדיקת אוצר מילים</h3><p>בחרו כיוון תרגול. האתגר היומי כולל עד 10 מילים ברמה שלך ומילים שממתינות לחזרה.</p><div class="practice-tools"><select id="vocab-mode" aria-label="סוג תרגול אוצר מילים">' +
      '<option value="en-he">אנגלית לעברית</option><option value="he-en">עברית לאנגלית</option><option value="synonym">מילים נרדפות</option><option value="fill">השלמת מילה במשפט</option><option value="context">משמעות בהקשר</option><option value="mixed">אתגר משולב</option><option value="daily">אתגר יומי · 10 מילים</option></select>' +
      '<button class="button primary" type="button" data-action="start-vocab-quiz">להתחיל בוחן מילים</button></div></section>';
    document.getElementById('vocab-unit').value = vocabFilters.unit || '';
    document.getElementById('vocab-part').value = vocabFilters.part || '';
    document.getElementById('vocab-difficulty').value = vocabFilters.difficulty || '';
    document.getElementById('vocab-frequency').value = vocabFilters.frequency || '';
    document.getElementById('vocab-status').value = vocabFilters.status || '';
    document.getElementById('vocab-mode').value = vocabMode;
    renderDictionaryCard();
    renderWiktionaryResults('');
  }

  var BOOK_PAGE = 50;
  var vocabTab = 'cards';
  var book = {letter:'', level:'', status:'', page:0, query:''};
  var bookSorted = null;

  function vocabTabs() {
    return '<div class="vocab-tabs" role="tablist"><button type="button" role="tab" data-action="vocab-tab" data-tab="cards" aria-selected="' + (vocabTab === 'cards') + '">כרטיסיות ותרגול</button>' +
      '<button type="button" role="tab" data-action="vocab-tab" data-tab="book" aria-selected="' + (vocabTab === 'book') + '">המילון המלא · ' + content.words.length.toLocaleString('he-IL') + ' מילים</button></div>';
  }

  function bookStatus(word) {
    var p = state.wordProgress[word.id];
    if (!p || !p.lastReviewedAt) return 'unseen';
    return p.reps > 0 ? 'known' : 'hard';
  }

  function bookFiltered() {
    if (!bookSorted) bookSorted = content.words.slice().sort(function (a, b) { return a.word.toLowerCase().localeCompare(b.word.toLowerCase()); });
    var q = book.query.trim().toLowerCase();
    return bookSorted.filter(function (w) {
      if (book.letter && w.word.charAt(0).toLowerCase() !== book.letter) return false;
      if (book.level && String(Math.round(plWordLevel(w))) !== book.level) return false;
      if (book.status && bookStatus(w) !== book.status) return false;
      if (q && (w.word + ' ' + w.translation).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderBook() {
    var all = content.words, seen = all.filter(function (w) { return bookStatus(w) !== 'unseen'; }).length;
    var known = all.filter(function (w) { return bookStatus(w) === 'known'; }).length;
    var list = bookFiltered(), pages = Math.max(1, Math.ceil(list.length / BOOK_PAGE));
    book.page = Math.min(book.page, pages - 1);
    var letters = 'abcdefghijklmnopqrstuvwxyz'.split('').map(function (l) {
      return '<button type="button" data-action="book-letter" data-letter="' + l + '" aria-pressed="' + (book.letter === l) + '">' + l.toUpperCase() + '</button>';
    }).join('');
    var rows = list.slice(book.page * BOOK_PAGE, (book.page + 1) * BOOK_PAGE).map(function (w) {
      var st = bookStatus(w);
      return '<article class="book-row ' + st + '"><div class="book-main"><div class="book-head"><b class="book-word" dir="ltr" lang="en">' + esc(w.word) + '</b>' +
        '<span class="tag">' + esc(wordLevelTag(w)) + '</span></div><p class="book-he">' + esc(w.translation) + '</p>' +
        (w.exampleSentence ? '<p class="book-ex" dir="ltr" lang="en">' + esc(w.exampleSentence) + '</p>' : '') +
        (w.synonyms && w.synonyms.length ? '<p class="muted small">קרובות: <bdi dir="ltr">' + esc(w.synonyms.join(', ')) + '</bdi></p>' : '') + '</div>' +
        '<div class="book-actions"><button type="button" class="book-known" data-action="dict-rate" data-rating="known" data-word="' + esc(w.id) + '" aria-pressed="' + (st === 'known') + '">✓ יודע/ת</button>' +
        '<button type="button" class="book-hard" data-action="dict-rate" data-rating="difficult" data-word="' + esc(w.id) + '" aria-pressed="' + (st === 'hard') + '">✗ עוד לא</button>' +
        '<button type="button" data-action="speak-word" data-word="' + esc(w.id) + '" aria-label="השמעת ' + esc(w.word) + '">🔊</button></div></article>';
    }).join('');
    var pager = '<div class="book-pager"><button class="button secondary" type="button" data-action="book-page" data-dir="-1"' + (book.page === 0 ? ' disabled' : '') + '>→ הקודם</button>' +
      '<span>עמוד ' + (book.page + 1) + ' מתוך ' + pages + '</span><button class="button secondary" type="button" data-action="book-page" data-dir="1"' + (book.page >= pages - 1 ? ' disabled' : '') + '>הבא ←</button></div>';
    root.innerHTML = vocabTabs() + '<div class="view-title"><div><h2>המילון המלא</h2><p>כל המילים במאגר, לפי סדר האלף־בית. עברו עליהן וסמנו "יודע/ת" או "עוד לא". מילים שסימנתם "עוד לא" חוזרות בכרטיסיות ובשיעור היומי לפי שיטת החזרה המרווחת.</p></div></div>' +
      '<section class="panel book-progress"><div class="book-stats"><span><b>' + seen.toLocaleString('he-IL') + '</b> / ' + all.length.toLocaleString('he-IL') + ' מילים שעברת עליהן</span><span><b>' + known.toLocaleString('he-IL') + '</b> יודע/ת</span><span><b>' + (seen - known).toLocaleString('he-IL') + '</b> לחזרה</span></div>' +
      '<div class="progress-track"><span style="width:' + Math.round(seen / Math.max(1, all.length) * 100) + '%"></span></div></section>' +
      '<section class="panel book-tools"><div class="book-letters" dir="ltr"><button type="button" data-action="book-letter" data-letter="" aria-pressed="' + (!book.letter) + '">All</button>' + letters + '</div>' +
      '<div class="vocab-tools"><input id="book-search" type="search" placeholder="חיפוש באנגלית או בעברית" value="' + esc(book.query) + '" aria-label="חיפוש במילון">' +
      '<select id="book-level" aria-label="רמה"><option value="">כל הרמות</option><option value="1">רמה 1</option><option value="2">רמה 2</option><option value="3">רמה 3</option><option value="4">רמה 4</option><option value="5">רמה 5</option></select>' +
      '<select id="book-status" aria-label="מצב"><option value="">כל המילים</option><option value="unseen">עוד לא עברתי</option><option value="hard">סימנתי "עוד לא"</option><option value="known">יודע/ת</option></select>' +
      '<button class="button secondary" type="button" data-action="book-export">הורדה כקובץ CSV</button></div>' +
      '<p class="muted small">נמצאו ' + list.length.toLocaleString('he-IL') + ' מילים.</p></section>' +
      '<section class="book-list">' + (rows || '<div class="empty-state">לא נמצאו מילים לפי הסינון.</div>') + '</section>' + pager;
    document.getElementById('book-level').value = book.level;
    document.getElementById('book-status').value = book.status;
  }

  function exportBook() {
    var cell = function (v) { return '"' + String(v || '').replace(/"/g, '""') + '"'; };
    var lines = [['word','level','part of speech','hebrew','synonyms','example'].join(',')].concat(bookFiltered().map(function (w) {
      return [w.word, Math.round(plWordLevel(w)), w.partOfSpeech, w.translation, (w.synonyms || []).join('; '), w.exampleSentence].map(cell).join(',');
    }));
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], {type:'text/csv;charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'amirnet-dictionary.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  function wordLevelTag(word) {
    var lv = Math.round(plWordLevel(word));
    var pos = POS_HE[word.partOfSpeech] || word.partOfSpeech;
    return 'רמה ' + lv + (pos ? ' · ' + pos : '');
  }
  var POS_HE = {noun:'שם עצם',verb:'פועל',adjective:'שם תואר',adverb:'תואר פועל',phrase:'צירוף',conjunction:'מילת חיבור',preposition:'מילת יחס',connector:'מילת קישור'};

  function flashcardMarkup(word) {
    var progress = getWordProgress(word.id);
    var extra = [];
    if (word.synonyms.length) extra.push('מילים נרדפות: <bdi dir="ltr">' + esc(word.synonyms.join(', ')) + '</bdi>');
    if (word.antonyms && word.antonyms.length) extra.push('הפכים: <bdi dir="ltr">' + esc(word.antonyms.join(', ')) + '</bdi>');
    if (word.wordFamily && word.wordFamily.length) extra.push('משפחת מילים: <bdi dir="ltr">' + esc(word.wordFamily.join(', ')) + '</bdi>');
    var status = wordStatus(word);
    var top = '<div class="fc-top"><span class="tag">' + esc(wordLevelTag(word)) + '</span>' +
      (status === 'mastered' || status === 'weak' ? termBadge(word.word) : '') +
      '<button class="fc-star' + (progress.favorite ? ' on' : '') + '" type="button" data-action="favorite-word" data-word="' + esc(word.id) + '" aria-pressed="' + !!progress.favorite + '" aria-label="' + (progress.favorite ? 'הסרה מהמועדפים' : 'הוספה למועדפים') + '">' + (progress.favorite ? '★' : '☆') + '</button></div>';
    var head = '<div class="fc-word"><h3 class="flash-word">' + esc(word.word) + '</h3>' +
      '<button class="fc-speak" type="button" data-action="speak-word" data-word="' + esc(word.id) + '" aria-label="השמעת הגייה">🔊</button></div>' +
      (word.pronunciation ? '<p class="muted">' + esc(word.pronunciation) + '</p>' : '');
    var stamps = '<span class="fc-stamp know" aria-hidden="true">יודע ✓</span><span class="fc-stamp dunno" aria-hidden="true">✗ לא יודע</span>';
    var answer = '<p class="flash-translation">' + esc(word.translation) + '</p><p class="flash-example" dir="ltr" lang="en">' + esc(word.exampleSentence) + '</p>' +
      (word.exampleTranslation ? '<p class="muted">' + esc(word.exampleTranslation) + '</p>' : '') +
      (extra.length ? '<p class="muted small">' + extra.join(' · ') + '</p>' : '');
    var buttons = '<div class="fc-actions"><button class="fc-yes" type="button" data-action="card-know" data-word="' + esc(word.id) + '">✓ יודע</button>' +
      '<button class="fc-no" type="button" data-action="card-dunno" data-word="' + esc(word.id) + '">✗ לא יודע</button></div>';
    if (!cardRevealed) {
      return '<article class="flashcard swipe" data-word-card="' + esc(word.id) + '">' + stamps + top + head +
        '<button class="fc-peek" type="button" data-action="card-peek">לחצו כדי לראות את התרגום</button>' + buttons +
        '<p class="fc-hint">החלקה ימינה = יודע · שמאלה = לא יודע</p></article>';
    }
    if (cardRevealed === 'peek') {
      // tapped to check: the meaning, then the learner says whether they were right
      return '<article class="flashcard swipe revealed" data-word-card="' + esc(word.id) + '">' + stamps + top + head + answer +
        '<p class="fc-ask">צדקת?</p>' + buttons + '<p class="fc-hint">החלקה ימינה = יודע · שמאלה = לא יודע</p></article>';
    }
    // after "don't know": the meaning, then on to the next word (this one comes back in a few cards)
    var misses = progress.wrong || 0;
    return '<article class="flashcard revealed" data-word-card="' + esc(word.id) + '">' + top + head + answer +
      '<p class="fc-note">' + (misses > 1 ? 'פספסת את המילה הזו ' + misses + ' פעמים, אז היא תחזור בקרוב ולעיתים קרובות.' : 'נחזור למילה הזו עוד כמה כרטיסים.') + '</p>' +
      '<div class="fc-actions"><button class="fc-next" type="button" data-action="next-card">למילה הבאה ←</button></div></article>';
  }

  function rateWord(wordId, rating, fromQuiz) {
    var old = getWordProgress(wordId);
    var rated = wordById(wordId);
    if (!fromQuiz && rated && (!old.reps || (rating !== 'known' && rating !== 'easy'))) updateAbility('vocabulary', plWordLevel(rated), rating === 'known', 0.15);
    var easy = rating === 'easy';
    if (easy) rating = 'known';   // "I know it" on a new card is a success, not a miss
    var progress = Object.assign({},old);
    var soft = rating === 'seen-wrong';   // an option of a question answered wrongly: practise it, but it is not a mistake on this word
    if (soft && old.status && old.status !== 'new') return;   // already being learned or known: leave it as it is
    if (soft) rating = 'difficult';
    var sentence = rating === 'sentence-right';
    if (sentence) rating = 'known';
    // successes with this word since its last miss, from every exercise: sentences, quizzes and cards
    if (rating === 'known') progress.sent = (progress.sent || 0) + 1;
    if (!soft && rating !== 'known') progress.sent = 0;
    if (!soft) {
      progress.recent = (progress.recent || []).concat(rating === 'known' ? 1 : 0).slice(-5);
      progress.right = (progress.right || 0) + (rating === 'known' ? 1 : 0);
      progress.wrong = (progress.wrong || 0) + (rating === 'known' ? 0 : 1);
    }
    if (rating === 'known') {
      progress.reps = (progress.reps || 0) + 1;
      progress.interval = progress.reps === 1 ? 1 : progress.reps === 2 ? 3 : Math.max(1,Math.ceil((progress.interval || 1) * (progress.ease || 2.5)));
      progress.ease = Math.max(1.3,(progress.ease || 2.5) + .1);
      progress.status = progress.interval >= 14 ? 'mastered' : 'learning';
    } else {
      progress.reps = 0;
      progress.interval = 1;
      progress.ease = Math.max(1.3,(progress.ease || 2.5) - .2);
      progress.status = 'learning';
    }
    if (easy) { progress.interval = Math.max(progress.interval || 0, 14); progress.status = 'mastered'; }
    // Three successes with this word since the last miss: a word you know.
    if (progress.sent >= 3) { progress.interval = Math.max(progress.interval || 0, 14); progress.status = 'mastered'; progress.weak = false; }
    var due = dateOffset(progress.interval);
    progress.dueAt = due.getTime();
    var last3 = (progress.recent || []).slice(-3);
    // Three right answers in a row: a word you know. It still comes back now and then.
    if (last3.length === 3 && last3.every(Boolean)) {
      progress.status = 'mastered';
      progress.weak = false;
      if ((progress.interval || 0) < 14) { progress.interval = 14; progress.dueAt = dateOffset(14).getTime(); }
    }
    // Wrong in two of the last three: a weak word. It comes back within the hour and first in every queue.
    if (!soft && last3.length >= 2 && last3.filter(function (x) { return !x; }).length >= 2) progress.weak = true;
    if (progress.weak && last3.length >= 2 && last3[last3.length - 1] && last3[last3.length - 2]) progress.weak = false;
    // The more often a word is missed, the sooner it comes back: 1 miss → a day, 2 → 6 hours, 3 → under 3 hours …
    if (!soft && rating !== 'known') progress.dueAt = Date.now() + Math.max(20, Math.round(1440 / Math.pow(progress.wrong || 1, 2))) * 60000;
    if (progress.weak && rating !== 'known') progress.dueAt = Math.min(progress.dueAt, Date.now() + 30 * 60000);
    if (soft) progress.dueAt = Date.now() + 60 * 60000;
    // one or two successes so far: the cards bring the word back soon, so it can reach three
    if (rating === 'known' && progress.status !== 'mastered' && progress.sent < 3) progress.dueAt = Math.min(progress.dueAt, Date.now() + 20 * 60000);
    progress.lastReviewedAt = Date.now();
    state.wordProgress[wordId] = progress;
    touchActivity();
    saveState();
    return old.status !== 'mastered' && progress.status === 'mastered';
  }

  function toggleFavorite(wordId) {
    var progress = Object.assign({},getWordProgress(wordId));
    progress.favorite = !progress.favorite;
    state.wordProgress[wordId] = progress;
    saveState();
  }

  function createWordQuiz(word, mode) {
    var headword = new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','i');
    var inSentence = headword.test(word.exampleSentence || '');
    if (mode === 'mixed') {
      var modes = ['en-he','he-en'];
      if (inSentence) modes.push('fill','context');
      if (word.synonyms.length) modes.push('synonym');
      mode = modes[Math.floor(Math.random() * modes.length)];
    }
    // The example uses an inflected form (e.g. "abstained"), so there is nothing to blank out or mark.
    if ((mode === 'fill' || mode === 'context') && !inSentence) mode = mode === 'fill' ? 'he-en' : 'en-he';
    if (mode === 'synonym' && !word.synonyms.length) mode = 'en-he';
    var wl = plWordLevel(word);
    var candidates = content.words.filter(function (entry) {
      return entry.id !== word.id && (mode !== 'synonym' || entry.synonyms.length) &&
        entry.translation !== word.translation && entry.word.toLowerCase() !== word.word.toLowerCase() &&
        word.synonyms.indexOf(entry.word) === -1 && (entry.synonyms || []).indexOf(word.word) === -1;
    });
    var samePos = candidates.filter(function (entry) { return entry.partOfSpeech === word.partOfSpeech && Math.abs(plWordLevel(entry) - wl) <= 1.5; });
    if (samePos.length >= 6) candidates = samePos;
    var options;
    var correct;
    var prompt;
    var answerValue;
    if (mode === 'he-en') {
      answerValue = word.word;
      prompt = 'בחרו את המילה באנגלית המתאימה לפירוש: ' + word.translation;
      options = shuffle([word].concat(shuffle(candidates).slice(0,3))).map(function (entry) { return entry.word; });
    } else if (mode === 'synonym') {
      answerValue = word.synonyms[0];
      prompt = 'בחרו מילה נרדפת קרובה ל־“' + word.word + '”.';
      var syns = [];
      shuffle(candidates).forEach(function (entry) { var v = entry.synonyms[0] || entry.word; if (syns.length < 3 && v !== answerValue && syns.indexOf(v) === -1 && word.synonyms.indexOf(v) === -1) syns.push(v); });
      options = shuffle([answerValue].concat(syns));
    } else if (mode === 'fill') {
      answerValue = word.word;
      prompt = 'השלימו את המילה החסרה: ' + word.exampleSentence.replace(headword,'_____');
      options = shuffle([word].concat(shuffle(candidates).slice(0,3))).map(function (entry) { return entry.word; });
    } else if (mode === 'context') {
      answerValue = word.translation;
      prompt = 'מה פירוש המילה המסומנת במשפט? ' + word.exampleSentence.replace(headword,'[' + word.word + ']');
      options = shuffle([word].concat(shuffle(candidates).slice(0,3))).map(function (entry) { return entry.translation; });
    } else {
      answerValue = word.translation;
      prompt = 'בחרו את הפירוש העברי של “' + word.word + '”.';
      options = shuffle([word].concat(shuffle(candidates).slice(0,3))).map(function (entry) { return entry.translation; });
    }
    correct = options.indexOf(answerValue);
    return {
      id:'word-' + mode + '-' + word.id,
      skill:'vocabulary',
      type:'vocabulary',
      difficulty:Math.round(wl),
      prompt:prompt,
      options:options,
      answer:correct,
      explanation:word.word + ' פירושו ' + word.translation + '.' + (word.exampleTranslation ? ' ' + word.exampleTranslation : ' דוגמה: ' + word.exampleSentence),
      terms:[word.word],
      wordId:word.id
    };
  }

  function startDailyChallenge() {
    var today = todayKey();
    if (!state.dailyChallenge || state.dailyChallenge.date !== today) {
      var target = vocabTarget();
      var weighted = shuffle(content.words.filter(function (word) {
        var progress = getWordProgress(word.id);
        return progress.status !== 'mastered' || progress.dueAt <= Date.now();
      })).sort(function (a,b) {
        var aDue = getWordProgress(a.id).dueAt && getWordProgress(a.id).dueAt <= Date.now() ? -1 : 0;
        var bDue = getWordProgress(b.id).dueAt && getWordProgress(b.id).dueAt <= Date.now() ? -1 : 0;
        return aDue - bDue || Math.abs(plWordLevel(a) - target) - Math.abs(plWordLevel(b) - target);
      });
      state.dailyChallenge = {date:today,ids:weighted.slice(0,10).map(function (word) { return word.id; }),answered:[]};
      saveState();
    }
  }

  function difficultyNumber(level) {
    return {beginner:1,intermediate:3,advanced:5}[level] || 3;
  }

  function abilityFor(skill) {
    if (!state.ability || typeof state.ability !== 'object') state.ability = {};
    if (typeof state.ability[skill] !== 'number' || !isFinite(state.ability[skill])) {
      var placed = state.placement && state.placement.stats && state.placement.stats[skill];
      state.ability[skill] = placed && placed.answered ? Math.max(1,Math.min(5,placed.level)) : 3;
    }
    return state.ability[skill];
  }

  // Elo-style update: a correct answer on a hard question raises the level a lot; a miss on an easy one lowers it.
  function updateAbility(skill, difficulty, correct, weight) {
    if (!skill) return;
    var ability = abilityFor(skill);
    var expected = 1 / (1 + Math.exp(-1.3 * (ability - (Number(difficulty) || 3))));
    state.ability[skill] = Math.max(1,Math.min(5,ability + 0.55 * (weight || 1) * ((correct ? 1 : 0) - expected)));
  }

  function targetDifficulty(skill) {
    var shift = COACH_SKILLS && COACH_SKILLS.indexOf(skill) !== -1 ? coachSkill(skill).shift : 0;
    return Math.max(1,Math.min(5,Math.round(abilityFor(skill)) + shift));
  }

  // ---- Daily coach: three small rule-based "agents" that read the last days' answers once a day and adapt today ----
  // 01 diagnosis: accuracy per skill over the last 3 days vs. the 3 before. 02 planning: more time for weak skills,
  // a mistakes block when they pile up. 03 difficulty: one level up or down per skill. Frozen per day so today's tasks stay stable.
  var COACH_SKILLS = ['sentence','restatement','reading','vocabulary','grammar'];

  function coachWindow(from, to) {
    var out = {};
    state.history.forEach(function (h) {
      if (!h.at || h.at < from || h.at >= to || !h.skill) return;
      var s = out[h.skill] = out[h.skill] || {n:0, ok:0, time:0};
      s.n++;
      if (h.correct) s.ok++;
      s.time += h.elapsed || 0;
    });
    return out;
  }

  function coachToday() {
    var today = todayKey();
    if (state.coach && state.coach.v === 2 && state.coach.date === today) return state.coach;
    var start = new Date(today + 'T00:00:00').getTime(), D = 86400000;
    var recent = coachWindow(start - 3 * D, start), before = coachWindow(start - 6 * D, start - 3 * D), skills = {};
    COACH_SKILLS.forEach(function (s) {
      var r = recent[s] || {n:0, ok:0, time:0}, b = before[s] || {n:0, ok:0};
      var acc = r.n ? r.ok / r.n : null, enough = r.n >= 8;
      skills[s] = {
        n:r.n, ok:r.ok, acc:acc, prev:b.n >= 5 ? b.ok / b.n : null, sec:r.n ? Math.round(r.time / r.n / 1000) : null,
        shift:enough ? (acc >= .8 ? 1 : acc < .5 ? -1 : 0) : 0,
        weight:enough ? (acc < .6 ? 1.6 : acc >= .85 ? .7 : 1) : 1
      };
    });
    state.coach = {v:2, date:today, skills:skills, mistakes:mistakeEntries().length};
    state.coach.load = coachLoad(skills, today);
    // frozen for the day, so today's daily lesson does not change while you answer
    state.coach.focus = planFocus();
    saveState();
    return state.coach;
  }

  function coachScore() {
    var est = estimatedScore();
    return est ? est.score : null;
  }

  // 04 pace and load: how heavy the days are, from how it went (accuracy, score vs. the exemption line, how steadily you practise)
  // and how close the exam is. Applies to today and the days ahead; past days keep the minutes they had.
  function coachLoad(skills, today) {
    var p = state.plan, left = p.examDate ? planDiff(today, p.examDate) : null, why = [];
    var n = 0, ok = 0;
    COACH_SKILLS.forEach(function (s) { n += skills[s].n; ok += skills[s].ok; });
    var acc = n >= 12 ? ok / n : null, score = coachScore(), gap = score === null ? null : 134 - score;
    var since = p.startDate ? planDiff(p.startDate, today) : 0, active = 0;
    for (var d = 1; d <= 7; d++) if (state.activityDays[planDate(today, -d)]) active++;
    var steady = since >= 3 ? active / Math.min(7, since) : null;
    var factor = 1;
    if (left !== null && left > 0) {
      if (gap !== null && gap > 0 && left <= 14) { factor += .25; why.push('נשארו ' + left + ' ימים ועוד ' + gap + ' נקודות לפטור: מגבירים את הקצב.'); }
      else if (gap !== null && gap >= 15 && left <= 45) { factor += .15; why.push('עוד ' + gap + ' נקודות לפטור ו־' + left + ' ימים: יום קצת עמוס יותר.'); }
      if (gap !== null && gap <= 0 && (acc === null || acc >= .8)) { factor -= .2; why.push('ברמת פטור עם דיוק גבוה: יום קל יותר, שומרים על חדות.'); }
      if (acc !== null && acc < .5) { factor -= .15; why.push('הדיוק בימים האחרונים נמוך (' + Math.round(acc * 100) + '%): מקצרים ומחזקים במקום להעמיס.'); }
      if (steady !== null && steady < .4) { factor -= .15; why.push('התרגול בשבוע האחרון לא רצוף: יום קצר יותר שקל להתחיל.'); }
      if (left <= 3) factor = Math.min(factor, 1);
    }
    factor = Math.round(Math.max(.7, Math.min(1.3, factor)) * 100) / 100;
    return {factor:factor, why:why, left:left, gap:gap, acc:acc, steady:steady};
  }

  function planMinutesFor(key) {
    var base = state.plan.minutes || 45;
    if (key < todayKey()) return base;
    return Math.max(20, Math.round(base * coachToday().load.factor / 5) * 5);
  }

  function coachSkill(skill) { return coachToday().skills[skill] || {n:0, shift:0, weight:1}; }

  // At the top level, strong learners get the hardest (elite) level-5 items first.
  function eliteTime(skill) { return targetDifficulty(skill) === 5 && abilityFor(skill) >= 4.5; }

  // What the learner has already seen: practice and simulations (history) and every placement test.
  function questionMemory() {
    var m = {};
    var anyReset = state.practiceReset && Object.keys(state.practiceReset).length;
    var note = function (id, correct, at) {
      if (anyReset && resetHides(questionById(id), at)) return;
      if (!m[id] || (m[id].at || 0) <= at) m[id] = {correct:correct, at:at};
    };
    (state.placementAttempts || []).forEach(function (a) { (a.ids || []).forEach(function (id) { note(id, null, a.at || 0); }); });
    var pa = state.placement && state.placement.answers;
    if (pa) Object.keys(pa).forEach(function (id) {
      var q = questionById(id), saved = pa[id];
      // Old placement tests saved {selected, correct, ...}; the current one saves the chosen index.
      var ok = saved && typeof saved === 'object' ? !!saved.correct : q ? saved === q.answer : null;
      note(id, ok, state.placement.completedAt || 0);
    });
    if (state.placement && Array.isArray(state.placement.sections)) state.placement.sections.forEach(function (sec) { (sec.ids || []).forEach(function (id) { if (!m[id]) note(id, null, state.placement.completedAt || 0); }); });
    state.history.forEach(function (h) { note(h.id, h.correct, h.at || 0); });
    return m;
  }

  // Next question from a pool: questions never seen come first (closest to the level). Now and then, a mistake
  // from an earlier day comes back, marked as such. Only when every question was seen: mistakes, then the oldest.
  function pickQuestion(pool, skip, previous) {
    if (!pool.length) return null;
    var mem = questionMemory(), dayStart = new Date(todayKey() + 'T00:00:00').getTime();
    var avail = pool.filter(function (q) { return !skip[q.id]; });
    if (!avail.length) avail = pool.slice();
    // Questions of the 20 fixed simulations stay fresh for them while other unseen questions remain.
    var open = avail.filter(function (q) { return !simReserved[q.id]; });
    if (open.some(function (q) { return !mem[q.id]; })) avail = open;
    if (previous && previous.passage) {
      var sibling = avail.filter(function (q) { return q.passage === previous.passage && !mem[q.id]; })[0];
      if (sibling) return {q:sibling};
    }
    var fresh = avail.filter(function (q) { return !mem[q.id]; });
    var oldMistakes = avail.filter(function (q) { return mem[q.id] && mem[q.id].correct === false && mem[q.id].at < dayStart; });
    if (oldMistakes.length && (!fresh.length || Math.random() < .2)) return {q:shuffle(oldMistakes)[0], review:true};
    if (fresh.length) {
      // A reading passage is started from its first unseen question, so the questions come in order.
      fresh.sort(function (a, b) { return Math.abs(a.difficulty - targetDifficulty(a.skill)) - Math.abs(b.difficulty - targetDifficulty(b.skill)); });
      var close = fresh.filter(function (q) { return Math.abs(q.difficulty - targetDifficulty(q.skill)) <= 1; });
      // Pick at random among the questions closest to the learner's level (not the first ones in the bank).
      var cand = close.length ? close : fresh;
      var elite = cand.filter(function (q) { return q.elite && q.difficulty === 5; });
      if (elite.length && eliteTime(elite[0].skill)) return {q:shuffle(elite)[0]};
      var dist = function (q) { return Math.abs(q.difficulty - targetDifficulty(q.skill)); };
      var best = cand.filter(function (q) { return dist(q) === dist(cand[0]); });
      return {q:shuffle(best.length >= 3 && Math.random() < .75 ? best : cand)[0]};
    }
    var wrong = avail.filter(function (q) { return mem[q.id] && mem[q.id].correct === false; });
    if (wrong.length) return {q:shuffle(wrong)[0], review:true};
    avail.sort(function (a, b) { return (mem[a.id] ? mem[a.id].at : 0) - (mem[b.id] ? mem[b.id].at : 0); });
    return {q:avail[0], review:true, repeat:true};
  }

  function freshCount(filter) {
    var mem = questionMemory();
    return content.questions.filter(function (q) { return q.type !== 'listening' && !isTyped(q) && filter(q) && !mem[q.id]; }).length;
  }

  function practiceLabel() {
    if (practiceType === 'mixed') return 'תרגול מותאם · כל התחומים';
    if (practiceType === 'challenge') return 'אתגר רמה גבוהה · רמות 4–5';
    if (practiceType === 'mistakes') return 'תחקור טעויות' + (practiceMistakeType ? ' · ' + practiceTypeById(practiceMistakeType).he : '');
    if (practiceType === 'vocabulary') return 'בוחן אוצר מילים';
    if (practiceType === 'listening') return practiceFormat === 'continuation' ? 'השלמת קטע שמע' : practiceFormat === 'lecture' ? 'הרצאה ושיחה' : 'הבנת הנשמע';
    return skillLabel(practiceType);
  }

  function practiceHubMarkup() {
    var mem = questionMemory(), mistakes = mistakeEntries();
    var counts = function (t) {
      var pool = t.writing ? [] : content.questions.filter(t.match);
      var wrong = mistakes.filter(function (h) { var q = questionById(h.id); return q && t.match(q); }).length;
      return {total:pool.length, fresh:pool.filter(function (q) { return !mem[q.id]; }).length, wrong:wrong};
    };
    var cards = PRACTICE_TYPES.map(function (t, i) {
      var c = counts(t);
      var seen = c.total ? Math.round((c.total - c.fresh) / c.total * 100) : 0;
      return '<div class="hub-cell"><button class="hub-card" type="button" data-action="hub-type" data-type="' + t.id + '" aria-pressed="' + (practiceCfg.type === t.id) + '">' +
        '<span class="hub-top"><span class="hub-code" dir="ltr">' + String(i + 1).padStart(2, '0') + ' / ' + esc(t.en.toUpperCase()) + '</span><span class="hub-ico" aria-hidden="true">' + t.icon + '</span></span>' +
        '<b class="hub-he">' + esc(t.he) + '</b>' +
        (t.writing ? '<span class="hub-meta"><b>' + writingTopics.length + '</b> נושאים · 90–120 מילים</span>' :
          '<span class="hub-meta"><b>' + c.fresh.toLocaleString('he-IL') + '</b> חדשות · ' + c.total.toLocaleString('he-IL') + ' במאגר</span>' +
          '<span class="hub-bar" title="' + seen + '% מהמאגר נפתרו"><i style="width:' + seen + '%"></i></span>') + '</button>' +
        '<div class="hub-sub">' + (c.wrong ? '<span class="hub-wrong">' + c.wrong + ' לתחקור</span>' : '') +
        (c.total && c.fresh < c.total ? '<button class="linklike" type="button" data-action="hub-reset" data-type="' + t.id + '">איפוס היסטוריה</button>' : '') + '</div></div>';
    }).join('');
    var t = practiceTypeById(practiceCfg.type), c = counts(t);
    if (practiceCfg.mode === 'mistakes' && !c.wrong) practiceCfg.mode = 'new';
    var rec = t.writing ? 0 : targetDifficulty(t.skill);
    var chip = function (action, value, label, on, extra) {
      return '<button class="seg-btn" type="button" data-action="' + action + '" data-value="' + value + '" aria-pressed="' + on + '"' + (extra || '') + '>' + label + '</button>';
    };
    var panel = t.writing ?
      '<p>חיבור של 90–120 מילים ב־12 דקות, עם בדיקה מבנית אוטומטית: אורך, משפטים, מילות קישור ואותיות גדולות.</p>' +
      '<button class="hub-go" type="button" data-action="hub-start"><span>לכתוב עכשיו</span><b dir="ltr">Essay</b><i aria-hidden="true">←</i></button>' :
      '<h4>על מה מתרגלים?</h4><div class="seg">' + chip('hub-mode', 'new', 'שאלות חדשות · ' + c.fresh.toLocaleString('he-IL'), practiceCfg.mode === 'new') +
        chip('hub-mode', 'mistakes', 'תחקור טעויות · ' + c.wrong, practiceCfg.mode === 'mistakes', c.wrong ? '' : ' disabled') + '</div>' +
      (practiceCfg.mode === 'new' ? '<h4>רמת קושי</h4><div class="seg level-seg">' + chip('hub-level', 0, 'אוטו', !practiceCfg.level) + '</div>' +
        '<div class="level-meter" role="group" aria-label="בחירת רמה 1 עד 5">' + [1,2,3,4,5].map(function (lv) {
          var on = practiceCfg.level && lv <= practiceCfg.level;
          return '<button class="lm-step' + (on ? ' on' : '') + (lv === rec ? ' rec' : '') + '" type="button" data-action="hub-level" data-value="' + lv + '" aria-pressed="' + (practiceCfg.level === lv) + '" aria-label="רמה ' + lv + (lv === rec ? ', מומלץ' : '') + '"><span>' + lv + '</span></button>';
        }).join('') + '</div>' +
        '<p class="hub-note">' + (practiceCfg.level ? 'רמה קבועה ' + practiceCfg.level + '.' : 'אוטו: הרמה זזה לפי התשובות שלך.') + ' המומלצת לך: <b>' + rec + '</b> <span class="rec-dot" aria-hidden="true"></span></p>' : '') +
      '<h4>מתי לראות את התשובה?</h4><div class="seg">' + chip('hub-reveal', 'each', 'אחרי כל שאלה', practiceCfg.reveal === 'each') + chip('hub-reveal', 'end', 'בסוף הסט', practiceCfg.reveal === 'end') + '</div>' +
      '<label class="hub-switch"><input type="checkbox" id="hub-timed"' + (practiceCfg.timed ? ' checked' : '') + '><span class="hub-switch-ui" aria-hidden="true"></span><span><b>שעון כמו בבחינה</b><small>' + t.set + ' שאלות ב־' + t.minutes + ' דקות</small></span></label>' +
      '<button class="hub-go" type="button" data-action="hub-start"><span>להתחיל</span><b dir="ltr">' + esc(t.en) + '</b><i aria-hidden="true">←</i></button>';
    return '<section class="practice-hub"><div class="hub-main"><div class="hub-quick">' +
      '<button class="hub-quick-btn" type="button" data-action="hub-quick" data-kind="mixed"><span class="hub-code" dir="ltr">SMART MIX</span><b>תרגול מותאם</b><small>כל התחומים, עם דגש על ' + esc(skillLabel(getWeakSkill())) + '</small></button>' +
      '<button class="hub-quick-btn dark" type="button" data-action="hub-quick" data-kind="challenge"><span class="hub-code" dir="ltr">LEVEL 4–5 · EXAM PACE</span><b>אתגר רמה גבוהה</b><small>רק שאלות קשות, עם שעון לכל שאלה</small></button></div>' +
      '<div class="hub-grid">' + cards + '</div></div>' +
      '<aside class="hub-panel" aria-label="הגדרות התרגול"><div class="hub-selected"><span class="hub-ico" aria-hidden="true">' + t.icon + '</span><span><small dir="ltr">SESSION SETUP</small><b>' + esc(t.he) + '</b>' +
      (t.writing ? '' : '<small>' + t.set + ' שאלות בסט · ' + c.fresh.toLocaleString('he-IL') + ' חדשות</small>') + '</span></div>' + panel + '</aside></section>';
  }

  function renderPractice() {
    var dailySummary = vocabMode === 'daily' && state.dailyChallenge && state.dailyChallenge.answered.length >= state.dailyChallenge.ids.length ?
      '<div class="feedback correct">האתגר היומי הושלם: ' + state.dailyChallenge.answered.length + ' מילים תורגלו. אפשר לחזור עליו מחר.</div>' : '';
    if (activePractice && sectionOf(currentView)) {
      root.innerHTML = sectionHeader(sectionOf(currentView)) + practiceQuestionMarkup(activePractice.question);
    } else if (activePractice) {
      root.innerHTML = '<div class="practice-bar"><button class="ss-back" type="button" data-action="hub-back">→ לבחירת תרגול</button><b>' + esc(practiceLabel()) + '</b>' +
        '<span class="pill">' + (practiceLevel ? 'רמה ' + practiceLevel : 'רמה אוטומטית · ' + targetDifficulty(activePractice.question.skill) + '/5') + '</span>' +
        (readingPassageId ? '<span class="pill">קטע נבחר</span>' : '') + '</div>' + practiceQuestionMarkup(activePractice.question);
    } else {
      root.innerHTML = '<div class="view-title"><div><h2>תרגול <span class="hl">חדש</span></h2><p>על מה מתרגלים היום? בחרו סוג שאלה, רמה ואופן תרגול.</p></div></div>' + dailySummary +
        practiceHubMarkup() +
        '<section class="panel" id="writing-panel"><h3>מטלת כתיבה · 90–120 מילים ב־12 דקות</h3><p>הטיוטה נשמרת בדפדפן. הבדיקה כאן מבנית בלבד: אורך, משפטים, מילות קישור ואותיות גדולות. היא לא מחליפה בדיקת דקדוק של מורה. התבנית ורשימת הבדיקה נמצאות בשיעור "מטלת הכתיבה" בקורס.</p>' +
        '<label for="writing-draft" class="english-text writing-topic">' + esc(writingTopic()) + '</label><textarea id="writing-draft" class="write-box" dir="ltr" placeholder="Write 90–120 words in English…">' + esc(state.writingDraft || '') + '</textarea>' +
        '<div class="practice-tools"><span id="writing-count" class="pill">' + writingWordCount(state.writingDraft || '') + ' מילים</span><button class="button secondary" type="button" data-action="analyze-writing">בדיקה מבנית</button><span id="writing-feedback" class="muted small"></span></div></section>';
    }
    if (paceTimer) { clearInterval(paceTimer); paceTimer = null; }
    if ((practiceType === 'challenge' || practiceTimed) && activePractice && !activePractice.answered && PACE[activePractice.question.type]) {
      var tick = function () {
        var el = document.getElementById('pace-timer');
        if (!el || !activePractice || activePractice.answered) { clearInterval(paceTimer); paceTimer = null; return; }
        var secs = Math.round((Date.now() - activePractice.startedAt) / 1000), budget = PACE[activePractice.question.type] || 60;
        el.textContent = secs + ' / ' + budget + ' שנ׳';
        el.classList.toggle('over', secs > budget);
      };
      tick();
      paceTimer = setInterval(tick, 1000);
    }
  }

  // Seconds per question at exam pace (section time ÷ questions; reading includes reading the passage).
  var PACE = {sentence:60, restatement:120, reading:180, grammar:60, wordFormation:45, listening:70};

  function paceMarkup(q) {
    if ((practiceType !== 'challenge' && !practiceTimed) || !PACE[q.type]) return '';
    if (!activePractice.answered) return '<p class="pace-line">קצב מבחן: <span id="pace-timer" class="pill">0 / ' + PACE[q.type] + ' שנ׳</span></p>';
    var secs = Math.round((activePractice.answeredAt - activePractice.startedAt) / 1000);
    return '<p class="pace-line ' + (secs > PACE[q.type] ? 'over' : 'ok') + '">' + (secs > PACE[q.type] ? 'לקח ' + secs + ' שניות, יותר מהתקציב של ' + PACE[q.type] + '. בבחינה כדאי לנחש ולהמשיך.' : 'בקצב: ' + secs + ' שניות מתוך ' + PACE[q.type] + '.') + '</p>';
  }

  function practiceQuestionMarkup(q) {
    if (!q) return '';
    var isReading = q.passage && q.type !== 'listening';
    var audio = audioTurns(q).length ? audioMarkup(q,activePractice.answered) : '';
    var out = activePractice.out || [];
    var answerArea;
    if (isTyped(q)) {
      answerArea = '<div class="typed-answer"><label for="typed-answer" class="sr-only">התשובה שלך</label><input id="typed-answer" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(activePractice.typed || '') + '"' + (activePractice.answered ? ' disabled' : '') + ' placeholder="type one word"></div>';
    } else {
      answerArea = '<ol class="options">' + q.options.map(function (option,index) {
        var selected = activePractice.selected === index;
        var gone = !activePractice.answered && out.indexOf(index) !== -1;
        var disabled = activePractice.answered || gone ? ' disabled' : '';
        var mark = activePractice.answered ? (index === q.answer ? ' is-correct' : index === activePractice.selected ? ' is-wrong' : ' is-dim') : '';
        return '<li><button class="option-button' + (gone ? ' is-out' : '') + mark + '" type="button" data-practice-answer="' + index + '" aria-pressed="' + selected + '"' + disabled + '><span class="option-letter">' + (index + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
      }).join('') + '</ol>';
    }
    var feedback = '';
    if (activePractice.answered) {
      var correctText = isTyped(q) ? q.accepted.join(' / ') : q.options[q.answer];
      var caseNote = activePractice.typedResult === 'case' ? 'המילה נכונה, אבל האותיות הגדולות לא: בבחינה תשובה כזו לא מתקבלת. ' : '';
      feedback = (caseNote ? '<p class="feedback incorrect">' + caseNote + '</p>' : '') +
        answerFeedback(q, activePractice.correct, isTyped(q) ? null : activePractice.selected,
          learnedNote(activePractice.learned) + (!activePractice.correct && practiceType !== 'listening' ? '<p class="afb-next">🔁 נחזור לזה בעוד כמה שאלות, בשאלה אחרת.</p>' : '')) +
        (activePractice.levelChange ? '<p class="level-change ' + activePractice.levelChange + '">' + (activePractice.levelChange === 'up' ?
          '▲ עליתם רמה ב' + esc(skillLabel(q.skill)) + ': מעכשיו השאלות ברמה ' + activePractice.levelAfter + ' מתוך 5.' :
          '▼ הרמה ב' + esc(skillLabel(q.skill)) + ' ירדה ל־' + activePractice.levelAfter + ' מתוך 5, כדי לחזק את היסודות.') + '</p>' : '');
    }
    var ready = isTyped(q) ? true : activePractice.selected !== null;
    var hint = '';
    if (!activePractice.answered && !isTyped(q)) {
      hint = activePractice.hinted ? '<div class="hint-box"><b>💡 רמז</b><p>' + esc(hintText(q)) + ' שתי תשובות שגויות כבר נפסלו.</p><p class="muted small">תשובה נכונה אחרי רמז לא מעלה רמה, כדי שהרמה תשקף את מה שאתם יודעים לבד.</p></div>' :
        '<button class="hint-link" type="button" data-action="practice-hint">💡 זקוקים לרמז?</button>';
    }
    var core = promptMarkup(q) + paceMarkup(q) + answerArea + hint + feedback;
    var saved = state.saved && state.saved[q.id];
    return '<article class="question-card practice-question"><div class="question-meta"><button class="save-q" type="button" data-action="save-question" data-qid="' + esc(q.id) + '" aria-pressed="' + !!saved + '" title="שמירת השאלה">' + (saved ? '★ שמורה' : '☆ שמירה') + '</button><span class="tag">' + esc(skillLabel(q.skill)) + '</span><span class="tag">רמה ' + esc(q.difficulty) + '</span>' + (activePractice.followUp ? followUpTag(activePractice.followUp, activePractice.answered) : '') + (activePractice.review ? '<span class="tag review-tag">' + (activePractice.repeat ? 'חזרה · כל השאלות בסוג הזה נפתרו' : 'חזרה על שאלה שטעית בה') + '</span>' : '') + (q.category ? '<span class="tag">' + esc({vocabulary:'משמעות',connector:'מילת קישור',phrase:'צירוף'}[q.category] || q.category) + '</span>' : '') + '</div>' +
      audio + (isReading ? readingSplit(q, core) : core) +
      '<div class="question-actions">' + (activePractice.answered ? '<button class="button primary" type="button" data-action="next-practice">לשאלה הבאה</button>' :
      '<button class="button primary" type="button" data-action="submit-practice" ' + (ready ? '' : 'disabled') + '>בדיקת תשובה</button>') + '</div></article>';
  }

  function nextPracticeQuestion() {
    var q;
    if (practiceType === 'vocabulary') {
      var word;
      if (vocabMode === 'daily') {
        startDailyChallenge();
        var daily = state.dailyChallenge;
        var nextId = daily.ids.filter(function (id) { return daily.answered.indexOf(id) === -1; })[0];
        if (!nextId) {
          activePractice = null;
          renderPractice();
          return;
        }
        word = wordById(nextId);
      } else {
        var wordCandidates = content.words.filter(function (entry) {
          return vocabMode !== 'synonym' || entry.synonyms.length > 0;
        });
        wordCandidates = wordCandidates.filter(function (entry) { return !practiceSeen[entry.id]; });
        if (!wordCandidates.length) {
          practiceSeen = {};
          wordCandidates = content.words.filter(function (entry) { return vocabMode !== 'synonym' || entry.synonyms.length > 0; });
        }
        wordCandidates.sort(function (a,b) {
          return Math.abs(plWordLevel(a) - vocabTarget()) - Math.abs(plWordLevel(b) - vocabTarget());
        });
        word = shuffle(wordCandidates.slice(0,Math.min(12,wordCandidates.length)))[0];
        if (word) practiceSeen[word.id] = true;
      }
      if (word) q = createWordQuiz(word,vocabMode === 'daily' ? 'en-he' : vocabMode);
    } else {
      var mistakeIds = {};
      if (practiceType === 'mistakes') mistakeEntries().forEach(function (h) { mistakeIds[h.id] = 1; });
      var pool = content.questions.filter(function (entry) {
        if (practiceType === 'listening') return entry.type === 'listening' && audioTurns(entry).length && (!practiceFormat || entry.format === practiceFormat);
        if (practiceType === 'mistakes') return mistakeIds[entry.id] && (practiceMistakeType ? practiceTypeById(practiceMistakeType).match(entry) : entry.type !== 'listening');
        if (practiceType === 'challenge') return entry.difficulty >= 4 && !isTyped(entry) && ['sentence','restatement','reading'].indexOf(entry.type) !== -1;
        return entry.type !== 'listening' && (practiceType === 'mixed' || entry.type === practiceType) &&
          (!readingPassageId || entry.passage === content.passages[readingPassageId]);
      });
      var previous = activePractice && activePractice.question;
      if (practiceType === 'listening' && previous && previous.group) {
        var sibling = pool.filter(function (entry) { return entry.group === previous.group && entry.id > previous.id; })[0];
        if (sibling) {
          activePractice = {question:sibling,selected:null,answered:false,startedAt:Date.now()};
          stopAudio();
          renderPractice();
          return;
        }
      }
      if (practiceType === 'listening') {
        pool = pool.filter(function (entry) {
          return !entry.group || !pool.some(function (other) { return other.group === entry.group && other.id < entry.id; });
        });
      }
      if (practiceType === 'mixed') {
        var weak = getWeakSkill();
        var weakPool = pool.filter(function (entry) { return entry.skill === weak; });
        if (weakPool.length) pool = weakPool;
      }
      if (practiceLevel && practiceType !== 'mistakes') {
        var atLevel = pool.filter(function (entry) { return entry.difficulty === practiceLevel; });
        if (atLevel.length) pool = atLevel;
      }
      if (practiceType !== 'listening' && practiceType !== 'mistakes' && !readingPassageId) {
        // reading keeps a passage's questions together, so its mistakes come back in the mistakes list instead
        var fu = practiceType === 'reading' && sectionOf(currentView) ? null : dueFollowUp(practiceSeen, SECTION_NAMES[practiceType] ? practiceType : null);
        if (fu) {
          practiceSeen[fu.q.id] = true;
          activePractice = {question:fu.q,selected:null,answered:false,startedAt:Date.now(),followUp:fu.f};
          stopAudio();
          renderPractice();
          return;
        }
      }
      var picked = pickQuestion(pool, practiceSeen, readingPassageId ? null : activePractice && activePractice.question);
      var chosen = picked && picked.q;
      if (picked && picked.review) {
        practiceSeen[chosen.id] = true;
        activePractice = {question:chosen,selected:null,answered:false,startedAt:Date.now(),review:true,repeat:picked.repeat};
        stopAudio();
        renderPractice();
        return;
      }
      if (chosen) {
        practiceSeen[chosen.id] = true;
        q = chosen;
      }
    }
    if (!q) {
      root.innerHTML += '<p class="feedback incorrect">לא נמצאו שאלות לתחום שנבחר. בחרו תחום אחר או רעננו את העמוד.</p>';
      return;
    }
    activePractice = {question:q,selected:null,answered:false,startedAt:Date.now()};
    stopAudio();
    renderPractice();
  }

  function submitPractice() {
    if (!activePractice || activePractice.answered) return;
    var q = activePractice.question;
    var correct;
    var selectedText;
    if (isTyped(q)) {
      var field = document.getElementById('typed-answer');
      activePractice.typed = field ? field.value : (activePractice.typed || '');
      if (!activePractice.typed.trim()) {
        if (field) field.focus();
        return;
      }
      activePractice.typedResult = typedResult(q,activePractice.typed);
      correct = activePractice.typedResult === 'correct';
      selectedText = activePractice.typed.trim();
    } else {
      if (activePractice.selected === null) return;
      correct = activePractice.selected === q.answer;
      selectedText = q.options[activePractice.selected];
    }
    activePractice.answered = true;
    activePractice.answeredAt = Date.now();
    activePractice.correct = correct;
    var levelBefore = targetDifficulty(q.skill);
    var elapsed = Date.now() - activePractice.startedAt;
    recordAnswer({
      id:q.id,
      skill:q.skill,
      type:q.type,
      difficulty:q.difficulty,
      correct:correct,
      selected:selectedText,
      elapsed:elapsed,
      hinted:!!activePractice.hinted,
      fix:practiceType === 'mistakes' || undefined,
      terms:q.terms || [],
      at:Date.now()
    });
    var levelAfter = targetDifficulty(q.skill);
    activePractice.levelChange = levelAfter > levelBefore ? 'up' : levelAfter < levelBefore ? 'down' : '';
    activePractice.levelAfter = levelAfter;
    if (activePractice.followUp) settleFollowUp(activePractice.followUp, correct);
    if (!correct && practiceType !== 'listening') addFollowUp(q);
    activePractice.learned = rateOptionWords(q, correct, activePractice.selected);
    saveState();
    if (q.wordId && rateWord(q.wordId,correct ? 'known' : 'difficult',true)) { var lw = wordById(q.wordId); if (lw) activePractice.learned.push(lw.word); }
    if (q.wordId && vocabMode === 'daily' && state.dailyChallenge) {
      if (state.dailyChallenge.answered.indexOf(q.wordId) === -1) state.dailyChallenge.answered.push(q.wordId);
      saveState();
    }
    renderPractice();
  }

  function recordAnswer(entry) {
    if (!(entry.hinted && entry.correct)) updateAbility(entry.skill,entry.difficulty,entry.correct);
    state.history.push(entry);
    if (state.history.length > 10000) state.history.splice(0,state.history.length - 10000);
    touchActivity();
    saveState();
  }

  var writingTopics = [
    'Should governments fund programs that encourage people to exercise? Explain your position.',
    'Is it better to study at home or in a library? Explain your choice.',
    'Should university courses be offered only online? Support your view with reasons.',
    'What is one skill that every young adult should learn? Explain why.',
    'Do smartphones help or harm students? Explain your opinion.',
    'Should cities invest more in public transportation than in roads? Explain your view.'
  ];

  function writingTopic() {
    var day = Math.floor(Date.now() / 86400000);
    return writingTopics[day % writingTopics.length];
  }

  function writingWordCount(text) {
    return text ? (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length : 0;
  }

  function analyzeWriting() {
    var field = document.getElementById('writing-draft');
    var feedback = document.getElementById('writing-feedback');
    if (!field || !feedback) return;
    state.writingDraft = field.value;
    var text = field.value.trim();
    var count = writingWordCount(text);
    var sentences = text ? text.split(/[.!?]+/).filter(function (part) { return part.trim(); }) : [];
    var connectors = ['however','therefore','although','because','moreover','furthermore','for example','for instance','in addition','as a result','consequently','nevertheless','on the other hand','in my opinion','first','second','finally','while','whereas','despite'];
    var matchedConnectors = connectors.filter(function (word) { return new RegExp('\\b' + word.replace(/ /g,'\\s+') + '\\b','i').test(text); });
    var lowerI = (text.match(/(^|[^A-Za-z'’])i(?=[^A-Za-z]|$)/g) || []).length;
    var lowerStarts = sentences.filter(function (part) { return /^\s*[a-z]/.test(part); }).length;
    var veryCount = (text.match(/\bvery\b/gi) || []).length;
    var usedWords = content.words.filter(function (word) { return new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','i').test(text); });
    var notes = [];
    notes.push(count < 90 ? 'אורך: ' + count + ' מילים. במטלה הרשמית צריך 90–120 מילים, אז חסרות עוד ' + (90 - count) + '.' :
      count > 120 ? 'אורך: ' + count + ' מילים, יותר מהמקסימום של 120. קצרו.' : 'אורך: ' + count + ' מילים, בתוך הטווח של 90–120.');
    notes.push(sentences.length >= 5 ? 'יש ' + sentences.length + ' משפטים.' : 'כדאי לכתוב 5–7 משפטים: עמדה, שתי סיבות, דוגמה וסיכום.');
    notes.push(matchedConnectors.length >= 3 ? 'מילות קישור: ' + matchedConnectors.join(', ') + '.' : 'הוסיפו מילות קישור (נמצאו ' + matchedConnectors.length + '), למשל moreover, however או therefore.');
    if (lowerI) notes.push('נמצאה i קטנה ' + lowerI + ' פעמים. את I כותבים תמיד באות גדולה.');
    if (lowerStarts) notes.push(lowerStarts + ' משפטים מתחילים באות קטנה.');
    if (veryCount >= 2) notes.push('המילה very מופיעה ' + veryCount + ' פעמים. נסו מילה חזקה יותר, למשל crucial במקום very important.');
    notes.push(usedWords.length ? 'מילים מהמאגר: ' + usedWords.slice(0,6).map(function (word) { return word.word; }).join(', ') + '.' : 'נסו לשלב מילים אקדמיות מהמאגר.');
    feedback.textContent = notes.join(' ');
    touchActivity();
    saveState();
  }

  function chooseSimulationQuestions(type, count, used, level) {
    var pool = content.questions.filter(function (question) {
      return question.type === type && !isTyped(question) && used.indexOf(question.id) === -1;
    });
    var target = function (question) { return level || targetDifficulty(question.skill); };
    var mem = questionMemory();
    var openPool = pool.filter(function (question) { return !simReserved[question.id]; });
    if (openPool.length >= count * 3) pool = openPool;
    var unseen = pool.filter(function (question) { return !mem[question.id]; });
    if (type === 'reading') {
      var freshPassage = {};
      pool.forEach(function (question) { freshPassage[question.passage] = (freshPassage[question.passage] !== false) && !mem[question.id]; });
      var whole = pool.filter(function (question) { return freshPassage[question.passage]; });
      if (whole.length >= count) pool = whole;
    } else if (unseen.length >= count) pool = unseen;
    pool = shuffle(pool.slice()); // ties in difficulty are broken at random, not by position in the bank
    pool.sort(function (a,b) {
      return Math.abs(a.difficulty - target(a)) - Math.abs(b.difficulty - target(b));
    });
    if (type === 'reading') {
      // Keep the real format: one passage, all of its questions.
      var byPassage = {};
      pool.forEach(function (question) { (byPassage[question.passage] = byPassage[question.passage] || []).push(question); });
      var passagesRanked = Object.keys(byPassage).filter(function (key) { return byPassage[key].length >= count; }).sort(function (a,b) {
        var avg = function (key) { return byPassage[key].reduce(function (sum,q) { return sum + q.difficulty; },0) / byPassage[key].length; };
        return Math.abs(avg(a) - (level || 3)) - Math.abs(avg(b) - (level || 3));
      });
      if (passagesRanked.length) {
        var pickedPassage = shuffle(passagesRanked.slice(0,2))[0];
        var set = byPassage[pickedPassage].slice(0,count);
        set.forEach(function (question) { used.push(question.id); });
        return set.map(function (question) { return question.id; });
      }
    }
    var chosen = shuffle(pool.slice(0,Math.min(pool.length,Math.max(count,Math.min(count + 3,pool.length))))).slice(0,count);
    if (chosen.length < count) {
      var repeatable = content.questions.filter(function (question) { return question.type === type; });
      while (chosen.length < count && repeatable.length) chosen.push(repeatable[chosen.length % repeatable.length]);
    }
    chosen.forEach(function (question) { used.push(question.id); });
    return chosen.map(function (question) { return question.id; });
  }

  function startPracticeSet(t) {
    var level = practiceCfg.level || targetDifficulty(t.skill);
    var ids;
    if (practiceCfg.mode === 'mistakes') {
      ids = mistakeEntries().map(function (h) { return questionById(h.id); }).filter(function (q) { return q && t.match(q); }).slice(0, t.set).map(function (q) { return q.id; });
    } else if (t.id === 'lecture' || t.id === 'continuation' || t.id === 'grammar' || t.id === 'wordFormation') {
      ids = experimentalSection(t.id, []).questionIds || [];
    } else {
      ids = chooseSimulationQuestions(t.id, t.set, [], level);
    }
    if (!ids.length) return showNotice('אין כרגע שאלות זמינות לסט הזה. נסו סוג אחר או רמה אחרת.');
    var duration = t.minutes * 60;
    state.activeSimulation = {
      mode:practiceCfg.timed ? 'timed' : 'untimed', practiceSet:true,
      sections:[{title:'סט תרגול · ' + t.he, type:t.id, questionIds:ids, duration:duration}],
      sectionIndex:0, questionIndex:0, answers:{}, writingDraft:'', startedAt:Date.now(), sectionStartedAt:Date.now(), questionElapsed:{},
      deadline:practiceCfg.timed ? Date.now() + duration * 1000 : 0, level:level, levelPath:null, numberOfSections:1, experiment:''
    };
    saveState();
    renderView('simulation');
    root.scrollIntoView({block:'start'});
  }

  // The exam has five levels. The first simulation starts at a basic level; each later one starts at the level the
  // previous result earned. Inside a simulation each scored chapter's level follows the answers so far.
  // Nothing about right answers or levels is shown until the end, as in the real exam.
  var SIM_LEVEL_NAMES = ['','בסיסית','מתחילים','בינונית','מתקדמת','גבוהה'];
  var SIM_START = 2;
  // From the last full simulation's estimated score; at most 4, so there is always a level to climb to.
  function simStartLevel() {
    var last = state.simulations.filter(function (r) { return typeof r.score === 'number' && (r.fixedId || r.type === 'full'); }).slice(-1)[0];
    if (!last) return {level:SIM_START, last:null};
    return {level:Math.max(1, Math.min(4, plLevel((last.score - 100) / 17))), last:last};
  }  function simAnsweredItems(active) {
    var items = [];
    active.sections.forEach(function (sec, k) {
      if (k > active.sectionIndex || sec.experimental || sec.pending) return;
      sec.questionIds.forEach(function (id) {
        var q = questionById(id);
        if (!q || isTyped(q)) return;
        items.push({b:plB(q.difficulty), x:active.answers[id] === q.answer});
      });
    });
    return items;
  }

  // The level of the next scored chapter, from the chapter just finished (p = share right) and the ability estimate
  // from every scored answer so far (wanted):
  //   all right        → up 2 when the estimate is above the current level, else up 1
  //   75% or more      → up 1 when the estimate is above the current level, else stay
  //   50%–75%          → one level toward the estimate
  //   above 25%, < 50% → down 1 when the estimate is below the current level, else stay
  //   25% or less      → down 2 when the estimate is below the current level, else down 1
  function simRoute(active, finished) {
    var items = simAnsweredItems(active);
    var level = active.level || SIM_START, wanted = plLevel(plEstimate(items, active.mu || 0).theta);
    var right = 0, n = 0;
    finished.questionIds.forEach(function (id) {
      var q = questionById(id);
      if (!q || isTyped(q)) return;
      n++;
      if (active.answers[id] === q.answer) right++;
    });
    var p = n ? right / n : 0, step;
    if (p === 1) step = wanted > level ? 2 : 1;
    else if (p >= 0.75) step = wanted > level ? 1 : 0;
    else if (p >= 0.5) step = Math.max(-1, Math.min(1, wanted - level));
    else if (p > 0.25) step = wanted < level ? -1 : 0;
    else step = wanted < level ? -2 : -1;
    active.level = Math.max(1, Math.min(5, level + step));
  }
  // A fixed simulation's chapter at a level: its own prepared chapter for that level, else the nearest prepared one,
  // else questions of that level from the bank.
  function simChapterFor(section, level, used) {
    var v = section.variants || {};
    var fits = function (lv) { return v[lv].every(function (id) { return questionById(id) && used.indexOf(id) === -1; }); };
    var keys = Object.keys(v).filter(fits).sort(function (a, b) { return Math.abs(a - level) - Math.abs(b - level) || a - b; });
    if (keys.length) return v[keys[0]].slice();
    return chooseSimulationQuestions(section.type, section.count || 4, used, level);
  }

  function fixedSimById(id) {
    return fixedSims.filter(function (sim) { return sim.id === id; })[0] || null;
  }

  // The plan's simulation days take the next simulation not done yet, in order.
  function nextFixedSim() {
    var done = function (sim) { return state.simulations.some(function (r) { return r.fixedId === sim.id; }); };
    return fixedSims.filter(function (sim) { return !done(sim); })[0] || null;
  }

  function startFixedSimulation(id, mode, realOnly) {
    var def = fixedSimById(id);
    if (!def) return;
    var start = simStartLevel().level;
    // only the first chapter is set at the start; each later scored chapter is loaded when it is reached
    var sections = clone(def.sections).filter(function (sec) { return !(realOnly && sec.experimental); });
    sections.forEach(function (sec) {
      if (sec.experimental) return;
      sec.questionIds = [];
      sec.pending = true;
    });
    sections[0].questionIds = simChapterFor(sections[0], start, []);
    sections[0].level = start;
    sections[0].pending = false;
    state.activeSimulation = {
      mode:mode, fixedId:id, realOnly:!!realOnly, sections:sections, sectionIndex:0, questionIndex:0, answers:{}, writingDraft:'',
      startedAt:Date.now(), sectionStartedAt:Date.now(), questionElapsed:{},
      deadline:mode === 'timed' ? Date.now() + sections[0].duration * 1000 : 0,
      level:start, levelPath:[start], mu:0, numberOfSections:sections.length, experiment:''
    };
    if (realOnly) showNotice('רק 6 פרקי האמת, בלי הפרקים הניסיוניים.');
    saveState();
    renderView('simulation');
    root.scrollIntoView({block:'start'});
  }
  // Estimated AMIRNET score from the six scored sections (same model as the placement test),
  // plus up to 2 bonus points from the experimental sections, as in the real exam.
  function simScore(active) {
    var items = [], exp = {correct:0,total:0};
    active.sections.forEach(function (section) {
      section.questionIds.forEach(function (id) {
        var q = questionById(id);
        if (!q) return;
        var ok = isTyped(q) ? typedResult(q,active.answers[id]) === 'correct' : active.answers[id] === q.answer;
        if (section.experimental) { exp.total++; if (ok) exp.correct++; }
        else items.push({b:plB(q.difficulty), x:ok});
      });
    });
    if (items.length < 10) return null;
    var score = plScore(plEstimate(items).theta) + (exp.total ? Math.round(2 * exp.correct / exp.total) : 0);
    return Math.min(150, score);
  }

  function scoreChart(runs) {
    if (runs.length < 1) return '';
    var W = 640, H = 230, L = 40, R = 18, T = 26, B = 34;
    var x = function (i) { return runs.length === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (runs.length - 1); };
    var y = function (v) { return T + (150 - v) * (H - T - B) / 100; };
    var grid = [50,75,100,125,150].map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="sc-grid"/><text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" class="sc-axis" text-anchor="end">' + v + '</text>'; }).join('');
    var path = runs.map(function (r, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r.score).toFixed(1); }).join(' ');
    var area = path + ' L' + x(runs.length - 1).toFixed(1) + ' ' + y(50) + ' L' + x(0).toFixed(1) + ' ' + y(50) + ' Z';
    var dots = runs.map(function (r, i) {
      var d = new Date(r.at);
      return '<circle cx="' + x(i) + '" cy="' + y(r.score) + '" r="5" class="sc-dot"/><text x="' + x(i) + '" y="' + (y(r.score) - 10) + '" class="sc-val" text-anchor="middle">' + r.score + '</text>' +
        '<text x="' + x(i) + '" y="' + (H - 10) + '" class="sc-axis" text-anchor="middle">' + d.getDate() + '/' + (d.getMonth() + 1) + '</text>';
    }).join('');
    return '<svg class="score-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="ציונים משוערים בסימולציות האחרונות">' + grid +
      '<rect x="' + L + '" y="' + y(150) + '" width="' + (W - L - R) + '" height="' + (y(134) - y(150)) + '" class="sc-zone"/>' +
      '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(134) + '" y2="' + y(134) + '" class="sc-exempt"/><text x="' + (L + 8) + '" y="' + (y(134) - 6) + '" class="sc-exempt-label">פטור 134</text>' +
      '<path d="' + area + '" class="sc-area"/><path d="' + path + '" class="sc-line"/>' + dots + '</svg>';
  }

  // ---- Simulation debrief and reset ----
  function simKey(r) { return r.at + '|' + (r.fixedId || r.type); }
  function simByAt(at) { return state.simulations.filter(function (r) { return String(r.at) === String(at); })[0] || null; }
  function deleteSimRuns(runs) {
    state.simDeleted = state.simDeleted || {};
    runs.forEach(function (r) { state.simDeleted[simKey(r)] = Date.now(); });
    state.simulations = state.simulations.filter(function (r) { return !state.simDeleted[simKey(r)]; });
    saveState();
  }
  function simRunName(r) {
    var def = r.fixedId ? fixedSimById(r.fixedId) : null;
    return def ? 'סימולציה ' + def.n + (r.realOnly ? ' · פרקי אמת' : '') : r.type === 'full' ? 'סימולציה אדפטיבית' : 'פרק יחיד · ' + skillLabel(r.type);
  }
  var simDebriefAt = null, simDebriefFilter = 'wrong';
  function simDebriefItem(q, it, n) {
    var typed = isTyped(q), picked = it.s;
    var none = picked === null || picked === undefined || picked === '';
    var opts = typed ?
      '<p class="sdb-typed"><span>כתבת:</span> <b dir="ltr">' + (none ? '—' : esc(picked)) + '</b> · <span>נכון:</span> <b dir="ltr">' + esc(q.accepted.join(' / ')) + '</b></p>' :
      '<ol class="sdb-opts" dir="ltr">' + q.options.map(function (o, i) {
        var cls = i === q.answer ? ' right' : i === picked ? ' wrong' : '';
        var mark = i === q.answer ? '<em>✓ נכונה</em>' : i === picked ? '<em>✗ בחרת</em>' : '';
        return '<li class="sdb-opt' + cls + '"><span class="sdb-n">' + (i + 1) + '</span><span class="sdb-t english-text">' + esc(o) + '</span>' + mark + '</li>';
      }).join('') + '</ol>';
    return '<article class="sdb-q ' + (it.c ? 'ok' : 'no') + '"><p class="sdb-head"><b>שאלה ' + n + '</b><span>' + (it.c ? '✓ נכון' : none ? '— לא ענית' : '✗ טעות') + '</span></p>' +
      (q.passage && q.type !== 'listening' ? '<details class="mistake-passage"><summary>הקטע</summary><div class="english-text" dir="ltr">' + passageParagraphs(q.passage) + '</div></details>' : '') +
      promptMarkup(q) + opts +
      '<details class="sdb-why"' + (it.c ? '' : ' open') + '><summary>הסבר</summary>' + answerFeedback(q, it.c, typed ? null : picked) + '</details></article>';
  }
  function renderSimDebrief() {
    var r = simByAt(simDebriefAt);
    if (!r) { simDebriefAt = null; return renderSimulation(); }
    var items = Array.isArray(r.items) ? r.items : (r.wrong || []).map(function (w) { return {id:w.id,s:w.selected === undefined ? null : w.selected,c:false,k:-1,x:w.experimental}; });
    var full = Array.isArray(r.items);
    var wrongN = items.filter(function (it) { return !it.c; }).length;
    if (!wrongN) simDebriefFilter = 'all';
    var shown = simDebriefFilter === 'wrong' ? items.filter(function (it) { return !it.c; }) : items;
    var chapters = full ? r.chapters || [] : [];
    var body = '', n = 0;
    if (full) {
      chapters.forEach(function (ch, k) {
        var all = items.filter(function (it) { return it.k === k; });
        var list = shown.filter(function (it) { return it.k === k; });
        var start = n; n += all.length;
        if (!list.length) return;
        var right = all.filter(function (it) { return it.c; }).length;
        body += '<section class="panel sdb-ch"><h3>פרק ' + (k + 1) + ' · ' + esc(skillLabel(ch.type)) + (ch.x ? ' · ניסיוני' : '') + '</h3><p class="muted small">' + right + ' מתוך ' + all.length + ' נכונות' + (ch.level && !ch.x ? ' · רמה ' + ch.level + ' מתוך 5' : '') + '</p>' +
          list.map(function (it) { var q = questionById(it.id); return q ? simDebriefItem(q, it, start + all.indexOf(it) + 1) : ''; }).join('') + '</section>';
      });
    } else {
      body = '<section class="panel"><p class="notice">בסימולציה הזו, שנעשתה לפני העדכון, נשמרו רק השאלות שטעית בהן.</p>' +
        shown.map(function (it, i) { var q = questionById(it.id); return q ? simDebriefItem(q, it, i + 1) : ''; }).join('') + '</section>';
    }
    if (!shown.length) body = '<div class="empty-state">אין טעויות בסימולציה הזו. כל הכבוד!</div>';
    root.innerHTML = '<div class="view-title"><div><h2>תחקיר · ' + esc(simRunName(r)) + '</h2><p>' + formatDate(r.at) + (typeof r.score === 'number' ? ' · ציון משוער <b>' + r.score + '</b>' : '') + ' · ' + r.correct + ' מתוך ' + r.total + ' נכונות' +
      (r.levelPath && r.levelPath.length > 1 ? ' · מסלול הרמות <bdi dir="ltr">' + r.levelPath.join(' → ') + '</bdi>' : '') + '</p></div>' +
      '<button class="button secondary" type="button" data-action="sim-debrief-back">חזרה לסימולציות</button></div>' +
      '<div class="mistake-filters">' + (full ? '<button type="button" data-action="sim-debrief-filter" data-filter="all" aria-pressed="' + (simDebriefFilter === 'all') + '">כל השאלות · ' + items.length + '</button>' : '') +
      '<button type="button" data-action="sim-debrief-filter" data-filter="wrong" aria-pressed="' + (simDebriefFilter === 'wrong') + '">טעויות · ' + wrongN + '</button></div>' +
      body +
      '<div class="sdb-foot">' + (r.fixedId ? '<button class="button primary" type="button" data-action="start-fixed" data-sim="' + esc(r.fixedId) + '">לעשות את הסימולציה שוב</button>' : '') +
      '<button class="button secondary" type="button" data-action="sim-reset-run" data-at="' + r.at + '">איפוס התוצאה הזו</button></div>';
    root.scrollIntoView({block:'start'});
  }

  function fixedSimsMarkup() {
    if (!fixedSims.length) return '';
    var scored = state.simulations.filter(function (r) { return typeof r.score === 'number'; });
    var last = scored[scored.length - 1], best = scored.reduce(function (m, r) { return Math.max(m, r.score); }, 0);
    var list = '<div class="sim-cards">' + fixedSims.map(function (sim) {
      var runs = state.simulations.filter(function (r) { return r.fixedId === sim.id && typeof r.score === 'number'; });
      var lastRun = runs[runs.length - 1];
      var top = runs.reduce(function (m, r) { return Math.max(m, r.score); }, 0);
      var status = lastRun ? 'ציון: <b>' + lastRun.score + '</b>' + (runs.length > 1 ? ' · שיא: ' + top : '') + ' · ' + formatDate(lastRun.at) +
        (lastRun.levelPath && lastRun.levelPath.length > 1 ? '<br>רמות: <bdi dir="ltr">' + lastRun.levelPath.join('→') + '</bdi>' : '') : 'עוד לא בוצעה';
      return '<article class="sim-card' + (runs.length ? ' done' : '') + '"><div><b>סימולציה ' + sim.n + '</b><p class="muted small">' + status + '</p></div>' +
        '<div class="sim-card-actions"><button class="button ' + (runs.length ? 'secondary' : 'primary') + '" type="button" data-action="start-fixed" data-sim="' + esc(sim.id) + '">' + (runs.length ? 'בצע שוב' : 'התחלה') + '</button>' +
        (runs.length ? '<button class="sim-mini" type="button" data-action="sim-debrief" data-at="' + lastRun.at + '">תחקיר</button><button class="sim-mini danger" type="button" data-action="sim-reset-fixed" data-sim="' + esc(sim.id) + '">איפוס</button>' : '') + '</div></article>';
    }).join('') + '</div>';
    var nextStart = simStartLevel();
    var chapters = fixedSims[0].sections.filter(function (sec) { return sec.variants; }).reduce(function (n, sec) { return n + Object.keys(sec.variants).length; }, 0);
    return '<section class="panel sims-panel"><div class="sims-head"><div><h3>הסימולציות שלי</h3>' +
      (last ? '<p>האחרונה: <b>' + last.score + '</b> · השיא: <b>' + best + '</b></p>' : '<p>הציון המשוער של כל סימולציה מלאה יופיע כאן, על סולם 50–150.</p>') + '</div>' +
      '<div class="sims-opts"><label class="sims-mode">פרקים <select id="fixed-parts"><option value="all">כל 8 הפרקים · כולל 2 ניסיוניים</option><option value="real">רק 6 פרקי האמת</option></select></label>' +
      '<label class="sims-mode">זמן <select id="fixed-mode"><option value="timed">כמו בבחינה</option><option value="untimed">בלי טיימר</option></select></label></div></div>' +
      scoreChart(scored.slice(-10)) +
      '<p class="sim-next">הסימולציה הבאה תתחיל ברמה <b>' + nextStart.level + ' מתוך 5</b>' + (nextStart.last ? ', לפי הציון בסימולציה הקודמת (' + nextStart.last.score + ').' : ' – רמה בסיסית, כי זו הסימולציה הראשונה.') + '</p>' +
      '<p class="muted small">' + fixedSims.length + ' סימולציות במבנה המלא של הבחינה: 6 פרקי אמת עם הזמנים הרשמיים ועוד 2 פרקים ניסיוניים (אפשר לוותר עליהם). אין סימולציות קלות או קשות – כולן אדפטיביות. ' +
      'הראשונה מתחילה ברמה בסיסית (' + SIM_START + ' מתוך 5), וכל סימולציה אחריה מתחילה ברמה שהציון בקודמת הגיע אליה (עד 4, כדי שתמיד יהיה לאן לעלות). ' +
      'אחרי כל פרק אמת, הרמה של הפרק הבא נקבעת לפי הפרק האחרון ולפי כל התשובות שלך עד אז: פרק שכולו נכון מקפיץ עד שתי רמות, פרק חלש מוריד עד שתיים. ' +
      'כמו בבחינה האמיתית, בזמן הסימולציה לא רואים כמה צדקת ולא באיזו רמה הפרק – הכול מופיע רק בסוף ובתחקיר. ' +
      'לכל סימולציה הוכנו ' + chapters + ' פרקים, פרק לכל רמה בכל שלב, ואף שאלה לא חוזרת בתוך אותה סימולציה. פרק קשה יותר שווה יותר בציון. הציון הוא הערכה, לא ציון רשמי.</p>' +
      list + '</section>';
  }
  function startSimulation(mode, numberOfSections, experiment) {
    var used = [];
    var sections;
    if (typeof numberOfSections === 'string') {
      var sectionType = numberOfSections;
      var sectionConfig = {sentence:{count:4,seconds:4 * 60,title:'השלמת משפטים'},reading:{count:5,seconds:15 * 60,title:'הבנת הנקרא'},restatement:{count:3,seconds:6 * 60,title:'ניסוח מחדש'}}[sectionType];
      sections = [{title:sectionConfig.title + ' · פרק תרגול',type:sectionType,questionIds:chooseSimulationQuestions(sectionType,sectionConfig.count,used),duration:sectionConfig.seconds}];
    } else {
      // Like the real exam: the first chapter is at your level; each later chapter is picked from your answers so far.
      var start = {level:simStartLevel().level, mu:0};
      sections = [
        {title:'השלמת משפטים · פרק 1',type:'sentence',questionIds:chooseSimulationQuestions('sentence',4,used,start.level),duration:4 * 60,level:start.level},
        {title:'השלמת משפטים · פרק 2',type:'sentence',questionIds:[],count:4,pending:true,duration:4 * 60},
        {title:'הבנת הנקרא',type:'reading',questionIds:[],count:5,pending:true,duration:15 * 60},
        {title:'ניסוח מחדש · פרק 1',type:'restatement',questionIds:[],count:3,pending:true,duration:6 * 60},
        {title:'ניסוח מחדש · פרק 2',type:'restatement',questionIds:[],count:3,pending:true,duration:6 * 60},
        {title:'השלמת משפטים · פרק 3',type:'sentence',questionIds:[],count:4,pending:true,duration:4 * 60}
      ];
      if (numberOfSections === 7) {
        sections.push(experimentalSection('writing',used));
      } else {
        var types = ['continuation','lecture','grammar','wordFormation'];
        for (var extra = 0; extra < 2; extra++) {
          var picked = types.indexOf(experiment) !== -1 ? experiment : types[Math.floor(Math.random() * types.length)];
          // loaded only when the chapter is reached, like every other chapter
          sections.push({title:'פרק ניסיוני',type:picked,questionIds:[],experimental:true,pendingExp:picked,duration:4 * 60});
        }
      }
    }
    var active = {
      mode:mode,
      sections:sections,
      sectionIndex:0,
      questionIndex:0,
      answers:{},
      writingDraft:'',
      startedAt:Date.now(),
      sectionStartedAt:Date.now(),
      questionElapsed:{},
      deadline:mode === 'timed' ? Date.now() + sections[0].duration * 1000 : 0,
      level:typeof numberOfSections === 'string' ? 3 : start.level,
      levelPath:typeof numberOfSections === 'string' ? null : [start.level],
      mu:typeof numberOfSections === 'string' ? 0 : start.mu,
      numberOfSections:numberOfSections,
      experiment:experiment
    };
    state.activeSimulation = active;
    saveState();
    renderSimulation();
  }

  function experimentalSection(type,used) {
    if (type === 'writing') {
      return {title:'פרק ניסיוני · מטלת כתיבה',type:'writing',questionIds:[],duration:12 * 60,experimental:true,topic:writingTopic()};
    }
    var fresh = function (entry) { return used.indexOf(entry.id) === -1; };
    var ids = [];
    if (type === 'lecture') {
      ['short','medium','long'].forEach(function (length) {
        var groups = {};
        content.questions.filter(function (entry) { return entry.format === 'lecture' && entry.length === length && fresh(entry); }).forEach(function (entry) {
          (groups[entry.group] = groups[entry.group] || []).push(entry);
        });
        var keys = shuffle(Object.keys(groups));
        if (keys.length) ids = ids.concat(groups[keys[0]].sort(function (a,b) { return a.id < b.id ? -1 : 1; }).map(function (entry) { return entry.id; }));
      });
    } else {
      var matcher = {
        continuation:function (entry) { return entry.format === 'continuation'; },
        grammar:function (entry) { return entry.type === 'grammar'; },
        wordFormation:function (entry) { return isTyped(entry); }
      }[type];
      if (matcher) ids = shuffle(content.questions.filter(function (entry) { return matcher(entry) && fresh(entry); })).slice(0,4).map(function (entry) { return entry.id; });
    }
    if (!ids.length) return experimentalSection('writing',used);
    ids.forEach(function (id) { used.push(id); });
    var meta = {
      continuation:{title:'פרק ניסיוני · השלמת קטע שמע',duration:4 * 60},
      lecture:{title:'פרק ניסיוני · הרצאה/שיחה ושאלות',duration:7 * 60},
      grammar:{title:'פרק ניסיוני · דקדוק בהקשר',duration:4 * 60},
      wordFormation:{title:'פרק ניסיוני · יצירת מילה',duration:3 * 60}
    }[type];
    return {title:meta.title,type:type,questionIds:ids,duration:meta.duration,experimental:true};
  }

  function currentSimulationSection() {
    var active = state.activeSimulation;
    return active && active.sections[active.sectionIndex];
  }

  function renderSimulation() {
    accumulateSimulationQuestionTime();
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    var active = state.activeSimulation;
    if (!active) {
      root.innerHTML = '<div class="view-title"><div><h2>סימולציות</h2><p>20 סימולציות מלאות ואדפטיביות: כל אחת מתחילה ברמה שהקודמת הגיעה אליה ומשתנה לפי הביצועים שלך, וגם סימולציה אדפטיבית חופשית מהמאגר. התוצאות הן הערכה אישית ואינן ציון רשמי.</p></div></div>' +
        fixedSimsMarkup() +
        '<section class="panel"><h3>סימולציה אדפטיבית</h3><p>הסימולציה כוללת 6 פרקים עיקריים ופרק ניסיוני אחד או שניים. היא מתחילה באותה רמה כמו הסימולציה הבאה ברשימה (' + simStartLevel().level + ' מתוך 5), וכל פרק נטען רק כשמגיעים אליו, לפי התשובות שלך עד אז. השאלות מקוריות.</p>' +
        '<p class="notice">המבנה והזמנים כמו בבחינה לפי מאל״ו: 4 ו־4 דקות להשלמת משפטים, 15 לקטע הקריאה, 6 ו־6 לניסוח מחדש ו־4 להשלמת משפטים. אחריהם שני פרקים ניסיוניים, או מטלת כתיבה אחת של 12 דקות. הפרקים הניסיוניים מוצגים בנפרד בתוצאות, כי בבחינה הם רק בונוס של עד 2 נקודות.</p>' +
        '<div class="simulation-tools"><label>מצב אימון<select id="sim-kind"><option value="full">סימולציה מלאה · 7 או 8 פרקים</option><option value="section">תרגול פרק יחיד</option></select></label>' +
        '<label id="sim-section-select" hidden>תחום הפרק היחיד<select id="sim-section-type"><option value="sentence">השלמת משפטים</option><option value="reading">הבנת הנקרא</option><option value="restatement">ניסוח מחדש</option></select></label>' +
          '<label>מצב זמן<select id="sim-mode"><option value="timed">מתוזמנת</option><option value="untimed">ללא הגבלת זמן</option></select></label>' +
        '<label id="sim-number-select">מספר פרקים בסימולציה<select id="sim-sections"><option value="8">8 פרקים · שני פרקים ניסיוניים</option><option value="7">7 פרקים · מטלת כתיבה</option></select></label>' +
        '<label id="sim-experiment-select">סוג הפרקים הניסיוניים<select id="sim-experiment"><option value="random">אקראי, כמו בבחינה</option><option value="continuation">השלמת קטע שמע</option><option value="lecture">הרצאה/שיחה ושאלות</option><option value="grammar">דקדוק בהקשר</option><option value="wordFormation">יצירת מילה (הקלדה)</option></select></label>' +
        '<button class="button primary" type="button" data-action="start-simulation">התחלת סימולציה</button></div></section>' +
        (state.simulations.length ? '<section class="panel"><div class="sims-head"><h3>תוצאות קודמות</h3><button class="sim-mini danger" type="button" data-action="sim-reset-all">איפוס כל הסימולציות</button></div><ul class="sim-runs">' + state.simulations.slice().reverse().slice(0,30).map(function (sim) {
          return '<li><div><b>' + esc(simRunName(sim)) + '</b><span class="muted small">' + formatDate(sim.at) + ' · ' + (typeof sim.score === 'number' ? 'ציון ' + sim.score + ' · ' : '') + sim.correct + '/' + sim.total + ' נכונות</span></div>' +
            '<span class="sim-card-actions"><button class="sim-mini" type="button" data-action="sim-debrief" data-at="' + sim.at + '">תחקיר</button><button class="sim-mini danger" type="button" data-action="sim-reset-run" data-at="' + sim.at + '" aria-label="איפוס התוצאה">✕</button></span></li>';
        }).join('') + '</ul></section>' : '');
      return;
    }
    var section = currentSimulationSection();
    if (!section) return finishSimulation();
    activeSimQuestion = Math.min(active.questionIndex,Math.max(section.questionIds.length - 1,0));
    var timerHtml = active.mode === 'timed' ? '<span id="sim-timer" class="sim-timer"></span>' : '<span class="sim-timer">ללא טיימר</span>';
    var fixedDef = active.fixedId ? fixedSimById(active.fixedId) : null;
    var progress = '<div class="sim-status"><span>' + (fixedDef ? 'סימולציה ' + fixedDef.n + (active.realOnly ? ' · פרקי אמת' : '') + ' · ' : '') + 'פרק ' + (active.sectionIndex + 1) + ' מתוך ' + active.sections.length + ' · ' + esc(section.title) + '</span>' + timerHtml + '</div>';
    var body;
    if (section.type === 'writing') {
      body = '<article class="question-card"><p class="tag">מטלת כתיבה ניסיונית · 90–120 מילים · ללא ציון אוטומטי</p><p class="question-prompt english-text">' + esc(section.topic || writingTopic()) + '</p>' +
        '<textarea id="sim-writing" class="write-box" dir="ltr" placeholder="Write 90–120 words in English…">' + esc(active.writingDraft || '') + '</textarea>' +
        '<p class="muted small"><span id="sim-writing-count" class="pill">' + writingWordCount(active.writingDraft || '') + ' מילים</span> הטיוטה נשמרת בתוך הסימולציה.</p></article>';
    } else {
      var qid = section.questionIds[active.questionIndex];
      var question = questionById(qid);
      var answerArea = '';
      if (question && isTyped(question)) {
        answerArea = '<div class="typed-answer"><label for="sim-typed" class="sr-only">התשובה שלך</label><input id="sim-typed" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" data-qid="' + esc(qid) + '" value="' + esc(active.answers[qid] || '') + '" placeholder="type one word"></div>';
      } else if (question) {
        answerArea = '<ol class="options">' + simulationOptions(question,active.answers[qid]) + '</ol>';
      }
      body = question ? '<article class="question-card"><div class="question-meta"><span class="tag">' + esc(skillLabel(question.skill)) + '</span><span class="tag">שאלה ' + (active.questionIndex + 1) + ' מתוך ' + section.questionIds.length + '</span></div>' +
        (audioTurns(question).length ? audioMarkup(question,false) : '') +
        (question.passage && question.type !== 'listening' ? readingSplit(question, promptMarkup(question) + answerArea) : promptMarkup(question) + answerArea) + '</article>' :
        '<div class="empty-state">השאלה אינה זמינה בסביבה המקומית.</div>';
    }
    var nav = section.questionIds.length > 1 ? '<div class="sim-nav" aria-label="ניווט בשאלות בפרק">' + section.questionIds.map(function (id,index) {
      return '<button type="button" data-sim-question="' + index + '" aria-current="' + (index === active.questionIndex) + '" aria-pressed="' + (active.answers[id] !== undefined) + '">' + (index + 1) + '</button>';
    }).join('') + '</div>' : '';
    var sectionButton = active.sectionIndex < active.sections.length - 1 ? 'לפרק הבא' : 'סיום הסימולציה';
    var openCount = simUnanswered(active, section).length;
    if (openCount) sectionButton += ' · עוד ' + openCount + ' בלי תשובה';
    var coreTotal = 0, coreBefore = 0;
    active.sections.forEach(function (sec, k) {
      if (sec.experimental) return;
      coreTotal += sec.questionIds.length || sec.count || 0;
      if (k < active.sectionIndex) coreBefore += sec.questionIds.length || 0;
    });
    var overall = !section.experimental && coreTotal ? '<span class="sim-overall">שאלה ' + (coreBefore + active.questionIndex + 1) + '/' + coreTotal + '</span>' : '';
    root.innerHTML = '<div class="view-title"><div><h2>' + (active.practiceSet ? 'סט תרגול' : 'סימולציה') + ' · ' + (active.mode === 'timed' ? 'מתוזמנת' : 'ללא טיימר') + '</h2><p>אפשר לשנות תשובות ולנווט בתוך הפרק. עוברים לפרק הבא רק אחרי שעונים על כל השאלות, או כשהזמן נגמר, ואי אפשר לחזור לפרק קודם.</p></div>' +
      '<div class="sim-tools"><button class="button secondary" type="button" data-action="sim-fullscreen" aria-label="מסך מלא">⛶ מסך מלא</button><button class="button secondary" type="button" data-action="quit-simulation">יציאה מהסימולציה</button></div></div>' + progress + nav + overall + body +
      '<div class="question-actions"><button class="button secondary" type="button" data-action="sim-previous-question" ' + (active.questionIndex === 0 || !section.questionIds.length ? 'disabled' : '') + '>שאלה קודמת</button>' +
      '<button class="button secondary" type="button" data-action="sim-next-question" ' + (active.questionIndex >= section.questionIds.length - 1 || !section.questionIds.length ? 'disabled' : '') + '>שאלה הבאה</button>' +
      '<button class="button primary' + (openCount ? ' is-locked' : '') + '" type="button" data-action="advance-simulation">' + sectionButton + '</button></div>';
    if (section.type !== 'writing') {
      active.currentQuestionId = section.questionIds[active.questionIndex];
      active.currentQuestionStartedAt = Date.now();
    }
    if (active.mode === 'timed') {
      simTimer = setInterval(updateSimTimer,1000);
      updateSimTimer();
    }
  }

  function simulationOptions(question,selected) {
    return question.options.map(function (option,index) {
      return '<li><button class="option-button" type="button" data-sim-answer="' + index + '" aria-pressed="' + (selected === index) + '"><span class="option-letter">' + (index + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
  }

  function updateSimTimer() {
    var active = state.activeSimulation;
    var timer = document.getElementById('sim-timer');
    if (!active || active.mode !== 'timed' || !timer) return;
    var remaining = Math.max(0,Math.ceil((active.deadline - Date.now()) / 1000));
    var minutes = Math.floor(remaining / 60);
    var seconds = String(remaining % 60).padStart(2,'0');
    timer.textContent = minutes + ':' + seconds;
    if (remaining <= 0) advanceSimulation(true);
  }

  function saveSimAnswer(index) {
    var active = state.activeSimulation;
    var section = currentSimulationSection();
    if (!active || !section) return;
    if (section.type === 'writing') return;
    var id = section.questionIds[active.questionIndex];
    accumulateSimulationQuestionTime();
    active.answers[id] = index;
    saveState();
    renderSimulation();
  }

  function accumulateSimulationQuestionTime() {
    var active = state.activeSimulation;
    if (!active || !active.currentQuestionId || !active.currentQuestionStartedAt) return;
    var elapsed = Math.max(0,Date.now() - active.currentQuestionStartedAt);
    active.questionElapsed[active.currentQuestionId] = (active.questionElapsed[active.currentQuestionId] || 0) + elapsed;
    active.currentQuestionStartedAt = 0;
  }

  function advanceSimulation(auto) {
    var active = state.activeSimulation;
    if (!active) return;
    accumulateSimulationQuestionTime();
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    var current = currentSimulationSection();
    if (current && current.type === 'writing') {
      var field = document.getElementById('sim-writing');
      if (field) active.writingDraft = field.value;
    }
    var open = current && !auto ? simUnanswered(active, current) : [];
    if (open.length) {
      active.questionIndex = open[0];
      showNotice(open.length === 1 ? 'נשארה שאלה אחת בלי תשובה. עוברים לפרק הבא רק אחרי שעונים על כל השאלות, או כשהזמן נגמר.' :
        'נשארו ' + open.length + ' שאלות בלי תשובה. עוברים לפרק הבא רק אחרי שעונים על כל השאלות, או כשהזמן נגמר.');
      saveState();
      return renderSimulation();
    }
    if (active.sectionIndex >= active.sections.length - 1) return finishSimulation();
    var finished = active.sections[active.sectionIndex];
    if (finished && !finished.experimental && finished.questionIds.length && active.levelPath) simRoute(active, finished);
    active.sectionIndex++;
    var upcoming = active.sections[active.sectionIndex];
    if (upcoming.pendingExp) {
      var usedE = [];
      active.sections.forEach(function (section) { usedE = usedE.concat(section.questionIds); });
      active.sections[active.sectionIndex] = upcoming = experimentalSection(upcoming.pendingExp, usedE);
    }
    var levelNote = '';
    if (upcoming.pending) {
      var usedIds = [];
      active.sections.forEach(function (section) { usedIds = usedIds.concat(section.questionIds); });
      upcoming.questionIds = upcoming.variants ? simChapterFor(upcoming, active.level, usedIds) :
        chooseSimulationQuestions(upcoming.type,upcoming.count,usedIds,active.level);
      upcoming.level = active.level;
      upcoming.pending = false;
      active.levelPath.push(active.level);
    }
    if (upcoming.experimental && !auto) levelNote = 'הפרק הבא ניסיוני – כמו במבחן האמיתי הוא לא נספר בציון.';
    active.questionIndex = 0;
    active.sectionStartedAt = Date.now();
    active.deadline = active.mode === 'timed' ? Date.now() + active.sections[active.sectionIndex].duration * 1000 : 0;
    // as in the real exam, nothing about right answers or the chapter's level is shown until the end
    if (auto) showNotice('הזמן בפרק הסתיים; הסימולציה עברה לפרק הבא.');
    else if (levelNote) showNotice(levelNote);
    saveState();
    renderSimulation();
  }

  function simUnanswered(active, section) {
    if (!section || section.type === 'writing') return [];
    var open = [];
    section.questionIds.forEach(function (id, k) {
      var a = active.answers[id];
      if (a === undefined || a === null || (typeof a === 'string' && !a.trim())) open.push(k);
    });
    return open;
  }

  function finishSimulation() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    var active = state.activeSimulation;
    if (!active) return;
    var result = {at:Date.now(),mode:active.mode,sections:active.sections.length,type:active.sections.length === 1 ? active.sections[0].type : 'full',correct:0,total:0,bySkill:{},wrong:[],experimental:{correct:0,total:0},levelPath:active.levelPath || null,duration:Date.now() - active.startedAt,writing:active.writingDraft || ''};
    result.items = [];
    result.chapters = active.sections.map(function (section) { return {type:section.type,title:section.title || '',level:section.level || null,x:!!section.experimental}; });
    active.sections.forEach(function (section, k) {
      section.questionIds.forEach(function (id) {
        var q = questionById(id);
        if (!q) return;
        var selected = active.answers[id];
        var typed = isTyped(q);
        var correct = typed ? typedResult(q,selected) === 'correct' : selected === q.answer;
        var tally = section.experimental ? result.experimental : result;
        tally.total++;
        if (correct) tally.correct++;
        result.items.push({id:id,s:selected === undefined ? null : selected,c:correct,k:k});
        result.bySkill[q.skill] = result.bySkill[q.skill] || {correct:0,total:0};
        result.bySkill[q.skill].total++;
        if (correct) result.bySkill[q.skill].correct++;
        else result.wrong.push({id:id,selected:selected,answer:q.answer,experimental:!!section.experimental});
        updateAbility(q.skill,q.difficulty,correct);
        if (!section.experimental) rateOptionWords(q, correct, typed ? null : selected);
        state.history.push({
          id:id,skill:q.skill,type:q.type,difficulty:q.difficulty,correct:correct,
          selected:selected === undefined || selected === null ? null : typed ? String(selected) : q.options[selected],elapsed:active.questionElapsed[id] || 0,terms:q.terms || [],at:Date.now()
        });
      });
    });
    if (state.history.length > 10000) state.history.splice(0,state.history.length - 10000);
    if (active.fixedId || result.type === 'full') {
      var estimate = simScore(active);
      if (estimate !== null) { result.score = estimate; result.band = PL_BANDS[plBand(estimate)][2]; }
    }
    if (active.fixedId) result.fixedId = active.fixedId;
    if (active.realOnly) result.realOnly = true;
    if (active.practiceSet) result.practiceSet = true;
    else state.simulations.push(result);
    state.activeSimulation = null;
    touchActivity();
    saveState();
    renderSimulationResult(result);
  }

  function renderSimulationResult(result) {
    var bySkill = Object.keys(result.bySkill).map(function (skill) {
      var item = result.bySkill[skill];
      return '<li><b>' + esc(skillLabel(skill)) + '</b> · ' + item.correct + '/' + item.total + ' (' + percent(item.correct / item.total) + '%)</li>';
    }).join('');
    var wrong = result.wrong.map(function (entry) {
      var q = questionById(entry.id);
      if (!q) return '';
      return '<li>' + esc(skillLabel(q.skill)) + (entry.experimental ? ' · ניסיוני' : '') + ': ' + esc(q.prompt) + '<br><span class="muted">תשובה: ' + esc(isTyped(q) ? q.accepted.join(' / ') : q.options[q.answer]) + '</span></li>';
    }).join('') || '<li>כל התשובות שנבדקו נכונות. יפה!</li>';
    var fixedDone = result.fixedId ? fixedSimById(result.fixedId) : null;
    root.innerHTML = '<div class="panel report-card"><p class="eyebrow">' + (fixedDone ? 'סימולציה ' + fixedDone.n + (result.realOnly ? ' · פרקי אמת' : '') + ' · ' : '') + 'סיכום סימולציה · לא ציון רשמי</p>' +
      (typeof result.score === 'number' ? '<div class="sim-score"><span class="sim-score-num">' + result.score + '</span><span>ציון משוער · ' + esc(result.band) + (result.score >= 134 ? ' 🎉' : ' · עוד ' + (134 - result.score) + ' נקודות לפטור') + '</span></div>' : '') +
      (typeof result.score === 'number' && !result.practiceSet && estimatedScore() ? '<p class="sim-est">הציון המשוער הכללי שלך עודכן: <b>' + estimatedScore().score + '</b> (' + esc(estimatedScore().band) + '), לפי המבדק והסימולציות האחרונות.</p>' : '') +
      '<h2>' + result.correct + ' מתוך ' + result.total + ' תשובות נכונות</h2>' +
      '<p>דיוק בששת הפרקים העיקריים: ' + percent(result.correct / Math.max(1,result.total)) + '% · משך כולל: ' + Math.round(result.duration / 60000) + ' דקות · ' + result.sections + ' פרקים.</p>' +
      (result.experimental && result.experimental.total ? '<p class="muted">פרקים ניסיוניים: ' + result.experimental.correct + ' מתוך ' + result.experimental.total + ' נכונות. בבחינה הם מוסיפים עד 2 נקודות ולא מורידים.</p>' : '') +
      (result.levelPath && result.levelPath.length > 1 ? '<p><b>מסלול הקושי בפרקים:</b> <bdi dir="ltr">' + result.levelPath.join(' → ') + '</bdi> מתוך 5. כמו בבחינה האמיתית, כל פרק נבחר לפי הביצועים בפרקים שלפניו, אז רמה שעולה היא סימן טוב.</p>' : '') +
      '<h3>ביצועים לפי סוג שאלה</h3><ul class="result-list">' + bySkill + '</ul><h3>שאלות לחזרה</h3><ul class="result-list">' + wrong + '</ul>' +
      (result.writing ? '<h3>דוגמת כתיבה ניסיונית · ללא בדיקת דקדוק אוטומטית</h3><blockquote class="question-passage">' + esc(result.writing) + '</blockquote>' : '') +
      '<p><b>המלצה להמשך:</b> ' + esc(recommendation()) + '</p>' + (!result.practiceSet ? '<button class="button secondary" type="button" data-action="sim-debrief" data-at="' + result.at + '">תחקיר מלא – כל שאלה עם התשובה שלך</button> ' : '') + (session && session.date === todayKey() ? '<button class="button primary" type="button" data-action="ss-resume">לשלב הבא בשיעור של היום ←</button> ' : '') + '<button class="button ' + (session && session.date === todayKey() ? 'secondary' : 'primary') + '" type="button" data-action="' + (result.practiceSet ? 'hub-back' : 'new-simulation') + '">' + (result.practiceSet ? 'חזרה לתרגול' : fixedDone ? 'לכל הסימולציות' : 'סימולציה נוספת') + '</button></div>';
  }

  // ---- Personal study plan, from today to exam day ----
  // Four phases: foundations (course + basics), build (targeted practice + timed sections),
  // peak (full simulations + mistakes), taper (light review). The order of the skills and the word level
  // come from the live abilities, so the coming days change as the learner improves.
  var PLAN_LESSONS = ['exam','time','sentence','connectors','restatement','vocabulary','reading','wordparts','grammar','experimental','writing'];
  var PLAN_PHASES = [
    {id:'found',name:'יסודות',what:'שיעורי הקורס, מילים ותרגול ממוקד בתחום החלש'},
    {id:'build',name:'ביסוס',what:'תרגול לפי רמה, פרקים בזמן אמת וסימולציה שבועית'},
    {id:'peak',name:'שיא',what:'סימולציות מלאות, חזרה על טעויות ופרקים בזמן'},
    {id:'taper',name:'לפני הבחינה',what:'חזרה קלה, בלי חומר חדש'}
  ];
  var PLAN_PER_Q = {sentence:1.2,restatement:2,reading:3,vocabulary:.4,grammar:1,mixed:1.5};
  var PLAN_SECTION_MIN = {sentence:4,restatement:6,reading:15};
  var PLAN_DAILY_DRILL = {sentence:6,restatement:4,reading:5,grammar:6};

  function dailyLessons() { return course && Array.isArray(course.daily) ? course.daily : []; }

  // Daily lessons alternate between the authored series (da.., db..) so consecutive days vary.
  function dailyOrder() {
    var series = {};
    dailyLessons().forEach(function (l) { var p = String(l.id).slice(0, 2); (series[p] = series[p] || []).push(l); });
    var keys = Object.keys(series).sort().reverse(), out = [];
    for (var k = 0; keys.some(function (s) { return series[s][k]; }); k++) keys.forEach(function (s) { if (series[s][k]) out.push(series[s][k]); });
    return out;
  }

  function planIsSimDay(i, sh) {
    var phase = planPhaseOf(i, sh);
    return (phase === 1 && (i - sh.found) % 7 === 6) || (phase === 2 && (i - sh.found - sh.build) % 3 === 1) ||
      (sh.peak === 0 && sh.build === 0 && i === sh.found - 1 && sh.found >= 3);
  }

  function planHasCoreLesson(i, sh) {
    var L = PLAN_LESSONS.length;
    return PLAN_LESSONS.some(function (id, k) { return Math.min(sh.found - 1, Math.floor(k * sh.found / L)) === i; });
  }

  function planDailyEligible(i, sh) {
    var phase = planPhaseOf(i, sh);
    return phase < 3 && !planIsSimDay(i, sh) && (phase > 0 || !planHasCoreLesson(i, sh));
  }

  // One daily lesson per regular day. Lessons already done are skipped; each day's lesson is picked from the ones left
  // by the weak skills (the coach's focus for today), with grammar and a stronger skill mixed in. When all are done they repeat.
  var planDailyCache = {sig:'', map:null};
  function planDailySchedule(sh) {
    var p = state.plan, today = todayKey(), ti = Math.max(0, planDiff(p.startDate, today)), focus = coachToday().focus || planFocus();
    var sig = [p.startDate, p.examDate, today, focus.join(), Object.keys(state.course.completed).length, sh.found, sh.build, sh.peak, sh.taper].join('|');
    if (planDailyCache.sig === sig) return planDailyCache.map;
    var order = dailyOrder(), map = {};
    var doneOn = function (l, key) { var at = state.course.completed[l.id]; return !!at && planOnDay(key, at); };
    for (var i = 0; i < ti && i < sh.total; i++) {
      var key = planDate(p.startDate, i), got = order.filter(function (l) { return doneOn(l, key); })[0];
      if (got && planDailyEligible(i, sh)) map[i] = {lesson:got, repeat:false};
    }
    var pool = order.filter(function (l) { return !state.course.completed[l.id] || doneOn(l, today); });
    var wants = [focus[0], focus[1], focus[0], focus[2], focus[0], focus[1], 'grammar', focus[3]], n = 0, again = 0;
    for (var j = ti; j < sh.total; j++) {
      if (!planDailyEligible(j, sh)) continue;
      var lesson, repeat = false;
      if (pool.length) {
        var k = -1;
        if (j === ti) pool.some(function (l, x) { if (doneOn(l, today)) { k = x; return true; } return false; });
        if (k < 0) pool.some(function (l, x) { if (l.skill === wants[n % wants.length]) { k = x; return true; } return false; });
        lesson = pool.splice(k < 0 ? 0 : k, 1)[0];
      } else if (order.length) {
        lesson = order[again++ % order.length]; repeat = true;
      } else break;
      map[j] = {lesson:lesson, repeat:repeat, weak:lesson.skill === focus[0]};
      n++;
    }
    planDailyCache = {sig:sig, map:map};
    return map;
  }

  function planDailyLesson(i, sh) {
    if (!planDailyEligible(i, sh)) return null;
    return planDailySchedule(sh)[i] || null;
  }

  // A new exam date rebuilds the whole plan from today: phases, daily lessons and load. The coach recomputes the load on the next read.
  function applyExamDate(exam, minutes) {
    state.plan.examDate = exam;
    state.plan.minutes = minutes;
    state.plan.startDate = todayKey();
    state.coach = null;
    planDailyCache = {sig:'', map:null};
  }

  function examPanelMarkup() {
    var p = state.plan, set = !!p.examDate && planDiff(todayKey(), p.examDate) > 0;
    return '<section class="panel exam-card"><div><h3>תאריך הבחינה</h3><p class="muted small">' + (set ? 'עוד ' + planDiff(todayKey(), p.examDate) + ' ימים. שינוי התאריך בונה מחדש את כל התוכנית, כולל הקצב והעומס היומי.' : 'בחרו תאריך והתוכנית היומית תיבנה עד אליו, עם עומס שמתעדכן לפי ההצלחה והקרבה לבחינה.') + '</p></div>' +
      '<div class="sp-form"><input id="home-exam" type="date" aria-label="תאריך הבחינה" min="' + planDate(todayKey(), 1) + '" value="' + esc(set ? p.examDate : '') + '">' +
      '<button class="button primary" type="button" data-action="exam-set">' + (set ? 'עדכון התוכנית' : 'בניית התוכנית') + '</button></div></section>';
  }

  function planDate(base, n) { var d = new Date(base + 'T12:00:00'); d.setDate(d.getDate() + n); return todayKey(d); }
  function planDiff(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  function planShort(key) { var p = key.split('-'); return Number(p[2]) + '.' + Number(p[1]); }
  function planWeekday(key) { return ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'][new Date(key + 'T12:00:00').getDay()]; }

  // Weakest first (level, and how the last days went). Vocabulary is always in the rotation: it feeds every other section.
  function planFocus() {
    var score = function (s) { return abilityFor(s) - (coachSkill(s).weight - 1) * 2; };
    return ['sentence','restatement','reading','vocabulary'].sort(function (a,b) { return score(a) - score(b); });
  }

  function planShape() {
    var p = state.plan, total = planDiff(p.startDate, p.examDate);
    var taper = total >= 10 ? 2 : total >= 4 ? 1 : 0;
    var body = Math.max(0, total - taper);
    var found = Math.max(total >= 6 ? 1 : 0, Math.round(body * (total > 45 ? .3 : .35)));
    var peak = Math.round(body * .25);
    return {total:total, found:found, build:Math.max(0, body - found - peak), peak:peak, taper:taper};
  }

  function planPhaseOf(i, sh) {
    if (i < sh.found) return 0;
    if (i < sh.found + sh.build) return 1;
    if (i < sh.found + sh.build + sh.peak) return 2;
    return 3;
  }

  function planNewWords(min) { return min >= 90 ? 30 : min >= 60 ? 20 : min >= 45 ? 15 : 10; }

  function planTasks(i, sh) {
    var p = state.plan, phase = planPhaseOf(i, sh), focus = planFocus();
    var key = planDate(p.startDate, i), today = todayKey(), M = planMinutesFor(key);
    var tasks = [], used = 0;
    var add = function (t) { t.key = t.kind + ':' + (t.skill || t.lesson || t.section || ''); tasks.push(t); used += t.min; };
    var practice = function (skill, budget) {
      var n = Math.max(skill === 'vocabulary' ? 10 : 3, Math.round(budget / PLAN_PER_Q[skill]));
      if (skill === 'vocabulary') n = Math.min(25, Math.round(n / 5) * 5);
      var same = tasks.filter(function (t) { return t.kind === 'practice' && t.skill === skill; })[0];
      if (same) { var extra = Math.round(n * PLAN_PER_Q[skill]); same.n += n; same.min += extra; used += extra; return; }
      add({kind:'practice', skill:skill, n:n, min:Math.round(n * PLAN_PER_Q[skill])});
    };
    var addDaily = function () {
      var daily = planDailyLesson(i, sh);
      if (!daily) return;
      add({kind:'lesson', lesson:daily.lesson.id, min:daily.lesson.minutes || 10, daily:true, repeat:daily.repeat, weak:!!daily.weak});
      var drill = daily.lesson.drill && daily.lesson.drill.practiceType;
      if (PLAN_DAILY_DRILL[drill]) add({kind:'practice', skill:drill, n:PLAN_DAILY_DRILL[drill], min:Math.round(PLAN_DAILY_DRILL[drill] * PLAN_PER_Q[drill]), drill:true});
    };
    var words = planNewWords(M);
    if (phase === 3) {
      if (i === sh.total - 1) {
        add({kind:'lesson', lesson:'examday', min:15});
        add({kind:'words', n:0, min:10, light:true});
      } else {
        add({kind:'section', section:focus.filter(function (s) { return s !== 'vocabulary'; })[0], min:0});
        tasks[0].min = PLAN_SECTION_MIN[tasks[0].section]; used = tasks[0].min;
        add({kind:'words', n:0, min:10, light:true});
        add({kind:'lesson', lesson:'examday', min:15});
      }
      return {key:key, phase:phase, tasks:tasks, minutes:used};
    }
    // Weekly full simulation in build, every third day in peak; at least one before the exam.
    var simDay = planIsSimDay(i, sh);
    var retest = sh.total >= 28 && i === sh.found + Math.floor(sh.build / 2) && !simDay;
    if (simDay) {
      add({kind:'sim', min:60});
      add({kind:'words', n:0, min:Math.max(10, M - 60 >= 10 ? Math.min(20, M - 60) : 10), light:true});
      // a long day (e.g. two hours) also goes over mistakes after the simulation
      if (M - used >= 15) add({kind:'review', skill:'mixed', n:Math.max(5, Math.round((M - used) / 1.5)), min:M - used});
      return {key:key, phase:phase, tasks:tasks, minutes:used};
    }
    if (retest) add({kind:'retest', min:45});
    add({kind:'words', n:phase === 2 ? Math.round(words / 2) : words, min:Math.round(M * (phase === 0 ? .25 : phase === 1 ? .2 : .15))});
    addDaily();
    // Coach: when mistakes pile up, today starts the practice with a block that fixes them.
    if (key === today) {
      var openMistakes = coachToday().mistakes;
      if (openMistakes >= 6 && M - used >= 20) {
        var nFix = Math.min(openMistakes, M >= 90 ? 16 : 10);
        add({kind:'fix', n:nFix, min:Math.round(nFix * 1.5)});
      }
    }
    if (phase === 0) {
      // Lessons spread over the foundation days; an unfinished earlier lesson is carried to today.
      var L = PLAN_LESSONS.length;
      PLAN_LESSONS.forEach(function (id, k) {
        if (Math.min(sh.found - 1, Math.floor(k * sh.found / L)) === i && lessonById(id)) add({kind:'lesson', lesson:id, min:Math.min(30, lessonById(id).minutes || 20)});
      });
      if (key === today) {
        var overdue = PLAN_LESSONS.filter(function (id, k) { return Math.floor(k * sh.found / L) < i && lessonById(id) && !state.course.completed[id]; })[0];
        if (overdue && !tasks.some(function (t) { return t.lesson === overdue; })) add({kind:'lesson', lesson:overdue, min:Math.min(30, lessonById(overdue).minutes || 20), overdue:true});
      }
      // Practice what today's lesson taught; otherwise the two weakest exam skills, two days to one.
      var LESSON_SKILL = {sentence:'sentence',connectors:'sentence',restatement:'restatement',reading:'reading',vocabulary:'vocabulary',wordparts:'vocabulary',grammar:'grammar'};
      var taught = tasks.filter(function (t) { return t.kind === 'lesson' && LESSON_SKILL[t.lesson]; }).map(function (t) { return LESSON_SKILL[t.lesson]; })[0];
      var weakMain = focus.filter(function (s) { return s !== 'vocabulary'; });
      var left = M - used;
      if (left >= 8) practice(taught || weakMain[i % 3 === 2 ? 1 : 0], left);
      if (M - used >= 8) practice(weakMain[0] === taught ? weakMain[1] : weakMain[0], M - used);
    } else if (phase === 1) {
      var main = focus.filter(function (s) { return s !== 'vocabulary'; });
      if ((i - sh.found) % 7 === 3) add({kind:'writing', min:15});
      var sec = main[i % 3 === 2 ? 1 : 0];
      if (M - used >= 20) add({kind:'section', section:sec, min:PLAN_SECTION_MIN[sec]});
      if (focus.indexOf('vocabulary') < 2 && M - used >= 14) practice('vocabulary', 8);
      var rest = M - used;
      // Coach: when the weakest skill went badly in the last days, it gets the big practice block today.
      var weakFirst = key === today && coachSkill(main[0]).weight > 1;
      if (rest >= 8) practice(weakFirst ? main[0] : main[i % 2 === 0 ? 0 : 1], Math.round(rest * (rest >= 25 ? .6 : 1)));
      rest = M - used;
      if (rest >= 8) practice(weakFirst ? main[1] : main[i % 2 === 0 ? 1 : 2], rest);
    } else {
      var weak2 = focus.filter(function (s) { return s !== 'vocabulary'; });
      add({kind:'section', section:weak2[0], min:PLAN_SECTION_MIN[weak2[0]]});
      if (M - used >= 15) add({kind:'section', section:weak2[1], min:PLAN_SECTION_MIN[weak2[1]]});
      if (M - used >= 8) add({kind:'review', skill:'mixed', n:Math.max(5, Math.round((M - used) / 1.5)), min:M - used});
    }
    return {key:key, phase:phase, tasks:tasks, minutes:used};
  }

  function planOnDay(key, filter) {
    var start = new Date(key + 'T00:00:00').getTime(), end = start + 86400000;
    if (typeof filter === 'number') return filter >= start && filter < end;
    return function (at) { return at >= start && at < end; };
  }

  function planTaskDone(t, key) {
    var manual = state.plan.done && state.plan.done[key] && state.plan.done[key][t.key];
    if (manual) return 'manual';
    var on = planOnDay(key);
    var hist = state.history.filter(function (h) { return on(h.at); });
    if (t.kind === 'lesson') {
      var doneAt = state.course.completed[t.lesson];
      return doneAt && (!t.repeat || on(doneAt)) ? 'auto' : '';
    }
    if (t.kind === 'words') {
      var rated = Object.keys(state.wordProgress).filter(function (id) { return on(state.wordProgress[id].lastReviewedAt); }).length;
      return rated >= (t.n || 10) ? 'auto' : '';
    }
    if (t.kind === 'practice') return hist.filter(function (h) { return h.skill === t.skill; }).length >= t.n ? 'auto' : '';
    if (t.kind === 'fix') return hist.filter(function (h) { return h.fix; }).length >= t.n ? 'auto' : '';
    if (t.kind === 'review') return hist.length >= t.n ? 'auto' : '';
    var sims = state.simulations.filter(function (s) { return on(s.at); });
    if (t.kind === 'section') return sims.some(function (s) { return s.sections === 1; }) ? 'auto' : '';
    if (t.kind === 'sim') return sims.some(function (s) { return s.sections >= 6; }) ? 'auto' : '';
    if (t.kind === 'retest') return state.placement && on(state.placement.completedAt || 0) ? 'auto' : '';
    return '';
  }

  function planTaskText(t) {
    var L = t.lesson && lessonById(t.lesson);
    if (t.kind === 'words') return t.light ? ['חזרה על מילים', 'רק המילים שמחכות לחזרה. בלי מילים חדשות.'] :
      [t.n + ' מילים חדשות + החזרות של היום', 'בוחרים את הפירוש הנכון. מילה שטעית בה חוזרת עד שתדע אותה. הרמה שלך: ' + vocabTarget().toFixed(1) + ' מתוך 5.'];
    if (t.kind === 'lesson') return [(t.daily ? 'שיעור יומי: ' : 'שיעור: ') + (L ? L.title : t.lesson), (t.overdue ? 'נשאר מיום קודם. ' : '') + (t.weak ? 'נבחר כי זה התחום החלש שלך כרגע. ' : '') + (t.repeat ? 'חזרה על שיעור שכבר למדת. ' : '') + (L ? L.subtitle : '')];
    if (t.kind === 'practice') return [t.n + ' שאלות ב' + skillLabel(t.skill), 'ברמה ' + targetDifficulty(t.skill) + ' מתוך 5. קוראים את ההסבר אחרי כל טעות.'];
    if (t.kind === 'review') return [t.n + ' שאלות בתרגול מותאם', 'כולל חזרה על שאלות שטעית בהן.'];
    if (t.kind === 'fix') return ['תיקון טעויות: ' + t.n + ' שאלות', 'המאמן הוסיף את הבלוק כי נצברו טעויות פתוחות. תשובה נכונה מוציאה שאלה מהרשימה.'];
    if (t.kind === 'section') return ['פרק ' + skillLabel(t.section) + ' בזמן אמת', PLAN_SECTION_MIN[t.section] + ' דקות, בלי עצירות. כמו בבחינה.'];
    if (t.kind === 'sim') return ['סימולציה מלאה', '8 פרקים בזמן אמת. אחר כך עוברים על כל טעות.'];
    if (t.kind === 'retest') return ['מבדק רמה חוזר', 'אמצע הדרך: בודקים כמה התקדמת. התוכנית מתעדכנת לפי התוצאה.'];
    if (t.kind === 'writing') return ['מטלת כתיבה', '90–120 מילים ב־12 דקות.'];
    return [t.kind, ''];
  }

  function planTaskButton(t) {
    var go = 'class="button secondary sp-go" type="button"';
    if (t.kind === 'words') return '<button ' + go + ' data-view="vocabulary">לכרטיסיות</button>';
    if (t.kind === 'lesson') return '<button ' + go + ' data-action="open-lesson" data-lesson="' + esc(t.lesson) + '">לשיעור</button>';
    if (t.kind === 'practice' || t.kind === 'review') return '<button ' + go + ' data-action="plan-practice" data-skill="' + esc(t.skill) + '">לתרגול</button>';
    if (t.kind === 'fix') return '<button ' + go + ' data-action="practice-mistakes">לתיקון</button>';
    if (t.kind === 'section') return '<button ' + go + ' data-action="plan-section" data-section="' + esc(t.section) + '">להתחיל</button>';
    if (t.kind === 'sim') return '<button ' + go + ' data-action="plan-sim">להתחיל</button>';
    if (t.kind === 'retest') return '<button ' + go + ' data-action="retake-placement">למבדק</button>';
    if (t.kind === 'writing') return '<button ' + go + ' data-action="plan-writing">לכתיבה</button>';
    return '';
  }

  function planTaskRow(t, key, live) {
    var done = planTaskDone(t, key), txt = planTaskText(t);
    return '<li class="sp-task' + (done ? ' done' : '') + '"><label><input type="checkbox" data-plan-task="' + esc(t.key) + '" data-plan-date="' + key + '"' + (done ? ' checked' : '') + (done === 'auto' ? ' disabled' : '') + '>' +
      '<span><b>' + esc(txt[0]) + '</b><small>' + esc(txt[1]) + (done === 'auto' ? ' · סומן אוטומטית' : '') + '</small></span></label>' +
      '<span class="sp-min">' + t.min + ' דק׳</span>' + (live && !done ? planTaskButton(t) : '') + '</li>';
  }

  function planSetupMarkup(editing) {
    var p = state.plan, min = planDate(todayKey(), 3);
    return '<section class="panel sp-setup"><h3>' + (editing ? 'עדכון התוכנית' : 'מתי הבחינה?') + '</h3>' +
      '<p>התוכנית נבנית מהמבדק שלך: הקורס, המילים ברמה שלך, תרגול בתחומים החלשים קודם, פרקים בזמן אמת וסימולציות מלאות, עד יום הבחינה.</p>' +
      '<div class="sp-form"><label>תאריך הבחינה<input id="plan-exam" type="date" min="' + min + '" value="' + esc(p.examDate || '') + '"></label>' +
      '<label>זמן ביום<select id="plan-minutes">' + [30,45,60,90,120].map(function (m) { return '<option value="' + m + '"' + ((p.examDate ? p.minutes || 45 : 120) === m ? ' selected' : '') + '>' + m + ' דקות</option>'; }).join('') + '</select></label>' +
      '<button class="button primary" type="button" data-action="plan-save">' + (editing ? 'עדכון' : 'בניית התוכנית') + '</button>' +
      (editing ? '<button class="button secondary" type="button" data-action="plan-cancel">ביטול</button>' : '') + '</div>' +
      '<p class="muted small">אפשר לבדוק את מועדי הבחינה באתר מאל״ו. ביום עם פחות זמן, עדיף לעשות רק את המשימה הראשונה מאשר לדלג על היום.</p></section>';
  }

  function planDayDetails(d, sh, open) {
    var done = d.tasks.filter(function (t) { return planTaskDone(t, d.key); }).length;
    var past = d.key < todayKey();
    var label = d.tasks.map(function (t) { return planTaskText(t)[0]; }).join(' · ');
    return '<details class="sp-day' + (past ? ' past' : '') + (done === d.tasks.length ? ' full' : '') + '"' + (open ? ' open' : '') + '><summary><span class="sp-date">' + planWeekday(d.key) + ' ' + planShort(d.key) + '</span>' +
      '<span class="sp-sum">' + esc(label) + '</span><span class="sp-min">' + (done === d.tasks.length ? '✓' : done ? done + '/' + d.tasks.length : d.minutes + ' דק׳') + '</span></summary>' +
      '<ul class="sp-tasks">' + d.tasks.map(function (t) { return planTaskRow(t, d.key, d.key === todayKey()); }).join('') + '</ul></details>';
  }

  function coachPanel() {
    var c = coachToday(), sk = c.skills, pct = function (a) { return Math.round(a * 100) + '%'; };
    var active = COACH_SKILLS.filter(function (s) { return sk[s] && sk[s].n; }).sort(function (a, b) { return sk[a].acc - sk[b].acc; });
    var li = function (t) { return '<li>' + t + '</li>'; };
    var diag = active.length ? active.map(function (s) {
      var x = sk[s], trend = x.prev === null ? '' : x.acc > x.prev + .05 ? ' <span class="up">▲</span>' : x.acc < x.prev - .05 ? ' <span class="down">▼</span>' : '';
      return li('<b>' + esc(skillLabel(s)) + '</b> ' + pct(x.acc) + trend + ' <small>(' + x.n + ' תשובות' + (x.sec ? ' · ' + x.sec + ' שנ׳ לשאלה' : '') + ')</small>');
    }).join('') : li('עוד אין תשובות מ־3 הימים האחרונים. מחר בבוקר יופיע כאן האבחון הראשון.');
    var plan = [];
    active.forEach(function (s) {
      if (sk[s].weight > 1) plan.push(li('יותר זמן היום ל<b>' + esc(skillLabel(s)) + '</b>: ' + pct(sk[s].acc) + ' בימים האחרונים.'));
      else if (sk[s].weight < 1) plan.push(li('<b>' + esc(skillLabel(s)) + '</b> חזקה (' + pct(sk[s].acc) + '): פחות זמן, רמה גבוהה יותר.'));
    });
    if (c.mistakes >= 6) plan.push(li('נוסף בלוק <b>תיקון טעויות</b>: יש ' + c.mistakes + ' שאלות פתוחות שטעית בהן.'));
    if (!plan.length) plan.push(li(active.length ? 'החלוקה מאוזנת: אין תחום שחורג מהאחרים.' : 'עד שיהיו נתונים, הזמן מחולק לפי מבדק הרמה.'));
    var diff = [];
    COACH_SKILLS.forEach(function (s) {
      var x = sk[s], lvl = targetDifficulty(s);
      if (x.shift > 0) diff.push(li('<b>' + esc(skillLabel(s)) + '</b>: עולים לרמה ' + lvl + ' (' + pct(x.acc) + ' הצלחה).'));
      if (x.shift < 0) diff.push(li('<b>' + esc(skillLabel(s)) + '</b>: יורדים לרמה ' + lvl + ' לחיזוק הבסיס (' + pct(x.acc) + ').'));
    });
    if (eliteTime('sentence')) diff.push(li('<b>השלמת משפטים</b>: קודם שאלות ברמה 5 שנבנו לפי השאלות הקשות במבחנים הרשמיים (מילים אקדמיות, מסיחים דומים).'));
    if (!diff.length) diff.push(li('הרמות נשארות כמו שהן. הן עולות אחרי 8 תשובות לפחות עם 80% הצלחה, ויורדות מתחת ל־50%.'));
    var ld = c.load, pace = [];
    if (ld.left !== null) pace.push(li('<b>' + ld.left + '</b> ימים לבחינה' + (ld.gap !== null ? (ld.gap > 0 ? ' · עוד ' + ld.gap + ' נקודות לפטור' : ' · ברמת פטור') : '') + '.'));
    ld.why.forEach(function (w) { pace.push(li(w)); });
    pace.push(li(ld.factor === 1 ? 'העומס היומי כמו שבחרת: <b>' + (state.plan.minutes || 45) + ' דק׳</b>.' : 'העומס היום: <b>' + planMinutesFor(todayKey()) + ' דק׳</b> במקום ' + (state.plan.minutes || 45) + ' (' + (ld.factor > 1 ? 'יותר' : 'פחות') + ' ב־' + Math.round(Math.abs(ld.factor - 1) * 100) + '%).'));
    var card = function (code, title, body) { return '<article class="coach-card"><span class="coach-code" dir="ltr">' + code + '</span><h4>' + title + '</h4><ul>' + body + '</ul></article>'; };
    return '<section class="panel coach"><div class="coach-head"><h3>המאמן היומי</h3><p class="muted small">כל בוקר ארבעה סוכנים עוברים על התשובות שלך מ־3 הימים האחרונים ומתאימים את היום: אבחון, תכנון, קושי, וקצב ועומס לפי הקרבה לבחינה.</p></div>' +
      '<div class="coach-grid">' + card('AGENT 01', 'אבחון', diag) + card('AGENT 02', 'תכנון היום', plan.join('')) + card('AGENT 03', 'רמת קושי', diff.join('')) + card('AGENT 04', 'קצב ועומס', pace.join('')) + '</div></section>';
  }

  // One card per plan day: what the day holds, and a single start button that runs the whole day as one session.
  function planDayCard(d, dayNo, last) {
    var today = todayKey(), isToday = d.key === today, past = d.key < today;
    var doneN = d.tasks.filter(function (t) { return planTaskDone(t, d.key); }).length, full = doneN === d.tasks.length;
    var action = isToday ? '<button class="button primary sp-day-go" type="button" data-view="session">' + (full ? 'הושלם ✓ · לצפייה' : doneN ? 'להמשיך (' + doneN + '/' + d.tasks.length + ') ←' : 'התחל ←') + '</button>'
      : past ? '<span class="sp-day-state">' + (full ? '✓ הושלם' : doneN ? doneN + '/' + d.tasks.length + ' בוצעו' : 'עבר') + '</span>'
      : '<span class="sp-day-state">נפתח ב־' + planWeekday(d.key) + ' ' + planShort(d.key) + '</span>';
    var detail = isToday ? '<details class="sp-day-detail"><summary>פירוט ומשימות בודדות</summary><ul class="sp-tasks">' + d.tasks.map(function (t) { return planTaskRow(t, today, true); }).join('') + '</ul></details>' : '';
    return '<article class="sp-daycard' + (isToday ? ' today' : '') + (full ? ' full' : '') + (past ? ' past' : '') + '">' +
      '<header><span class="sp-dayno">' + (last ? 'יום הבחינה' : 'יום ' + dayNo) + '</span><b>' + planWeekday(d.key) + ' ' + planShort(d.key) + (isToday ? ' · היום' : '') + '</b>' +
      '<span class="sp-daytag">' + PLAN_PHASES[d.phase].name + '</span><span class="sp-daymin">' + d.minutes + ' דק׳</span></header>' +
      '<ol class="sp-daytasks">' + d.tasks.map(function (t) { return '<li' + (planTaskDone(t, d.key) ? ' class="done"' : '') + '><span>' + esc(planTaskText(t)[0]) + '</span><small>' + t.min + ' דק׳</small></li>'; }).join('') + '</ol>' +
      detail + '<div class="sp-day-act">' + action + '</div></article>';
  }

  function planMinutesChips() {
    var cur = state.plan.minutes || 45;
    return '<div class="sp-minutes" role="group" aria-label="זמן לימוד ביום"><span>זמן ביום:</span>' + [45,60,90,120].map(function (m) {
      return '<button type="button" class="seg-chip" data-action="plan-minutes" data-m="' + m + '" aria-pressed="' + (cur === m) + '">' + (m === 120 ? 'שעתיים' : m === 90 ? 'שעה וחצי' : m === 60 ? 'שעה' : m + ' דק׳') + '</button>';
    }).join('') + '</div>';
  }

  function renderPlan() {
    var p = state.plan;
    if (!p.examDate || planEditing) {
      root.innerHTML = '<div class="view-title"><div><h2>התוכנית שלי עד הבחינה</h2><p>תוכנית יומית אישית, שמתעדכנת לפי ההתקדמות שלך.</p></div></div>' + planSetupMarkup(!!p.examDate);
      return;
    }
    var today = todayKey(), left = planDiff(today, p.examDate);
    if (left < 0) {
      root.innerHTML = '<div class="view-title"><div><h2>התוכנית שלי עד הבחינה</h2><p>הבחינה ב־' + formatDate(p.examDate + 'T12:00:00') + ' כבר עברה. בהצלחה!</p></div></div>' + planSetupMarkup(true);
      return;
    }
    if (!p.startDate || p.startDate > today || planDiff(p.startDate, p.examDate) < 1) { p.startDate = today; saveState(); }
    var sh = planShape(), days = [];
    for (var i = 0; i < sh.total; i++) days.push(planTasks(i, sh));
    var ti = planDiff(p.startDate, today), td = days[ti];
    var phaseNow = td ? td.phase : 3;
    var ranges = [sh.found, sh.build, sh.peak, sh.taper], acc = 0;
    var strip = PLAN_PHASES.map(function (ph, k) {
      var from = acc, n = ranges[k]; acc += n;
      if (!n) return '';
      return '<li class="sp-phase' + (k === phaseNow ? ' on' : k < phaseNow ? ' past' : '') + '" style="flex:' + n + '"><b>' + ph.name + '</b><small>' + planShort(planDate(p.startDate, from)) + (n > 1 ? '–' + planShort(planDate(p.startDate, from + n - 1)) : '') + '</small></li>';
    }).join('');
    var focus = planFocus();
    var focusHtml = focus.map(function (s, k) { return '<li><span>' + (k + 1) + '</span>' + esc(skillLabel(s)) + '<small>רמה ' + abilityFor(s).toFixed(1) + '</small></li>'; }).join('');
    var todayHtml = '<section class="panel sp-today"><h3>היום הבחינה</h3><p>לא לומדים חומר חדש. אוכלים טוב, מגיעים מוקדם, ובכל פרק מתחילים מהשאלות המהירות. בהצלחה!</p><button class="button secondary" type="button" data-action="open-lesson" data-lesson="examday">לשיעור יום הבחינה</button></section>';
    var missed = days.slice(0, Math.max(0, ti)).filter(function (d) { return d.tasks.some(function (t) { return !planTaskDone(t, d.key); }); }).length;
    var past = days.slice(0, Math.max(0, ti));
    var dayCards = '';
    if (left > 0) {
      var ahead = days.slice(Math.max(0, ti)), cardHtml = function (d) { var k = days.indexOf(d); return planDayCard(d, k + 1, k === days.length - 1); };
      var shown = ahead.slice(0, 14).map(cardHtml).join(''), later = ahead.slice(14);
      dayCards = '<section class="sp-days" aria-label="ימי התוכנית"><div class="sp-days-head"><h3>ימי התוכנית</h3><p class="muted small">כל יום מוכן מראש. לוחצים "התחל" והשיעור של היום רץ שלב אחרי שלב: מילים, שיעור, תרגול, פרקים בזמן וכתיבה.</p></div>' +
        '<div class="sp-daygrid">' + shown + '</div>' +
        (later.length ? '<details class="sp-week sp-later"><summary>עוד ' + later.length + ' ימים עד הבחינה</summary><div class="sp-daygrid">' + later.map(cardHtml).join('') + '</div></details>' : '') + '</section>';
    }
    root.innerHTML = '<div class="view-title"><div><h2>התוכנית שלי עד הבחינה</h2><p>הבחינה ב־' + formatDate(p.examDate + 'T12:00:00') + ' · ' + (p.minutes === 120 ? 'שעתיים' : p.minutes + ' דקות') + ' ביום</p></div>' +
      '<div class="sp-count"><b>' + left + '</b><span>' + (left === 1 ? 'יום' : 'ימים') + ' לבחינה</span></div></div>' +
      planMinutesChips() + '<ol class="sp-phases">' + strip + '</ol>' + (left > 0 ? coachPanel() : '') + (left === 0 ? todayHtml : dayCards) +
      '<section class="panel sp-focus"><h3>סדר העדיפויות שלך עכשיו</h3><ol>' + focusHtml + '</ol><p class="muted small">לפי הרמה שלך בכל תחום, מהחלש לחזק. הסדר והימים הבאים מתעדכנים אחרי כל תרגול.' + (missed ? ' ' + missed + ' ימים קודמים לא הושלמו עד הסוף: לא משלימים אותם, ממשיכים מהיום.' : '') + '</p></section>' +
      (past.length ? '<section class="panel"><details class="sp-week"><summary>ימים שעברו<small>' + past.length + ' ימים</small></summary>' + past.map(function (d) { return planDayDetails(d, sh, false); }).join('') + '</details></section>' : '') +
      '<p><button class="button secondary" type="button" data-action="plan-edit">שינוי תאריך הבחינה</button></p>';
  }

  // ---- Today's lesson: the plan's tasks for today, done one step after another on one screen ----
  var session = null;

  function sessionToday() {
    var p = state.plan, today = todayKey();
    if (!p.examDate || planDiff(today, p.examDate) < 1) return null;
    if (!p.startDate || p.startDate > today) { p.startDate = today; saveState(); }
    return planTasks(planDiff(p.startDate, today), planShape());
  }

  function sessionMarkDone(key) {
    var today = todayKey();
    state.plan.done[today] = state.plan.done[today] || {};
    state.plan.done[today][key] = true;
    saveState();
  }

  function sessionHistToday(filter) {
    var on = planOnDay(todayKey());
    return state.history.filter(function (h) { return on(h.at) && (!filter || filter(h)); }).length;
  }

  function sessionProgress(t) {
    if (t.kind === 'practice') return Math.min(t.n, sessionHistToday(function (h) { return h.skill === t.skill; }));
    if (t.kind === 'review') return Math.min(t.n, sessionHistToday());
    if (t.kind === 'fix') return Math.min(t.n, sessionHistToday(function (h) { return h.fix; }));
    return 0;
  }

  // Word steps: new words are asked English → Hebrew; review words in a mix of directions.
  function sessionWordsInit(t) {
    var on = planOnDay(todayKey()), q = adaptiveWordQueue();
    var ratedToday = Object.keys(state.wordProgress).filter(function (id) { return on(state.wordProgress[id].lastReviewedAt); }).length;
    var ids, fresh = {};
    if (t.kind === 'practice') {
      ids = q.learning.concat(q.fresh).slice(0, Math.max(0, t.n - sessionProgress(t))).map(function (w) { return w.id; });
    } else {
      var news = t.light ? [] : q.fresh.slice(0, Math.max(0, t.n - ratedToday));
      news.forEach(function (w) { fresh[w.id] = true; });
      ids = q.due.slice(0, 40).map(function (w) { return w.id; }).concat(news.map(function (w) { return w.id; }));
      // Interleave: two reviews, one new word, so new words are spaced out.
      var rev = ids.filter(function (id) { return !fresh[id]; }), nw = ids.filter(function (id) { return fresh[id]; }), mixed = [];
      while (rev.length || nw.length) { if (rev.length) mixed.push(rev.shift()); if (rev.length) mixed.push(rev.shift()); if (nw.length) mixed.push(nw.shift()); }
      ids = mixed;
    }
    return {key:t.key, queue:ids, total:ids.length, fresh:fresh, seen:{}, right:0, wrong:0, item:null};
  }

  function sessionWordItem(w) {
    if (w.item || !w.queue.length) return w.item;
    var word = wordById(w.queue[0]);
    var modes = w.fresh[word.id] && !w.seen[word.id] ? ['en-he'] : ['en-he','he-en','context','fill'];
    if (!new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b','i').test(word.exampleSentence)) modes = modes.filter(function (m) { return m !== 'fill' && m !== 'context'; });
    w.item = {wordId:word.id, isNew:!!(w.fresh[word.id] && !w.seen[word.id]), q:createWordQuiz(word, modes[Math.floor(Math.random() * modes.length)]), picked:null, startedAt:Date.now()};
    return w.item;
  }

  function sessionWordAnswer(k) {
    var w = session.words, it = w && w.item;
    if (!it || it.picked !== null) return;
    it.picked = k;
    var q = it.q, correct = k === q.answer, word = wordById(it.wordId);
    recordAnswer({id:q.id, skill:'vocabulary', type:'vocabulary', difficulty:q.difficulty, correct:correct, selected:q.options[k], elapsed:Date.now() - it.startedAt, terms:[word.word], at:Date.now()});
    if (!w.seen[word.id]) it.known = rateWord(word.id, correct ? 'known' : 'difficult', true);
    it.sent = (state.wordProgress[word.id] || {}).sent || 0;
    it.mastered = (state.wordProgress[word.id] || {}).status === 'mastered';
    w.seen[word.id] = true;
    if (correct) w.right++; else w.wrong++;
    session.stats.answered++; if (correct) session.stats.correct++;
    renderSession();
    sessionReveal();
  }

  function sessionReveal() {
    var fb = root.querySelector('.ss-fb, .afb');
    if (fb && fb.getBoundingClientRect().bottom > window.innerHeight) fb.scrollIntoView({block:'end', behavior:'smooth'});
  }

  function sessionWordNext() {
    var w = session.words, it = w.item;
    if (!it) return;
    var id = w.queue.shift();
    if (it.picked !== it.q.answer) w.queue.splice(Math.min(3, w.queue.length), 0, id); // a miss comes back a few words later
    w.item = null;
    if (!w.queue.length) {
      sessionMarkDone(w.key);
      return sessionAdvance('סיימת את המילים: ' + w.total + ' מילים' + (w.wrong ? ', ' + w.wrong + ' טעויות תוקנו בחזרה' : ', בלי טעויות'));
    }
    renderSession();
    var card = root.querySelector('.ss-body');
    if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({block:'start'});
  }

  // Exam-type questions for a skill, the same way the practice picks them: mistakes due for review,
  // then unmastered questions near the current level; a reading passage is finished before a new one starts.
  function sessionPick(skill) {
    var weak = getWeakSkill();
    var pool = content.questions.filter(function (q) {
      return q.type !== 'listening' && !isTyped(q) && (skill === 'mixed' || q.skill === skill || q.type === skill);
    });
    if (skill === 'mixed') { var wp = pool.filter(function (q) { return q.skill === weak; }); if (wp.length) pool = wp; }
    return pickQuestion(pool, session.qSeen, session.qPrev);
  }

  // The coach's mistakes block: only questions whose latest answer was wrong.
  function sessionPickFix() {
    var wrong = mistakeEntries().map(function (h) { return questionById(h.id); }).filter(Boolean);
    var pool = wrong.filter(function (q) { return q.options && q.type !== 'listening' && !isTyped(q) && !session.qSeen[q.id]; });
    if (pool.length) return {q:shuffle(pool)[0], review:true};
    // Mistakes that cannot be shown here (listening, typed, already seen today):
    // practise the same word or question type with another question instead.
    var order = shuffle(wrong.slice());
    for (var i = 0; i < order.length; i++) {
      var key = followUpKey(order[i]);
      var other = key && followUpQuestion(Object.assign({from:order[i].id}, key), session.qSeen);
      if (other && other.options && !isTyped(other) && other.type !== 'listening') return {q:other, review:false};
    }
    var skill = order.length ? order[0].skill : 'sentence';
    return sessionPick(skill === 'listening' || skill === 'vocabulary' ? 'sentence' : skill);
  }

  function sessionQuestion(t) {
    if (session.q && session.q.key === t.key) return session.q;
    var fu = t.kind !== 'fix' ? dueFollowUp(session.qSeen) : null;
    var pk = fu ? {q:fu.q} : t.kind === 'fix' ? sessionPickFix() : sessionPick(t.skill), q = pk && pk.q;
    session.q = q ? {key:t.key, q:q, review:!!pk.review, repeat:!!pk.repeat, followUp:fu && fu.f, picked:null, checked:false, startedAt:Date.now()} : null;
    if (q) { session.qSeen[q.id] = true; session.qPrev = q; }
    return session.q;
  }

  function sessionCheck() {
    var s = session.q;
    if (!s || s.checked || s.picked === null) return;
    s.checked = true;
    var q = s.q, correct = s.picked === q.answer, before = targetDifficulty(q.skill);
    recordAnswer({id:q.id, skill:q.skill, type:q.type, difficulty:q.difficulty, correct:correct, selected:q.options[s.picked], elapsed:Date.now() - s.startedAt, terms:q.terms || [], fix:/^fix:/.test(s.key) || undefined, at:Date.now()});
    var after = targetDifficulty(q.skill);
    s.level = after > before ? 'up' : after < before ? 'down' : '';
    if (s.followUp) settleFollowUp(s.followUp, correct);
    if (!correct) addFollowUp(q);
    s.learned = rateOptionWords(q, correct, s.picked);
    if (q.wordId && rateWord(q.wordId, correct ? 'known' : 'difficult', true)) { var sw2 = wordById(q.wordId); if (sw2) s.learned.push(sw2.word); }
    saveState();
    session.stats.answered++; if (correct) session.stats.correct++;
    renderSession();
    sessionReveal();
  }

  function sessionStepBody(t, done) {
    var txt = planTaskText(t);
    var head = '<div class="ss-step-head"><h3>' + esc(txt[0]) + '</h3><p>' + esc(txt[1]) + '</p></div>';
    var finished = function (msg) {
      return head + '<div class="ss-done"><b>✓</b><p>' + (msg || 'השלב הזה הושלם.') + '</p><button class="button primary" type="button" data-action="ss-next">לשלב הבא ←</button></div>';
    };
    if (done) {
      var sw = session.words && session.words.key === t.key ? session.words : null;
      return finished(sw && sw.total ? 'עברת על ' + sw.total + ' מילים. ' + (sw.wrong ? sw.wrong + ' טעויות תוקנו בחזרה.' : 'בלי טעויות!') : '');
    }

    if (t.kind === 'words' || (t.kind === 'practice' && t.skill === 'vocabulary')) {
      if (!session.words || session.words.key !== t.key) session.words = sessionWordsInit(t);
      var w = session.words;
      if (!w.queue.length) {
        sessionMarkDone(t.key);
        return finished(w.total ? 'עברת על כל המילים: ' + w.right + ' נכונות מהניסיון הראשון או אחרי חזרה.' : 'אין מילים שמחכות לחזרה היום.');
      }
      var it = sessionWordItem(w), q = it.q, word = wordById(it.wordId);
      var doneN = w.total - w.queue.length;
      var opts = q.options.map(function (o, k) {
        var cls = it.picked === null ? '' : k === q.answer ? ' is-correct' : k === it.picked ? ' is-wrong' : ' is-dim';
        return '<li><button class="ss-opt' + cls + '" type="button" dir="' + optDir(o) + '" data-ss-word="' + k + '"' + (it.picked !== null ? ' disabled' : '') + '><span class="ss-letter">' + (k + 1) + '</span><span dir="auto">' + esc(o) + '</span></button></li>';
      }).join('');
      var fb = '';
      if (it.picked !== null) {
        var ok = it.picked === q.answer;
        var wn = !ok ? '' : it.known ? '<p class="afb-known">✓ נוספה למילים שאתה יודע: <bdi dir="ltr">' + esc(word.word) + '</bdi></p>'
          : !it.mastered && it.sent > 0 && it.sent < 3 ? '<p class="afb-step"><b><bdi dir="ltr">' + esc(word.word) + '</bdi></b>: ' + it.sent + ' מתוך 3 הצלחות. עוד ' + (it.sent === 2 ? 'אחת' : 'שתיים') + ' (גם בכרטיסיות) והיא נכנסת למילים שאתה יודע</p>' : '';
        fb = '<div class="ss-fb ' + (ok ? 'ok' : 'no') + '"><p class="ss-fb-t">' + (ok ? 'נכון!' : 'לא בדיוק. המילה תחזור עוד מעט.') + '</p>' + wn +
          '<p class="ss-word-line"><b dir="ltr">' + esc(word.word) + '</b> = ' + esc(word.translation) + '</p>' +
          '<p class="ss-ex" dir="ltr" lang="en">' + esc(word.exampleSentence) + '</p>' +
          (word.synonyms.length ? '<p class="muted small">קרובות במשמעות: <bdi dir="ltr">' + esc(word.synonyms.join(', ')) + '</bdi></p>' : '') +
          '<button class="button primary" type="button" data-action="ss-word-next">המשך ←</button></div>';
      }
      return head + '<div class="ss-count"><span>' + (it.isNew ? 'מילה חדשה' : 'חזרה') + '</span><span><bdi dir="ltr">' + doneN + ' / ' + w.total + '</bdi></span></div>' +
        '<div class="ss-bar"><span style="width:' + Math.round(doneN / Math.max(1, w.total) * 100) + '%"></span></div>' +
        '<div class="ss-card"><p class="ss-prompt">' + esc(q.prompt) + '</p><ol class="ss-opts">' + opts + '</ol>' + fb + '</div>';
    }

    if (t.kind === 'practice' || t.kind === 'review' || t.kind === 'fix') {
      var have = sessionProgress(t);
      if (have >= t.n && !(session.q && session.q.key === t.key && session.q.checked)) return finished(t.n + ' שאלות נפתרו היום בתחום הזה.');
      var s = sessionQuestion(t);
      if (!s) { sessionMarkDone(t.key); return finished('אין כרגע שאלות זמינות בתחום הזה.'); }
      var qq = s.q;
      var opts2 = qq.options.map(function (o, k) {
        var cls = !s.checked ? (s.picked === k ? ' is-picked' : '') : k === qq.answer ? ' is-correct' : k === s.picked ? ' is-wrong' : ' is-dim';
        return '<li><button class="ss-opt' + cls + '" type="button" dir="' + optDir(o) + '" data-ss-opt="' + k + '"' + (s.checked ? ' disabled' : '') + '><span class="ss-letter">' + (k + 1) + '</span><span dir="auto">' + esc(o) + '</span></button></li>';
      }).join('');
      var fb2 = s.checked ? answerFeedback(qq, s.picked === qq.answer, s.picked, learnedNote(s.learned) + (s.picked !== qq.answer ? '<p class="afb-next">🔁 נחזור לזה בעוד כמה שאלות, בשאלה אחרת.</p>' : '') +
        (s.level === 'up' ? '<p class="level-change up">▲ עלית לרמה ' + targetDifficulty(qq.skill) + ' ב' + esc(skillLabel(qq.skill)) + '.</p>' : s.level === 'down' ? '<p class="level-change down">▼ הרמה ירדה ל־' + targetDifficulty(qq.skill) + ', כדי לחזק את הבסיס.</p>' : '') +
        '<button class="button primary" type="button" data-action="ss-q-next">' + (have >= t.n ? 'סיום השלב ←' : 'לשאלה הבאה ←') + '</button>') : '';
      return head + (s.followUp ? '<p class="ss-review">🔁 חוזרת מטעות קודמת' + (s.followUp.term && s.checked ? ': <bdi dir="ltr">' + esc(s.followUp.term) + '</bdi>' : '') + ', הפעם בשאלה אחרת.</p>' : '') + (s.review ? '<p class="ss-review">' + (s.repeat ? 'כבר פתרת את כל השאלות בסוג הזה, אז זו חזרה על השאלה שפתרת הכי מזמן.' : '↺ חזרה על שאלה שטעית בה. הפעם נסה לזהות את המלכודת.') + '</p>' : '') +
        '<div class="ss-count"><span>' + esc(skillLabel(qq.skill)) + ' · רמה ' + qq.difficulty + '</span><span><bdi dir="ltr">' + Math.min(have + (s.checked ? 0 : 1), t.n) + ' / ' + t.n + '</bdi></span></div>' +
        '<div class="ss-bar"><span style="width:' + Math.round(have / t.n * 100) + '%"></span></div>' +
        '<div class="ss-card">' + (qq.passage ? '<details class="ss-passage"' + (s.checked ? '' : ' open') + '><summary>הקטע</summary><p class="english-text" dir="ltr" lang="en">' + esc(qq.passage) + '</p></details>' : '') +
        promptMarkup(qq) + '<ol class="ss-opts">' + opts2 + '</ol>' +
        (s.checked ? fb2 : '<button class="button primary ss-check" type="button" data-action="ss-check"' + (s.picked === null ? ' disabled' : '') + '>בדיקה</button>') + '</div>';
    }

    if (t.kind === 'lesson') {
      var L = lessonById(t.lesson);
      if (!L) return finished();
      return head + '<article class="lesson ss-lesson">' + L.sections.map(function (sec, i) { return lessonSectionMarkup(sec, L, i); }).join('') + '</article>' +
        '<button class="button primary" type="button" data-action="ss-lesson-done" data-lesson="' + esc(L.id) + '">סיימתי את השיעור ←</button>';
    }
    if (t.kind === 'section' || t.kind === 'sim') {
      return head + '<div class="ss-card ss-timed"><p>' + (t.kind === 'sim' ? 'סימולציה מלאה: 6 פרקים אדפטיביים ועוד 2 ניסיוניים, כל אחד עם הזמן שלו. כדאי לפנות שעה רצופה.' : 'פרק אחד עם שעון, בלי הסברים באמצע. התשובות וההסברים מגיעים בסוף.') + '</p>' +
        '<button class="button primary" type="button" data-action="' + (t.kind === 'sim' ? 'plan-sim' : 'plan-section') + '"' + (t.section ? ' data-section="' + esc(t.section) + '"' : '') + '>להתחיל עכשיו</button>' +
        '<p class="muted small">בסיום תחזור לכאן אוטומטית מהמסך של התוצאות.</p></div>';
    }
    if (t.kind === 'writing') {
      var wc = writingWordCount(state.writingDraft || '');
      return head + '<div class="ss-card"><p class="english-text writing-topic" dir="ltr">' + esc(writingTopic()) + '</p>' +
        '<textarea id="writing-draft" class="write-box" dir="ltr" placeholder="Write 90–120 words in English…">' + esc(state.writingDraft || '') + '</textarea>' +
        '<div class="practice-tools"><span id="writing-count" class="pill">' + wc + ' מילים</span><button class="button primary" type="button" data-action="ss-manual" data-key="' + esc(t.key) + '">סיימתי לכתוב</button></div>' +
        '<p class="muted small">תבנית: משפט עמדה, שתי סיבות עם דוגמה, משפט סיכום. בדיקה מבנית מלאה בלשונית התרגול.</p></div>';
    }
    if (t.kind === 'retest') {
      return head + '<div class="ss-card"><p>אותו מבנה כמו המבדק הראשון, עם שאלות אחרות. התוצאה מעדכנת את הרמות ואת הימים הבאים בתוכנית.</p><button class="button primary" type="button" data-action="retake-placement">למבדק</button></div>';
    }
    return finished();
  }

  function renderSession() {
    var td = sessionToday();
    if (!td) { currentView = 'plan'; return renderPlan(); }
    var today = todayKey();
    if (!session || session.date !== today) session = {date:today, idx:-1, stats:{answered:0, correct:0}, qSeen:{}, words:null, q:null};
    var tasks = td.tasks, states = tasks.map(function (t) { return !!planTaskDone(t, today); });
    if (session.idx < 0 || session.idx >= tasks.length) { session.idx = states.indexOf(false); }
    var doneN = states.filter(Boolean).length;
    var head = '<div class="ss-top"><button class="ss-back" type="button" data-view="plan" aria-label="חזרה לתוכנית">→ לתוכנית</button>' +
      '<div><p class="eyebrow">' + esc(PLAN_PHASES[td.phase].name) + ' · עוד ' + planDiff(today, state.plan.examDate) + ' ימים לבחינה</p><h2>השיעור של היום</h2></div></div>' +
      '<ol class="ss-steps">' + tasks.map(function (t, i) {
        return '<li><button type="button" data-action="ss-step" data-i="' + i + '" class="' + (states[i] ? 'done' : '') + (i === session.idx ? ' on' : '') + '"><span>' + (states[i] ? '✓' : i + 1) + '</span>' + esc(planTaskText(t)[0]) + '</button></li>';
      }).join('') + '</ol><div class="ss-bar ss-total"><span style="width:' + Math.round(doneN / tasks.length * 100) + '%"></span></div>';
    var body;
    if (session.idx === -1) {
      var acc = session.stats.answered ? Math.round(session.stats.correct / session.stats.answered * 100) : null;
      var tomorrow = planDiff(today, state.plan.examDate) > 1 ? planTasks(planDiff(state.plan.startDate, today) + 1, planShape()) : null;
      body = '<section class="panel ss-finish"><b class="ss-medal">✓</b><h3>סיימת את השיעור של היום</h3>' +
        '<p>' + (session.stats.answered ? session.stats.answered + ' תשובות בשיעור' + (acc !== null ? ', ' + acc + '% נכונות' : '') + '. ' : '') + (streakCount() === 1 ? 'יום ראשון ברצף.' : streakCount() + ' ימים ברצף.') + '</p>' +
        (tomorrow ? '<p class="muted">מחר: ' + esc(tomorrow.tasks.map(function (t) { return planTaskText(t)[0]; }).join(' · ')) + '</p>' : '') +
        '<div class="ss-finish-actions"><button class="button secondary" type="button" data-view="plan">לתוכנית</button><button class="button secondary" type="button" data-view="dashboard">לסקירה</button></div></section>';
    } else {
      var cur = tasks[session.idx];
      var running = (session.words && session.words.key === cur.key && session.words.queue.length) || (session.q && session.q.key === cur.key && session.q.checked);
      body = '<section class="panel ss-body">' + sessionStepBody(cur, states[session.idx] && !running) + '</section>';
    }
    var flash = session.flash ? '<p class="ss-flash" role="status">✓ ' + esc(session.flash) + (session.idx === -1 ? '' : ' · ממשיכים לשלב הבא') + '</p>' : '';
    session.flash = '';
    root.innerHTML = head + flash + body;
    centerInStrip(root.querySelector('.ss-steps'), root.querySelector('.ss-steps button.on'));
  }

  // Sideways-scrolling strips (tabs, lesson steps) keep the current item in view on narrow screens.
  function centerInStrip(strip, item) {
    if (!strip || !item || strip.scrollWidth <= strip.clientWidth) return;
    var stripBox = strip.getBoundingClientRect(), itemBox = item.getBoundingClientRect();
    strip.scrollLeft += (itemBox.left + itemBox.width / 2) - (stripBox.left + stripBox.width / 2);
  }

  function sessionNext() {
    var td = sessionToday();
    if (!td) return renderPlan();
    var today = todayKey();
    var order = td.tasks.map(function (t, i) { return i; });
    var after = order.slice(session.idx + 1).concat(order.slice(0, session.idx + 1));
    var nxt = after.filter(function (i) { return i !== session.idx && !planTaskDone(td.tasks[i], today); })[0];
    session.idx = nxt === undefined ? -1 : nxt;
    session.q = null;
    if (currentView !== 'session') renderView('session'); else renderSession();
    root.scrollIntoView({block:'start'});
  }

  // The daily lesson runs as one flow: when a step ends, go straight to the next one with a short note.
  function sessionAdvance(message) {
    session.flash = message;
    sessionNext();
  }

  // One-line summary for the dashboard.
  function planTodaySummary() {
    var p = state.plan;
    if (!p.examDate) return '<article class="panel wide sp-dash"><h3>תוכנית עד יום הבחינה</h3><p>קבעו את תאריך הבחינה, ותקבלו משימות לכל יום לפי הרמה שלך.</p><button class="button primary" type="button" data-view="plan">לבניית התוכנית</button></article>';
    var today = todayKey(), left = planDiff(today, p.examDate);
    if (left < 0) return '';
    if (left === 0) return '<article class="panel wide sp-dash"><h3>היום הבחינה. בהצלחה!</h3></article>';
    if (!p.startDate || p.startDate > today) return '';
    var sh = planShape(), td = planTasks(planDiff(p.startDate, today), sh);
    var doneN = td.tasks.filter(function (t) { return planTaskDone(t, today); }).length;
    return '<article class="panel wide sp-dash"><h3>היום בתוכנית · עוד ' + left + ' ימים לבחינה</h3><p>' + esc(td.tasks.map(function (t) { return planTaskText(t)[0]; }).join(' · ')) + '</p>' +
      '<p class="muted small">' + doneN + ' מתוך ' + td.tasks.length + ' בוצעו · ' + td.minutes + ' דקות</p><button class="button primary" type="button" data-view="session">' + (doneN ? 'להמשיך את השיעור של היום ←' : 'להתחיל את השיעור של היום ←') + '</button> <button class="button secondary" type="button" data-view="plan">לתוכנית</button></article>';
  }

  function renderReading() {
    var titles = Object.assign({p1:'Urban trees',p2:'Restoring wetlands',p3:'Historical sources',p4:'Sleep and routine',p5:'A community garden',p6:'A library of tools',p7:'Learning with recordings'},content.passageTitles || {});
    var passages = Object.keys(content.passages).map(function (id) {
      return '<details><summary dir="ltr">' + esc(titles[id] || id) + '</summary>' +
        '<p class="question-passage" lang="en">' + esc(content.passages[id]) + '</p>' +
        '<button class="button secondary" type="button" data-action="practice-reading" data-passage="' + esc(id) + '">לשאלות על הקטע</button></details>';
    }).join('');
    root.innerHTML = '<div class="view-title"><div><h2>טקסטים באנגלית</h2><p>קטעי קריאה מקוריים לתרגול, עם שאלות והסברים. בחרו קטע כדי לקרוא ולתרגל.</p></div></div>' +
      '<section class="reading-passages" aria-label="קטעי קריאה באנגלית">' + passages + '</section>';
  }

  function lessonById(id) {
    return courseLessons.concat(dailyLessons()).filter(function (lesson) { return lesson.id === id; })[0] || null;
  }

  function courseProgress() {
    var done = courseLessons.filter(function (lesson) { return !!state.course.completed[lesson.id]; }).length;
    return {done:done,total:courseLessons.length,next:courseLessons.filter(function (lesson) { return !state.course.completed[lesson.id]; })[0] || null};
  }

  function lessonSectionMarkup(section, lesson, index) {
    if (section.t === 'h') return '<h3>' + richText(section.text) + '</h3>';
    if (section.t === 'p') return '<p>' + richText(section.text) + '</p>';
    if (section.t === 'tip' || section.t === 'warn' || section.t === 'note') {
      var label = {tip:'טיפ',warn:'חשוב',note:'הערה'}[section.t];
      return '<div class="lesson-callout ' + section.t + '"><b>' + label + '</b><p>' + richText(section.text) + '</p></div>';
    }
    if (section.t === 'list') {
      var tag = section.ordered ? 'ol' : 'ul';
      return '<' + tag + ' class="lesson-list">' + section.items.map(function (item) { return '<li>' + richText(item) + '</li>'; }).join('') + '</' + tag + '>';
    }
    if (section.t === 'table') {
      var ltr = section.ltr || [];
      return '<div class="lesson-table-wrap"><table class="lesson-table">' + (section.caption ? '<caption>' + richText(section.caption) + '</caption>' : '') +
        '<thead><tr>' + section.head.map(function (cell) { return '<th scope="col">' + richText(cell) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        section.rows.map(function (row) {
          return '<tr>' + row.map(function (cell,col) { return '<td' + (ltr.indexOf(col) !== -1 ? ' dir="ltr" class="ltr-cell"' : '') + '>' + richText(cell) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (section.t === 'example') {
      return '<div class="lesson-example"><b>דוגמה פתורה</b><p class="question-passage">' + esc(section.en) + '</p><ol class="lesson-list">' +
        section.steps.map(function (step) { return '<li>' + richText(step) + '</li>'; }).join('') + '</ol></div>';
    }
    if (section.t === 'check') {
      var key = lesson.id + ':' + index;
      var chosen = state.course.checks[key];
      var answered = chosen !== undefined;
      var options = section.options.map(function (option,optionIndex) {
        var stateClass = answered ? (optionIndex === section.answer ? ' is-correct' : optionIndex === chosen ? ' is-wrong' : '') : '';
        return '<li><button class="option-button' + stateClass + '" type="button" data-course-check="' + esc(key) + '" data-option="' + optionIndex + '" aria-pressed="' + (chosen === optionIndex) + '"' + (answered ? ' disabled' : '') + '><span class="option-letter">' + (optionIndex + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
      }).join('');
      return '<div class="lesson-check" data-check-key="' + esc(key) + '"><b>בדיקה עצמית</b>' + (section.en ? '<p class="question-prompt english-text">' + esc(section.en) + '</p>' : '') +
        '<p>' + richText(section.q) + '</p><ol class="options">' + options + '</ol>' +
        (answered ? '<p class="feedback ' + (chosen === section.answer ? 'correct' : 'incorrect') + '">' + (chosen === section.answer ? 'נכון. ' : 'לא בדיוק. ') + richText(section.why) + '</p>' : '') + '</div>';
    }
    return '';
  }

  var courseQuery = '';
  var openModule = '';
  var COURSE_MODULES = [
    {id:'basics', title:'מבוא ואסטרטגיה', icon:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>', color:'teal', core:['exam','time','examday'], skills:['strategy']},
    {id:'sentence', title:'השלמת משפטים', icon:'<svg viewBox="0 0 24 24"><path d="M3 7h6M15 7h6M3 12h18M3 17h9"/><path d="M10.5 4.5h3M12 4.5v5"/></svg>', color:'violet', core:['sentence','connectors'], skills:['sentence'], types:['sentence']},
    {id:'restatement', title:'ניסוח מחדש', icon:'<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>', color:'teal', core:['restatement'], skills:['restatement'], types:['restatement']},
    {id:'reading', title:'הבנת הנקרא', icon:'<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>', color:'pink', core:['reading'], skills:['reading'], types:['reading']},
    {id:'vocab', title:'מילים וביטויים', icon:'<svg viewBox="0 0 24 24"><path d="M4 18 7.5 7 11 18M5.2 14.5h4.6M14 7v11h3.5a2.75 2.75 0 0 0 0-5.5H14M14 12.5h3a2.75 2.75 0 0 0 0-5.5h-3"/></svg>', color:'orange', core:['vocabulary','wordparts'], skills:['vocabulary','wordFormation'], types:['wordFormation']},
    {id:'grammar', title:'דקדוק', icon:'<svg viewBox="0 0 24 24"><path d="M3 18 7.5 6 12 18M4.7 14h5.6M15 12.5a3 3 0 1 1 0 4.5V10"/></svg>', color:'green', core:['grammar'], skills:['grammar'], types:['grammar']},
    {id:'pilot', title:'פרקים ניסיוניים: האזנה וכתיבה', icon:'<svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>', color:'blue', core:['experimental','writing'], skills:['listening','writing'], types:['listening']}
  ];

  function moduleLessons(m) {
    return m.core.map(lessonById).filter(Boolean).concat(dailyOrder().filter(function (l) { return m.skills.indexOf(l.skill) !== -1; }));
  }

  function renderCourse() {
    if (!courseLessons.length) {
      root.innerHTML = '<div class="empty-state">תוכן הקורס לא נטען. רעננו את העמוד.</div>';
      return;
    }
    var progress = courseProgress();
    var lesson = activeLessonId ? lessonById(activeLessonId) : null;
    if (!lesson) {
      activeLessonId = '';
      var all = courseLessons.concat(dailyOrder());
      var nextLesson = all.filter(function (l) { return !state.course.completed[l.id]; })[0];
      var query = (courseQuery || '').trim().toLowerCase();
      var lessonRow = function (l) {
        var done = !!state.course.completed[l.id];
        return '<li><button class="module-lesson' + (done ? ' done' : '') + '" type="button" data-action="open-lesson" data-lesson="' + esc(l.id) + '"><span class="ml-dot">' + (done ? '✓' : '') + '</span><span><b>' + esc(l.title) + '</b><small>' + esc(l.subtitle || '') + '</small></span><span class="tag">' + (l.minutes || 10) + ' דק׳</span></button></li>';
      };
      var body;
      if (query) {
        var found = all.filter(function (l) { return (l.title + ' ' + (l.subtitle || '')).toLowerCase().indexOf(query) !== -1; });
        body = '<section class="panel"><h3>' + found.length + ' שיעורים נמצאו</h3><ul class="module-lessons">' + found.map(lessonRow).join('') + '</ul></section>';
      } else {
        body = '<div class="module-grid">' + COURSE_MODULES.map(function (m, mi) {
          var items = moduleLessons(m), done = items.filter(function (l) { return state.course.completed[l.id]; }).length;
          var pct = items.length ? Math.round(done / items.length * 100) : 0;
          var qn = m.types ? content.questions.filter(function (q) { return m.types.indexOf(q.type) !== -1; }).length : 0;
          var R = 22, C = 2 * Math.PI * R;
          var ring = '<svg class="mod-ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="' + R + '" class="mr-bg"/>' + (pct ? '<circle cx="28" cy="28" r="' + R + '" class="mr-fg" stroke-dasharray="' + (C * pct / 100).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
          var complete = done === items.length && items.length;
          return '<details class="module-card' + (complete ? ' complete' : '') + '"' + (openModule === m.id ? ' open' : '') + ' data-module="' + m.id + '"><summary>' +
            '<span class="mod-head"><span class="hub-code" dir="ltr">MODULE ' + String(mi + 1).padStart(2, '0') + '</span><span class="hub-ico" aria-hidden="true">' + m.icon + '</span></span>' +
            '<span class="module-text"><b>' + esc(m.title) + '</b><small>' + items.length + ' שיעורים' + (qn ? ' · ' + qn.toLocaleString('he-IL') + ' שאלות' : '') + '</small></span>' +
            '<span class="mod-stat"><span class="mod-ring-wrap">' + ring + '<b>' + (complete ? '✓' : pct + '%') + '</b></span><small>' + done + '/' + items.length + '<br>הושלמו</small></span></summary>' +
            '<ul class="module-lessons">' + items.map(lessonRow).join('') + '</ul></details>';
        }).join('') + '</div>';
      }
      var links = (course.officialLinks || []).map(function (link) { return '<li><a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label) + '</a></li>'; }).join('');
      var savedCount = Object.keys(state.saved || {}).length;
      root.innerHTML = '<div class="view-title"><div><h2>כל <span class="hl">תכני הקורס</span></h2><p>' + all.length + ' שיעורים לפי פרקים: יסודות, שיטה לכל סוג שאלה, מילים, דקדוק ופרקים ניסיוניים, עם בדיקה עצמית ותרגול בכל שיעור.</p></div>' +
        (nextLesson ? '<button class="button primary" type="button" data-action="open-lesson" data-lesson="' + esc(nextLesson.id) + '">המשך ללמוד ←</button>' : '') + '</div>' +
        '<div class="course-search"><input id="course-search" type="search" placeholder="חיפוש בתכני הקורס" value="' + esc(courseQuery || '') + '" aria-label="חיפוש בתכני הקורס"></div>' +
        '<div class="course-tools"><button class="hub-chip" type="button" data-action="open-saved">★ השאלות ששמרתי · ' + savedCount + '</button><button class="hub-chip" type="button" data-view="mistakes">טעויות לתחקור</button></div>' +
        body + '<section class="panel"><h3>חומרים רשמיים של מאל״ו</h3><p>מאל״ו מספק שלוש בחינות התנסות בממשק האמיתי (בכרום, במסך Full HD) ומפתחות תשובות. מומלץ לעשות את שלושתן.</p><ul class="result-list">' + links + '</ul>' +
        '<p class="muted small">המידע עודכן ב־' + esc(formatDate(course.updated)) + '. מאל״ו עשוי לעדכן את מבנה הבחינה, אז לפני הבחינה בדקו באתר הרשמי.</p></section>';
      return;
    }
    var list = courseLessons.indexOf(lesson) !== -1 ? courseLessons : dailyOrder();
    var position = list.indexOf(lesson);
    var prev = list[position - 1];
    var next = list[position + 1];
    var done = !!state.course.completed[lesson.id];
    var sources = (lesson.sources || []).map(function (source) { return '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + '</a></li>'; }).join('');
    root.innerHTML = '<div class="view-title"><div><p class="eyebrow">' + (list === courseLessons ? 'שיעור ' : 'שיעור יומי ') + (position + 1) + ' מתוך ' + list.length + ' · ' + esc(lesson.group) + '</p><h2>' + esc(lesson.title) + '</h2><p>' + esc(lesson.subtitle) + ' · כ־' + lesson.minutes + ' דקות</p></div>' +
      '<button class="button secondary" type="button" data-action="course-home">לכל השיעורים</button></div>' +
      '<article class="panel lesson">' + lesson.sections.map(function (section,index) { return lessonSectionMarkup(section,lesson,index); }).join('') +
      (sources ? '<details class="lesson-sources"><summary>מקורות</summary><ul>' + sources + '</ul></details>' : '') + '</article>' +
      '<div class="lesson-actions">' +
      (lesson.drill ? '<button class="button primary" type="button" data-action="lesson-drill" data-lesson="' + esc(lesson.id) + '">' + esc(lesson.drill.label) + '</button>' : '') +
      '<button class="button ' + (done ? 'secondary' : 'primary') + '" type="button" data-action="complete-lesson" data-lesson="' + esc(lesson.id) + '">' + (done ? '✓ הושלם · ביטול סימון' : 'סימון השיעור כהושלם') + '</button>' +
      (prev ? '<button class="button secondary" type="button" data-action="open-lesson" data-lesson="' + esc(prev.id) + '">→ ' + esc(prev.title) + '</button>' : '') +
      (next ? '<button class="button secondary" type="button" data-action="open-lesson" data-lesson="' + esc(next.id) + '">' + esc(next.title) + ' ←</button>' : '') + '</div>';
  }

  function startLessonDrill(lesson) {
    if (!lesson || !lesson.drill) return;
    var drill = lesson.drill;
    if (drill.action === 'quick-section') {
      if (state.activeSimulation && !window.confirm('כבר יש סימולציה פעילה. להתחיל מקבץ חדש במקומה?')) return;
      renderView('simulation');
      return startSimulation('timed',drill.section,'');
    }
    if (drill.practiceType === 'writing') {
      renderView('practice');
      var panel = document.getElementById('writing-panel');
      if (panel) panel.scrollIntoView({block:'start'});
      var field = document.getElementById('writing-draft');
      if (field) field.focus();
      return;
    }
    if (drill.practiceType) {
      practiceType = drill.practiceType;
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      nextPracticeQuestion();
      return root.scrollIntoView({block:'start'});
    }
    if (drill.view) {
      renderView(drill.view);
      return root.scrollIntoView({block:'start'});
    }
  }

  // The three AMIRNET sections, each a tab that opens straight into its questions.
  var SECTION_NAMES = {sentence:'השלמת משפטים', reading:'הבנת הנקרא', restatement:'ניסוח מחדש'};
  var SECTION_INTRO = {
    sentence:'משפט עם מילה חסרה. מחפשים את הרמז במשפט ובוחרים את המילה שמשלימה אותו.',
    reading:'קטע ושאלות עליו, לפי סדר הקטע. קוראים את השאלה, חוזרים לפסקה ומחפשים ניסוח מקביל.',
    restatement:'בוחרים את המשפט ששומר בדיוק על המשמעות: מי, מה, מתי ובאיזו מידה.'
  };
  function sectionOf(view) { return /^sec-/.test(view || '') ? view.slice(4) : ''; }
  function renderSection(type) {
    practiceLevel = 0; practiceTimed = false; practiceFormat = ''; practiceMistakeType = ''; readingPassageId = '';
    if (practiceType !== type || !activePractice) {
      practiceType = type;
      activePractice = null;
      practiceSeen = {};
      return nextPracticeQuestion();
    }
    renderPractice();
  }
  function sectionHeader(type) {
    var m = metricsFor(type);
    return '<div class="sec-head"><div><h2>' + esc(SECTION_NAMES[type]) + '</h2><p>' + esc(SECTION_INTRO[type]) + '</p></div>' +
      '<div class="sec-stats"><span class="pill">רמה ' + targetDifficulty(type) + '/5</span>' + (m.answered ? '<span class="pill">' + percent(m.accuracy) + '% נכונות</span>' : '') + '</div></div>';
  }

  function renderView(view) {
    currentView = view;
    appScreen.classList.toggle('in-session', view === 'session');
    stopAudio();
    document.querySelectorAll('#learning-nav [data-view]').forEach(function (button) {
      button.setAttribute('aria-current',button.dataset.view === view ? 'page' : 'false');
    });
    // on phones the tabs are one sideways-scrolling strip: keep the current tab in view
    centerInStrip(document.getElementById('learning-nav'), document.querySelector('#learning-nav [aria-current="page"]'));
    if (simTimer && view !== 'simulation') {
      accumulateSimulationQuestionTime();
      clearInterval(simTimer);
      simTimer = null;
    }
    if (view === 'dashboard') renderDashboard();
    else if (view === 'course') renderCourse();
    else if (view === 'vocabulary') renderVocabulary();
    else if (view === 'reading') renderReading();
    else if (view === 'practice') renderPractice();
    else if (view === 'simulation') renderSimulation();
    else if (view === 'plan') renderPlan();
    else if (view === 'session') renderSession();
    else if (view === 'analytics') renderAnalytics();
    else if (view === 'mistakes') renderMistakes();
    else if (sectionOf(view)) renderSection(sectionOf(view));
  }

  function openDashboard() {
    landingScreen.hidden = true;
    landingDetails.hidden = true;
    gate.hidden = true;
    testScreen.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = false;
    renderView('dashboard');
    appScreen.scrollIntoView({block:'start'});
  }

  function showEnglishLanding() {
    if (simTimer) {
      accumulateSimulationQuestionTime();
      clearInterval(simTimer);
      simTimer = null;
    }
    if (!state.placement || state.placementSession) return showGate();
    landingScreen.hidden = false;
    landingDetails.hidden = false;
    gate.hidden = true;
    testScreen.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    landingEnter.textContent = 'לסביבת הלמידה ←';
    landingScreen.scrollIntoView({block:'start'});
  }

  function requirePlacement() {
    if (state.placement && !state.placementSession) return true;
    showGate();
    document.getElementById('placement-required').hidden = false;
    gate.scrollIntoView({block:'start'});
    return false;
  }

  function beginVocabularyQuiz() {
    var picker = document.getElementById('vocab-mode');
    if (picker) vocabMode = picker.value;
    practiceType = 'vocabulary';
    readingPassageId = '';
    activePractice = null;
    practiceSeen = {};
    renderView('practice');
    nextPracticeQuestion();
  }

  function handleAction(action, target) {
    if (action === 'st-open') {
      var stBox = target.closest('.afb');
      stBox.querySelectorAll('.st-g').forEach(function (el) { el.hidden = true; });
      stBox.querySelector('.st-box').hidden = false;
      target.hidden = true;
      var firstIn = stBox.querySelector('.st-row input');
      return firstIn && firstIn.focus();
    }
    if (action === 'st-pref') {
      state.selfTranslate = !state.selfTranslate;
      saveState();
      target.setAttribute('aria-pressed', String(state.selfTranslate));
      target.textContent = (state.selfTranslate ? '✓ ' : '') + 'תמיד לתרגם בעצמי לפני חשיפת התשובות';
      return;
    }
    if (action === 'st-check') {
      var stRoot = target.closest('.afb'), allOk = true;
      stRoot.querySelectorAll('.st-row').forEach(function (row) {
        var res = row.querySelector('.st-res'), typedIn = row.querySelector('input').value;
        if (selfTranslateMatches(typedIn, row.dataset.ok.split('|'))) { row.classList.remove('wrong'); row.classList.add('right'); res.textContent = '✓ נכון'; }
        else { allOk = false; row.classList.remove('right'); row.classList.add('wrong'); res.textContent = '✗ התרגום: ' + row.dataset.gloss; }
      });
      return showNotice(allOk ? '✓ תרגמת נכון את כל המילים.' : 'התרגום של המילים שטעית בהן מופיע לידן.');
    }
    if (action === 'show-english-landing') {
      return showEnglishLanding();
    }
    if (action === 'enter-learning') {
      if (state.placementSession) {
        renderPlacement();
        return testScreen.scrollIntoView({block:'start'});
      }
      if (state.placement) return openDashboard();
      return startPlacement();
    }
    if (action === 'quick-section') {
      if (!requirePlacement()) return;
      if (state.activeSimulation && !window.confirm('כבר יש סימולציה פעילה. להתחיל מקבץ חדש במקומה?')) return;
      openDashboard();
      renderView('simulation');
      return startSimulation('untimed',target.dataset.section,'');
    }
    if (action === 'open-vocabulary') {
      if (!requirePlacement()) return;
      openDashboard();
      return renderView('vocabulary');
    }
    if (action === 'open-reading') {
      if (!requirePlacement()) return;
      openDashboard();
      return renderView('reading');
    }
    if (action === 'practice-reading') {
      if (!Object.prototype.hasOwnProperty.call(content.passages,target.dataset.passage)) return;
      readingPassageId = target.dataset.passage;
      practiceType = 'reading';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      return nextPracticeQuestion();
    }
    if (action === 'pl-start') return plBegin(target.dataset.mode);
    if (action === 'pl-go') return plGo(Number(target.dataset.q));
    if (action === 'pl-prev') return plGo(state.placementSession.q - 1);
    if (action === 'pl-next') return plGo(state.placementSession.q + 1);
    if (action === 'pl-end') return plEndSection(false);
    if (action === 'pl-flag') {
      var fs = state.placementSession, fid = fs.sections[fs.sec].ids[fs.q];
      if (fs.flags[fid]) delete fs.flags[fid]; else fs.flags[fid] = true;
      saveState();
      return renderPlacement();
    }
    if (action === 'resume-placement') {
      renderPlacement();
      return testScreen.scrollIntoView({block:'start'});
    }
    if (action === 'open-dashboard') return openDashboard();
    if (action === 'start-recommended-practice') {
      activePractice = null;
      return renderView('sec-' + weakSection());
    }
    if (action === 'retake-placement') {
      state.placementSession = null;
      startPlacement();
      return;
    }
    if (action === 'ss-next') return sessionNext();
    if (action === 'ss-resume') {
      var resumeDay = sessionToday(), resumeTask = resumeDay && session && resumeDay.tasks[session.idx];
      return resumeTask && planTaskDone(resumeTask, todayKey()) ? sessionAdvance(resumeTask.kind === 'sim' ? 'הסימולציה הושלמה' : 'הפרק עם השעון הושלם') : sessionNext();
    }
    if (action === 'ss-step') { session.idx = Number(target.dataset.i); session.q = null; renderSession(); return root.scrollIntoView({block:'start'}); }
    if (action === 'ss-word-next') { sessionWordNext(); return; }
    if (action === 'ss-check') return sessionCheck();
    if (action === 'ss-q-next') {
      var stepTask = sessionToday() && sessionToday().tasks[session.idx];
      session.q = null;
      if (stepTask && (stepTask.kind === 'practice' || stepTask.kind === 'review' || stepTask.kind === 'fix') && sessionProgress(stepTask) >= stepTask.n) return sessionAdvance(stepTask.kind === 'fix' ? stepTask.n + ' שאלות מהטעויות תוקנו' : stepTask.n + ' שאלות ב' + (stepTask.kind === 'review' ? 'חזרה' : skillLabel(stepTask.skill)) + ' הושלמו');
      renderSession();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'ss-manual') { sessionMarkDone(target.dataset.key); touchActivity(); return sessionAdvance('מטלת הכתיבה הושלמה'); }
    if (action === 'ss-lesson-done') {
      var finishedLesson = lessonById(target.dataset.lesson);
      // Daily lessons can come back in a long plan; finishing again stamps today so the repeat day counts.
      if (!state.course.completed[target.dataset.lesson] || (finishedLesson && dailyLessons().indexOf(finishedLesson) !== -1)) state.course.completed[target.dataset.lesson] = Date.now();
      touchActivity();
      saveState();
      return sessionAdvance('השיעור הושלם' + (finishedLesson ? ': ' + finishedLesson.title : ''));
    }
    if (action === 'plan-minutes') {
      state.plan.minutes = Number(target.dataset.m) || 45;
      saveState();
      return renderPlan();
    }
    if (action === 'plan-save' || action === 'exam-set') {
      var examEl = document.getElementById(action === 'exam-set' ? 'home-exam' : 'plan-exam');
      var exam = examEl.value;
      if (!exam || planDiff(todayKey(), exam) < 1) {
        examEl.focus();
        return showNotice('בחרו תאריך בחינה עתידי.');
      }
      var minEl = document.getElementById('plan-minutes');
      applyExamDate(exam, minEl ? Number(minEl.value) || 45 : state.plan.minutes || 45);
      planEditing = false;
      saveState();
      showNotice('✓ התוכנית נבנתה מחדש: ' + planDiff(todayKey(), exam) + ' ימים לבחינה, והעומס היומי עודכן.');
      return action === 'exam-set' ? renderView(currentView) : renderPlan();
    }
    if (action === 'plan-edit') { planEditing = true; renderPlan(); return root.scrollIntoView({block:'start'}); }
    if (action === 'plan-cancel') { planEditing = false; return renderPlan(); }
    if (action === 'plan-practice') {
      practiceType = target.dataset.skill;
      if (practiceType === 'vocabulary') vocabMode = 'mixed';
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      nextPracticeQuestion();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'plan-section' || action === 'plan-sim') {
      if (state.activeSimulation && !window.confirm('כבר יש סימולציה פעילה. להתחיל חדשה במקומה?')) return;
      var nextFixed = action === 'plan-sim' ? nextFixedSim() : null;
      if (nextFixed) return startFixedSimulation(nextFixed.id, 'timed');
      renderView('simulation');
      startSimulation('timed', action === 'plan-sim' ? 8 : target.dataset.section, '');
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'plan-writing') {
      renderView('practice');
      var wp = document.getElementById('writing-panel');
      if (wp) wp.scrollIntoView({block:'start'});
      return;
    }
    if (action === 'vocab-more') {
      vocabFilters.shown = (vocabFilters.shown || 60) + 60;
      var y = window.scrollY;
      renderVocabulary();
      return window.scrollTo(0, y);
    }
    if (action === 'reveal-card') {
      cardRevealed = true;
      return renderVocabulary();
    }
    if (action === 'next-card') {
      var passed = cardQueue[cardIndex];
      if (passed) cardSkip = cardSkip.filter(function (id) { return id !== passed; }).concat([passed]);
      cardIndex = 0;
      cardRevealed = false;
      cardTick();
      return renderVocabulary();
    }
    if (action === 'card-know') {
      var kid = target.dataset.word, kw = wordById(kid), kp = getWordProgress(kid);
      var nowKnown = rateWord(kid, kp.status === 'new' || !kp.status ? 'easy' : 'known');
      cardSkip = cardSkip.filter(function (id) { return id !== kid; }).concat([kid]);
      cardAgain = cardAgain.filter(function (x) { return x.id !== kid; });
      cardIndex = 0; cardRevealed = false;
      cardTick();
      var ks = (state.wordProgress[kid] || {}).sent || 0;
      if (kw) showNotice((nowKnown ? '✓ נוספה למילים שאתה יודע: ' : '✓ ') + kw.word + ' – ' + plGloss(kw) + (nowKnown || ks >= 3 ? '' : ' · ' + ks + ' מתוך 3'));
      return renderVocabulary();
    }
    if (action === 'card-peek') {
      cardRevealed = 'peek';
      var peekCard = target.closest('[data-word-card]');
      if (peekCard) forcedCardId = peekCard.dataset.wordCard;
      return renderVocabulary();
    }
    if (action === 'card-dunno') {
      var did = target.dataset.word, peeked = cardRevealed === 'peek';
      rateWord(did, 'difficult');
      // the more misses, the sooner it returns in this round (after 4 cards, then 3, then 2)
      var wait = Math.max(2, 5 - (getWordProgress(did).wrong || 1));
      cardAgain = cardAgain.filter(function (x) { return x.id !== did; }).concat([{id:did, wait:wait}]);
      if (peeked) {
        // already saw the meaning: straight on to the next word
        cardSkip = cardSkip.filter(function (id) { return id !== did; }).concat([did]);
        cardIndex = 0; cardRevealed = false;
        cardTick();
        return renderVocabulary();
      }
      forcedCardId = did;
      cardRevealed = 'dunno';
      return renderVocabulary();
    }
    if (action === 'focus-word') {
      forcedCardId = target.dataset.word;
      cardRevealed = false;
      return renderVocabulary();
    }
    if (action === 'rate-word') {
      rateWord(target.dataset.word,target.dataset.rating);
      forcedCardId = target.dataset.word;
      cardRevealed = true;
      return renderVocabulary();
    }
    if (action === 'dictionary-reveal') {
      dictionaryRevealed = true;
      renderDictionaryCard();
      return document.querySelector('#wiktionary-card [data-action="dictionary-rate"]').focus();
    }
    if (action === 'dictionary-rate') {
      var entry = wiktionaryEntries[dictionaryIndex];
      if (!entry) return;
      rateWord('wiktionary:' + entry.term,target.dataset.rating);
      dictionaryRevealed = true;
      renderDictionaryCard();
      return document.querySelector('#wiktionary-card [data-action="dictionary-rate"][data-rating="' + target.dataset.rating + '"]').focus();
    }
    if (action === 'dictionary-select' || action === 'dictionary-previous' || action === 'dictionary-next' || action === 'dictionary-due') {
      var index = action === 'dictionary-select' ? Number(target.dataset.dictionaryIndex) :
        action === 'dictionary-due' ? wiktionaryEntries.findIndex(function (item) {
          var saved = state.wordProgress['wiktionary:' + item.term];
          return saved && saved.dueAt && saved.dueAt <= Date.now() && saved.status !== 'mastered';
        }) : dictionaryIndex + (action === 'dictionary-next' ? 1 : -1);
      if (!Number.isInteger(index) || index < 0 || index >= wiktionaryEntries.length) return;
      dictionaryIndex = index;
      dictionaryRevealed = false;
      state.dictionaryCardTerm = wiktionaryEntries[index].term;
      saveState();
      renderDictionaryCard();
      var focusTarget = document.querySelector('#wiktionary-card [data-action="' + action + '"]:not(:disabled)');
      if (focusTarget) focusTarget.focus();
      else document.querySelector('#wiktionary-card .dictionary-card').focus();
      return;
    }
    if (action === 'favorite-word') {
      toggleFavorite(target.dataset.word);
      forcedCardId = target.dataset.word;   // stay on the same card
      return renderVocabulary();
    }
    if (action === 'speak-word') {
      var word = wordById(target.dataset.word);
      if (!word) return;
      if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        return showNotice('הדפדפן הזה אינו תומך בהקראת מילים. אפשר להיעזר בהגיית IPA המופיעה בכרטיסייה.');
      }
      var utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
      return;
    }
    if (action === 'vocab-tab') { vocabTab = target.dataset.tab === 'book' ? 'book' : 'cards'; return renderVocabulary(); }
    if (action === 'book-letter') { book.letter = target.dataset.letter || ''; book.page = 0; return renderBook(); }
    if (action === 'book-page') {
      book.page = Math.max(0, book.page + Number(target.dataset.dir || 0));
      renderBook();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'dict-rate') {
      rateWord(target.dataset.word, target.dataset.rating);
      var row = target.closest('.book-row'), y = row ? row.getBoundingClientRect().top : 0;
      renderBook();
      var again = document.querySelector('.book-row [data-word="' + target.dataset.word + '"]');
      if (again) window.scrollBy(0, again.closest('.book-row').getBoundingClientRect().top - y);
      return;
    }
    if (action === 'book-export') return exportBook();
    if (action === 'start-vocab-quiz') return beginVocabularyQuiz();
    if (action === 'hub-type') { practiceCfg.type = target.dataset.type; return renderPractice(); }
    if (action === 'hub-mode') { practiceCfg.mode = target.dataset.value; return renderPractice(); }
    if (action === 'hub-level') { practiceCfg.level = Number(target.dataset.value) || 0; return renderPractice(); }
    if (action === 'hub-reveal') { practiceCfg.reveal = target.dataset.value; return renderPractice(); }
    if (action === 'hub-back') {
      activePractice = null;
      stopAudio();
      renderView('practice');
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'hub-reset') {
      var rt = practiceTypeById(target.dataset.type);
      if (!window.confirm('לאפס את ההיסטוריה של ' + rt.he + '? כל השאלות מהסוג הזה יחזרו להיות "חדשות" ויוסרו מרשימת התחקור. הסטטיסטיקה הכללית נשמרת.')) return;
      state.practiceReset = state.practiceReset || {};
      state.practiceReset[rt.id] = Date.now();
      saveState();
      return renderPractice();
    }
    if (action === 'hub-quick') {
      practiceType = target.dataset.kind === 'challenge' ? 'challenge' : 'mixed';
      practiceLevel = 0; practiceFormat = ''; practiceTimed = false; practiceMistakeType = '';
      readingPassageId = ''; activePractice = null; practiceSeen = {};
      nextPracticeQuestion();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'hub-start') {
      var ht = practiceTypeById(practiceCfg.type);
      if (ht.writing) {
        var wpanel = document.getElementById('writing-panel');
        if (wpanel) wpanel.scrollIntoView({block:'start'});
        var wfield = document.getElementById('writing-draft');
        if (wfield) wfield.focus();
        return;
      }
      practiceLevel = practiceCfg.mode === 'new' ? practiceCfg.level : 0;
      practiceTimed = practiceCfg.timed;
      practiceFormat = ht.format || '';
      practiceMistakeType = practiceCfg.mode === 'mistakes' ? ht.id : '';
      practiceType = practiceCfg.mode === 'mistakes' ? 'mistakes' : ht.ptype;
      readingPassageId = ''; activePractice = null; practiceSeen = {};
      if (practiceCfg.reveal === 'end') return startPracticeSet(ht);
      nextPracticeQuestion();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'save-question') {
      state.saved = state.saved || {};
      if (state.saved[target.dataset.qid]) delete state.saved[target.dataset.qid];
      else state.saved[target.dataset.qid] = Date.now();
      saveState();
      target.setAttribute('aria-pressed', String(!!state.saved[target.dataset.qid]));
      target.textContent = state.saved[target.dataset.qid] ? '★ שמורה' : '☆ שמירה';
      return;
    }
    if (action === 'open-saved') { mistakeFilter = 'saved'; return renderView('mistakes'); }
    if (action === 'export-progress') {
      var blob = new Blob([JSON.stringify(state)], {type:'application/json'});
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'amirnet-progress-' + todayKey() + '.json';
      document.body.appendChild(link);
      link.click();
      setTimeout(function () { URL.revokeObjectURL(link.href); link.remove(); }, 0);
      return;
    }
    if (action === 'import-progress') {
      var picker = document.getElementById('import-file');
      if (picker) picker.click();
      return;
    }
    if (action === 'practice-hint') {
      if (!activePractice || activePractice.answered || activePractice.hinted || !activePractice.question.options) return;
      var hq = activePractice.question;
      var wrongIdx = shuffle(hq.options.map(function (o, i) { return i; }).filter(function (i) { return i !== hq.answer; })).slice(0, 2);
      activePractice.hinted = true;
      activePractice.out = wrongIdx;
      if (wrongIdx.indexOf(activePractice.selected) !== -1) activePractice.selected = null;
      return renderPractice();
    }
    if (action === 'mistake-filter') { mistakeFilter = target.dataset.filter || 'all'; mistakeShown = 20; return renderMistakes(); }
    if (action === 'mistakes-more') { mistakeShown += 20; return renderMistakes(); }
    if (action === 'practice-mistakes') {
      practiceType = 'mistakes';
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      nextPracticeQuestion();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'retry-question') {
      var rq = questionById(target.dataset.qid);
      if (!rq) return;
      practiceType = rq.type === 'listening' ? 'listening' : 'mistakes';
      readingPassageId = '';
      practiceSeen = {};
      practiceSeen[rq.id] = true;
      activePractice = {question:rq, selected:null, answered:false, startedAt:Date.now(), review:true};
      renderView('practice');
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'review-hard-words') {
      vocabTab = 'book';
      book.status = 'hard';
      book.letter = '';
      book.page = 0;
      renderView('vocabulary');
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'sim-fullscreen') {
      var docEl = document.documentElement;
      if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen(); }
      else if (docEl.requestFullscreen) docEl.requestFullscreen().catch(function () {});
      return;
    }
    if (action === 'next-practice') return nextPracticeQuestion();
    if (action === 'submit-practice') return submitPractice();
    if (action === 'play-audio') {
      var audioQuestion = questionById(target.dataset.qid);
      if (audioQuestion) playQuestionAudio(audioQuestion);
      return;
    }
    if (action === 'stop-audio') return stopAudio();
    if (action === 'start-listening-practice') {
      practiceType = 'listening';
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      nextPracticeQuestion();
      var card = document.querySelector('.practice-question');
      if (card) card.scrollIntoView({block:'start'});
      return;
    }
    if (action === 'open-course') {
      if (!requirePlacement()) return;
      openDashboard();
      activeLessonId = target.dataset.lesson || '';
      return renderView('course');
    }
    if (action === 'open-lesson') {
      activeLessonId = target.dataset.lesson || '';
      renderCourse();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'course-home') {
      activeLessonId = '';
      renderCourse();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'complete-lesson') {
      var lessonId = target.dataset.lesson;
      state.course.completed[lessonId] = state.course.completed[lessonId] ? 0 : Date.now();
      if (!state.course.completed[lessonId]) delete state.course.completed[lessonId];
      touchActivity();
      saveState();
      return renderCourse();
    }
    if (action === 'lesson-drill') return startLessonDrill(lessonById(target.dataset.lesson));
    if (action === 'analyze-writing') return analyzeWriting();
    if (action === 'start-simulation') {
      var mode = document.getElementById('sim-mode').value;
      var kind = document.getElementById('sim-kind').value;
      var sections = kind === 'section' ? document.getElementById('sim-section-type').value : Number(document.getElementById('sim-sections').value);
      var experiment = document.getElementById('sim-experiment').value;
      return startSimulation(mode,sections,experiment);
    }
    if (action === 'advance-simulation') return advanceSimulation(false);
    if (action === 'start-fixed') {
      if (state.activeSimulation && !window.confirm('כבר יש סימולציה פעילה. להתחיל את זו במקומה?')) return;
      var fixedMode = document.getElementById('fixed-mode'), fixedParts = document.getElementById('fixed-parts');
      return startFixedSimulation(target.dataset.sim, fixedMode ? fixedMode.value : 'timed', !!(fixedParts && fixedParts.value === 'real'));
    }
    if (action === 'sim-next-question' || action === 'sim-previous-question') {
      var active = state.activeSimulation;
      var section = currentSimulationSection();
      if (!active || !section || !section.questionIds.length) return;
      accumulateSimulationQuestionTime();
      active.questionIndex += action === 'sim-next-question' ? 1 : -1;
      active.questionIndex = Math.max(0,Math.min(section.questionIds.length - 1,active.questionIndex));
      saveState();
      return renderSimulation();
    }
    if (action === 'sim-debrief') {
      simDebriefAt = target.dataset.at; simDebriefFilter = 'wrong';
      return renderSimDebrief();
    }
    if (action === 'sim-debrief-filter') {
      simDebriefFilter = target.dataset.filter === 'all' ? 'all' : 'wrong';
      return renderSimDebrief();
    }
    if (action === 'sim-debrief-back') {
      simDebriefAt = null;
      renderSimulation();
      return root.scrollIntoView({block:'start'});
    }
    if (action === 'sim-reset-run') {
      var one = simByAt(target.dataset.at);
      if (!one || !window.confirm('למחוק את התוצאה של ' + simRunName(one) + ' מ־' + formatDate(one.at) + '? הציון שלה יימחק מהרשימה ומהגרף. התשובות עצמן נשארות בסטטיסטיקה.')) return;
      deleteSimRuns([one]); simDebriefAt = null;
      showNotice('✓ התוצאה נמחקה.');
      return renderSimulation();
    }
    if (action === 'sim-reset-fixed') {
      var defR = fixedSimById(target.dataset.sim);
      var runsR = state.simulations.filter(function (r) { return r.fixedId === target.dataset.sim; });
      if (!defR || !runsR.length || !window.confirm('לאפס את סימולציה ' + defR.n + '? ' + (runsR.length > 1 ? 'כל ' + runsR.length + ' התוצאות שלה יימחקו' : 'התוצאה שלה תימחק') + ' והיא תחזור להיות "עוד לא בוצעה".')) return;
      deleteSimRuns(runsR);
      showNotice('✓ סימולציה ' + defR.n + ' אופסה.');
      return renderSimulation();
    }
    if (action === 'sim-reset-all') {
      if (!window.confirm('לאפס את כל הסימולציות? כל ' + state.simulations.length + ' התוצאות, הציונים והגרף יימחקו, והסימולציה הבאה תתחיל לפי מבדק הרמה. התשובות עצמן נשארות בסטטיסטיקה ובאוצר המילים.')) return;
      deleteSimRuns(state.simulations.slice());
      showNotice('✓ כל הסימולציות אופסו.');
      return renderSimulation();
    }
    if (action === 'quit-simulation') {
      if (window.confirm('לצאת מהסימולציה? התשובות בסימולציה הפעילה לא ייכללו בדוח.')) {
        if (simTimer) clearInterval(simTimer);
        simTimer = null;
        state.activeSimulation = null;
        saveState();
        return renderSimulation();
      }
      return;
    }
    if (action === 'new-simulation') {
      state.activeSimulation = null;
      return renderSimulation();
    }
  }

  document.getElementById('placement-start').addEventListener('click',startPlacement);
  (document.getElementById('retake-placement') || document.createElement('i')).addEventListener('click',function () {
    state.placementSession = null;
    startPlacement();
  });
  document.getElementById('learning-nav').addEventListener('click',function (event) {
    var button = event.target.closest('[data-view]');
    if (button) renderView(button.dataset.view);
  });
  // Word cards: drag right = know, left = don't know; a tap shows the translation.
  (function () {
    var drag = null;
    function cardButton(card, act) { return card.querySelector('[data-action="' + act + '"]'); }
    document.addEventListener('pointerdown', function (e) {
      var card = e.target.closest && e.target.closest('.flashcard.swipe');
      if (!card || e.button > 0 || e.target.closest('.fc-star, .fc-speak')) return;
      drag = {card:card, x:e.clientX, y:e.clientY, dx:0, id:e.pointerId, moved:false};
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(drag.dx) < 8) return;
      if (!drag.moved && Math.abs(dy) > Math.abs(drag.dx)) { drag = null; return; }   // a vertical scroll, not a swipe
      drag.moved = true;
      e.preventDefault();
      drag.card.classList.add('dragging');
      drag.card.style.transform = 'translateX(' + drag.dx + 'px) rotate(' + (drag.dx / 18) + 'deg)';
      drag.card.classList.toggle('to-know', drag.dx > 40);
      drag.card.classList.toggle('to-dunno', drag.dx < -40);
    }, {passive:false});
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null;
      if (!d.moved) return;
      d.card.classList.remove('dragging');
      d.card.dataset.swiped = '1';
      setTimeout(function () { delete d.card.dataset.swiped; }, 60);
      var limit = Math.min(110, d.card.offsetWidth * 0.28);
      if (Math.abs(d.dx) >= limit) {
        var btn = cardButton(d.card, d.dx > 0 ? 'card-know' : 'card-dunno');
        d.card.classList.add('flying');
        d.card.style.transform = 'translateX(' + (d.dx > 0 ? 1 : -1) * window.innerWidth + 'px) rotate(' + (d.dx > 0 ? 20 : -20) + 'deg)';
        setTimeout(function () { if (btn) btn.click(); }, 180);
      } else {
        d.card.style.transform = '';
        d.card.classList.remove('to-know', 'to-dunno');
      }
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', function () {
      if (!drag) return;
      drag.card.style.transform = '';
      drag.card.classList.remove('dragging', 'to-know', 'to-dunno');
      drag = null;
    });
    // a tap anywhere on the front of the card (not on a button) shows the translation
    document.addEventListener('click', function (e) {
      var card = e.target.closest && e.target.closest('.flashcard.swipe');
      if (!card || card.dataset.swiped || card.classList.contains('revealed') || e.target.closest('button')) return;
      var peek = cardButton(card, 'card-peek');
      if (peek) peek.click();
    });
    document.addEventListener('keydown', function (e) {
      var card = document.querySelector('.flashcard.swipe');
      if (!card || /^(input|textarea|select)$/i.test(e.target.tagName || '')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var b = cardButton(card, e.key === 'ArrowRight' ? 'card-know' : 'card-dunno');
        if (b) { e.preventDefault(); b.click(); }
      } else if (e.key === ' ' && !card.classList.contains('revealed')) {
        var pk = cardButton(card, 'card-peek');
        if (pk) { e.preventDefault(); pk.click(); }
      }
    });
  }());

  document.addEventListener('click',function (event) {
    var target = event.target.closest('button,[data-view]');
    if (!target) return;
    if (target.dataset.view && !target.closest('#learning-nav')) {
      renderView(target.dataset.view);
      return;
    }
    if (target.dataset.action) {
      handleAction(target.dataset.action,target);
      return;
    }
    if (target.hasAttribute('data-pl-answer') && state.placementSession && state.placementSession.phase === 'core') {
      var plSession = state.placementSession, plSec = plSession.sections[plSession.sec], plId = plSec.ids[plSession.q], plChoice = Number(target.dataset.plAnswer);
      if (plSession.answers[plId] === plChoice) delete plSession.answers[plId]; else plSession.answers[plId] = plChoice;  // a second tap clears the choice
      saveState();
      document.querySelectorAll('#placement-test [data-pl-answer]').forEach(function (button) { button.setAttribute('aria-pressed', String(plSession.answers[plId] === Number(button.dataset.plAnswer))); });
      var plDot = document.querySelector('#placement-test .pl-dot.on'); if (plDot) plDot.classList.toggle('done', plSession.answers.hasOwnProperty(plId));
      return;
    }
    if (target.hasAttribute('data-pl-vocab')) { plAnswerVocab(Number(target.dataset.plVocab)); return; }
    if (target.hasAttribute('data-practice-answer') && activePractice && !activePractice.answered) {
      activePractice.selected = Number(target.dataset.practiceAnswer);
      renderPractice();
      return;
    }
    if (target.hasAttribute('data-ss-word')) return sessionWordAnswer(Number(target.dataset.ssWord));
    if (target.hasAttribute('data-ss-opt') && session && session.q && !session.q.checked) {
      session.q.picked = Number(target.dataset.ssOpt);
      return renderSession();
    }
    if (target.hasAttribute('data-course-check')) {
      var checkKey = target.dataset.courseCheck;
      if (state.course.checks[checkKey] === undefined) {
        state.course.checks[checkKey] = Number(target.dataset.option);
        touchActivity();
        saveState();
        var holder = target.closest('.lesson-check');
        if (currentView === 'session') renderSession(); else renderCourse();
        var again = holder && document.querySelector('[data-check-key="' + checkKey + '"]');
        if (again) again.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if (target.hasAttribute('data-sim-answer')) {
      return saveSimAnswer(Number(target.dataset.simAnswer));
    }
    if (target.hasAttribute('data-sim-question')) {
      var active = state.activeSimulation;
      if (active) {
        active.questionIndex = Number(target.dataset.simQuestion);
        saveState();
        renderSimulation();
      }
    }
  });

  document.addEventListener('input',function (event) {
    var field = event.target;
    if (field.id === 'writing-draft') {
      state.writingDraft = field.value;
      var counter = document.getElementById('writing-count');
      if (counter) counter.textContent = writingWordCount(field.value) + ' מילים';
      saveState();
      return;
    }
    if (field.id === 'sim-writing' && state.activeSimulation) {
      state.activeSimulation.writingDraft = field.value;
      var simCounter = document.getElementById('sim-writing-count');
      if (simCounter) simCounter.textContent = writingWordCount(field.value) + ' מילים';
      saveState();
      return;
    }
    if (field.id === 'typed-answer' && activePractice && !activePractice.answered) {
      activePractice.typed = field.value;
      return;
    }
    if (field.id === 'sim-typed' && state.activeSimulation) {
      state.activeSimulation.answers[field.dataset.qid] = field.value;
      saveState();
      var navButton = document.querySelector('[data-sim-question="' + state.activeSimulation.questionIndex + '"]');
      if (navButton) navButton.setAttribute('aria-pressed',String(!!field.value.trim()));
      return;
    }
    if (field.id === 'course-search') {
      courseQuery = field.value;
      var pos = field.selectionStart;
      renderCourse();
      var cs = document.getElementById('course-search');
      cs.focus();
      cs.setSelectionRange(pos, pos);
      return;
    }
    if (field.id === 'book-search') {
      book.query = field.value;
      book.page = 0;
      var caret = field.selectionStart;
      renderBook();
      var box = document.getElementById('book-search');
      box.focus();
      box.setSelectionRange(caret, caret);
      return;
    }
    if (field.id === 'wiktionary-search') {
      renderWiktionaryResults(field.value);
      return;
    }
    if (field.id === 'vocab-search') {
      vocabFilters.query = field.value;
      vocabFilters.shown = 60;
      var start = field.selectionStart;
      var end = field.selectionEnd;
      renderVocabulary();
      var updated = document.getElementById('vocab-search');
      updated.focus();
      updated.setSelectionRange(start,end);
    }
  });

  document.addEventListener('change',function (event) {
    var field = event.target;
    if (/^vocab-(unit|part|difficulty|frequency|status)$/.test(field.id)) vocabFilters.shown = 60;
    if (field.id === 'sim-kind') {
      var isFull = field.value === 'full';
      document.getElementById('sim-section-select').hidden = isFull;
      document.getElementById('sim-number-select').hidden = !isFull;
      document.getElementById('sim-experiment-select').hidden = !isFull || document.getElementById('sim-sections').value === '7';
    } else if (field.id === 'sim-sections') {
      document.getElementById('sim-experiment-select').hidden = field.value === '7' || document.getElementById('sim-kind').value === 'section';
    } else if (field.id === 'hub-timed') {
      practiceCfg.timed = field.checked;
      return renderPractice();
    } else if (field.id === 'import-file' && field.files && field.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          if (!data || data.schema !== defaults.schema || !Array.isArray(data.history)) throw new Error('bad file');
          if (!window.confirm('לייבא את ההתקדמות מהקובץ? ההתקדמות הנוכחית במכשיר הזה תוחלף.')) return;
          data.savedAt = Date.now();
          localStorage.setItem(storageKey, JSON.stringify(data));
          try { window.dispatchEvent(new CustomEvent('uriq:save')); } catch (e) {}
          location.reload();
        } catch (error) {
          showNotice('הקובץ לא נראה כמו גיבוי התקדמות של סביבת האנגלית.');
        }
      };
      reader.readAsText(field.files[0]);
      return;
    } else if (field.id === 'book-level' || field.id === 'book-status') {
      book[field.id === 'book-level' ? 'level' : 'status'] = field.value;
      book.page = 0;
      return renderBook();
    } else if (field.id === 'vocab-unit') vocabFilters.unit = field.value;
    else if (field.id === 'vocab-part') vocabFilters.part = field.value;
    else if (field.id === 'vocab-difficulty') vocabFilters.difficulty = field.value;
    else if (field.id === 'vocab-frequency') vocabFilters.frequency = field.value;
    else if (field.id === 'vocab-status') vocabFilters.status = field.value;
    else if (field.id === 'vocab-mode' || field.id === 'practice-vocab-mode') vocabMode = field.value;
    else if (field.id === 'practice-type') {
      practiceType = field.value;
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
    } else if (field.dataset.planTask) {
      var pd = field.dataset.planDate;
      state.plan.done[pd] = state.plan.done[pd] || {};
      if (field.checked) state.plan.done[pd][field.dataset.planTask] = true;
      else delete state.plan.done[pd][field.dataset.planTask];
      touchActivity();
      saveState();
      return renderPlan();
    }
    if (field.id.indexOf('vocab-') === 0 && field.id !== 'vocab-mode') return renderVocabulary();
    if (field.id === 'practice-type' || field.id === 'practice-vocab-mode') return renderPractice();
  });

  document.addEventListener('keydown',function (event) {
    if (event.key === 'Enter' && event.target && event.target.id === 'typed-answer') {
      event.preventDefault();
      submitPractice();
    }
  });

  function showSignInGate() {
    landingScreen.hidden = false;
    landingDetails.hidden = false;
    gate.hidden = false;
    testScreen.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    landingEnter.innerHTML = 'כניסה עם Google <span aria-hidden="true">←</span>';
    var card = gate.querySelector('.gate-card');
    gate.removeAttribute('aria-labelledby');
    gate.setAttribute('aria-label','כדי ללמוד אנגלית צריך להתחבר');
    Array.prototype.forEach.call(card.children,function (el) { el.hidden = true; });
    var box = document.createElement('div');
    box.className = 'signin-gate';
    box.innerHTML = '<p class="eyebrow">AMIRNET · SIGN IN</p><h2>כדי ללמוד אנגלית צריך להתחבר</h2>' +
      '<p>מבדק הרמה, הקורס, התרגול, הסימולציות והתוכנית האישית פתוחים למי שנכנס עם חשבון Google. זה אותו חשבון של המסלול הכמותי: לכל משתמש שני ערוצים, כמותי ואנגלית, וההתקדמות של שניהם נשמרת בחשבון ומסונכרנת בין המחשב לטלפון.</p>' +
      '<a class="button primary" href="login.html" data-signin>כניסה עם Google</a><p class="notice">חינם, בלי סיסמה.</p><a class="back-link" href="index.html">חזרה לבחירת מסלול</a>';
    card.appendChild(box);
  }

  function goSignIn() {
    try { sessionStorage.setItem('uriq:next',location.pathname); } catch (e) {}
    location.href = 'login.html';
  }

  if (signInRequired) {
    // capture phase: runs before the app's own click handlers, so nothing past the landing page opens without an account
    document.addEventListener('click',function (event) {
      if (event.target.closest('[data-signin]')) {
        try { sessionStorage.setItem('uriq:next',location.pathname); } catch (e) {}
        return;
      }
      var target = event.target.closest('button,[data-view]');
      if (!target || target.closest('.signin-gate')) return;
      event.preventDefault();
      event.stopPropagation();
      if (target === landingEnter) return goSignIn();
      gate.scrollIntoView({block:'start',behavior:'smooth'});
    },true);
  }

  function boot() {
    addPracticeWords();
    backfillSentenceWords();
    backfillAnySuccess();
    if (signInRequired) {
      showSignInGate();
      if (new URLSearchParams(location.search).get('view')) gate.scrollIntoView({block:'start'});
      return;
    }
    var wanted = new URLSearchParams(location.search).get('view');
    if (['dashboard','plan','session','vocabulary','practice','course','simulation','sec-sentence','sec-reading','sec-restatement'].indexOf(wanted) !== -1) {
      if (state.placement && !state.placementSession) { openDashboard(); if (wanted !== 'dashboard') renderView(wanted); return; }
      showGate();
      gate.scrollIntoView({block:'start'});
      return;
    }
    showEnglishLanding();
  }

  boot();
}());
