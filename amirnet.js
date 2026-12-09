(function () {
  'use strict';
  var content = window.AMIRNET_CONTENT;
  var course = window.AMIRNET_COURSE;
  var courseLessons = course && Array.isArray(course.lessons) ? course.lessons : [];
  var wiktionary = window.AMIRNET_WIKTIONARY;
  var wiktionaryEntries = wiktionary && Array.isArray(wiktionary.entries) ? wiktionary.entries : [];
  var storageKey = 'uri-learning:amirnet:v1';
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
    plan: {completed:{},startDate:''},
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
  var cardIndex = 0;
  var cardQueue = [];
  var forcedCardId = '';
  var cardRevealed = false;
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
      loaded.simulations = Array.isArray(parsed.simulations) ? parsed.simulations : [];
      loaded.activityDays = parsed.activityDays && typeof parsed.activityDays === 'object' ? parsed.activityDays : {};
      loaded.plan = Object.assign(clone(defaults.plan),parsed.plan || {});
      loaded.plan.completed = parsed.plan && parsed.plan.completed && typeof parsed.plan.completed === 'object' ? parsed.plan.completed : {};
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
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (error) {
      showNotice('שמירת ההתקדמות נכשלה. בדקו שמקום האחסון בדפדפן זמין ונסו שוב.');
      return false;
    }
  }

  function showNotice(message) {
    notice.textContent = message;
    notice.hidden = false;
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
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

  function trapsMarkup(q) {
    if (!Array.isArray(q.traps) || q.traps.length !== q.options.length) return '';
    return '<ul class="trap-list">' + q.options.map(function (option,index) {
      var isAnswer = index === q.answer;
      return '<li class="' + (isAnswer ? 'is-answer' : '') + '"><b>' + (index + 1) + '</b> ' + (isAnswer ? 'התשובה הנכונה' : esc(q.traps[index])) + '</li>';
    }).join('') + '</ul>';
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

  function questionById(id) {
    for (var i = 0; i < content.questions.length; i++) {
      if (content.questions[i].id === id) return content.questions[i];
    }
    return null;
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
  function plEstimate(items) {
    var num = 0, num2 = 0, den = 0;
    for (var t = -4; t <= 4.0001; t += 0.05) {
      var w = Math.exp(-t * t / 2);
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
    var passage = q.passage ? '<blockquote class="question-passage english-text" dir="ltr">' + esc(q.passage) + '</blockquote>' : '';
    var options = q.options.map(function (option, index) {
      return '<li><button class="option-button" type="button" data-pl-answer="' + index + '" aria-pressed="' + (selected === index) + '"><span class="option-letter">' + (index + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
    var last = session.q === sec.ids.length - 1;
    testScreen.innerHTML = '<div class="pl-head"><div><p class="eyebrow">מבדק רמה · פרק ' + (session.sec + 1) + ' מתוך ' + PL_PLAN.length + '</p><h1>' + esc(sec.title.split(' · ')[0]) + '</h1></div>' +
      '<span class="pl-clock' + (sec.deadline ? '' : ' up') + '" id="pl-clock" aria-label="' + (sec.deadline ? 'זמן שנותר לפרק' : 'זמן שעבר') + '"></span></div>' +
      '<div class="pl-sections" aria-hidden="true">' + PL_PLAN.map(function (p, i) { return '<span class="' + (i < session.sec ? 'past' : i === session.sec ? 'now' : '') + '"></span>'; }).join('') + '<span class="vocab"></span></div>' +
      '<nav class="pl-dots" aria-label="השאלות בפרק">' + dots + '</nav>' +
      '<article class="question-card pl-card" dir="rtl">' + passage + '<p class="question-prompt english-text" dir="ltr">' + esc(q.prompt) + '</p><ol class="options">' + options + '</ol></article>' +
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

  function getWeakSkill() {
    return skills.slice().sort(function (a,b) {
      var ma = metricsFor(a);
      var mb = metricsFor(b);
      if (ma.answered !== mb.answered && ma.source === mb.source) return mb.answered - ma.answered;
      return ma.accuracy - mb.accuracy;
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
    root.innerHTML = '<div class="view-title"><div><h2>הסקירה שלי</h2><p>התקדמות והצעד הבא, על סמך המבדק והתרגולים שלך.</p></div></div>' +
      '<div class="grid"><article class="panel"><div class="metric">' + esc(placementLevel) + '</div><div class="metric-label">' + (state.placement.v === 2 ? 'ציון משוער במבדק (<bdi dir="ltr">' + Math.max(50,state.placement.score - state.placement.margin) + '–' + Math.min(150,state.placement.score + state.placement.margin) + '</bdi>)' : 'רמה משוערת · <button class="linkish" type="button" data-action="retake-placement">למבדק החדש</button>') + '</div></article>' +
      '<article class="panel"><div class="metric">' + esc(state.placement.readiness) + '</div><div class="metric-label">מוכנות לתרגול · לא ציון רשמי</div></article>' +
      '<article class="panel"><div class="metric">' + qCount + '</div><div class="metric-label">שאלות תרגול שנענו</div></article>' +
      '<article class="panel"><div class="metric">' + (accuracy === null ? '—' : accuracy + '%') + '</div><div class="metric-label">דיוק בתרגול</div></article>' +
      '<article class="panel"><div class="metric">' + masteredCount() + '/' + vocabTotal + '</div><div class="metric-label">מילים שסומנו כמשולטות</div></article>' +
      '<article class="panel"><div class="metric">' + dueWords().length + '</div><div class="metric-label">מילים שממתינות לחזרה</div></article>' +
      '<article class="panel wide recommendation"><h3>Your Next Best Action · הצעד הבא שלך</h3><p>' + esc(recommendation()) + '</p><button class="button primary" type="button" data-action="start-recommended-practice">לתרגל עכשיו: ' + esc(skillLabel(weak)) + '</button>' +
      (weakLesson && !state.course.completed[weakLesson.id] ? ' <button class="button secondary" type="button" data-action="open-course" data-lesson="' + esc(weakLesson.id) + '">לשיעור: ' + esc(weakLesson.title) + '</button>' : '') + '</article>' +
      coursePanel +
      '<article class="panel wide"><h3>ביצועים לפי מיומנות</h3><div class="level-list">' + skillsHtml + '</div><p class="muted small">הרמה (1–5) מתעדכנת אחרי כל תשובה. תשובה נכונה לשאלה קשה מעלה אותה, וטעות בשאלה קלה מורידה. כך התרגול נשאר בדיוק ברמה שלך.</p></article>' +
      '<article class="panel"><h3>למידה רציפה</h3><div class="metric">' + streakCount() + '</div><div class="metric-label">ימי פעילות ברצף</div></article>' +
      '<article class="panel"><h3>הדמות והפרופיל שלי</h3><p>בחרו דמות ואביזרים משותפים לשני המסלולים.</p><a class="button secondary" href="dashboard.html#avatar">לעיצוב הדמות והפרופיל</a><p class="muted small">חלק מהאביזרים נפתחים לפי ההתקדמות הכמותית.</p></article>' +
      '<article class="panel"><h3>סימולציות אחרונות</h3><ul class="result-list">' + simRows + '</ul></article></div>';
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
      '<article class="panel"><h3>היסטוריית סימולציות</h3><ul class="result-list">' + sims + '</ul></article></div>';
  }

  function getWordProgress(wordId) {
    return state.wordProgress[wordId] || {status:'new',reps:0,interval:0,ease:2.5,dueAt:0,favorite:false};
  }

  function wordStatus(word) {
    var progress = getWordProgress(word.id);
    if (progress.status === 'mastered') return 'mastered';
    if (progress.dueAt && progress.dueAt <= Date.now()) return 'due';
    return progress.status || 'new';
  }

  function wordStatusName(status) {
    return {new:'חדשה',learning:'בלמידה',mastered:'משולטת',due:'לחזרה'}[status] || status;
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
      return '<article class="wiktionary-row"><div class="wiktionary-term">' + esc(entry.term) + '</div>' +
        '<p class="wiktionary-translation" dir="rtl">' + words.map(esc).join(' · ') + '</p>' +
        '<p class="wiktionary-meta">' + esc(parts.join(', ')) + (romanizations.length ? ' · ' + esc(romanizations.join(', ')) : '') + '</p>' +
        '<button type="button" class="button secondary" data-action="dictionary-select" data-dictionary-index="' + match.index + '">לכרטיסייה</button></article>';
    }).join('');
    results.innerHTML = '<p class="muted small">מוצגות ' + visible.length + ' מתוך ' + matches.length + ' התאמות' +
      (matches.length > visible.length ? ' (עד 20 בכל חיפוש).' : '.') + '</p>' +
      (rows || '<p class="empty-state">לא נמצאו התאמות. נסו מונח אחר באנגלית או בעברית.</p>');
  }

  function renderVocabulary() {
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
      if (vocabFilters.status && ['new','learning','mastered'].indexOf(vocabFilters.status) !== -1 && wordStatus(word) !== vocabFilters.status) return false;
      return true;
    });
    var unitsHtml = '<option value="">כל היחידות</option>' + units.map(function (unit) { return '<option value="' + esc(unit) + '">' + esc(unit) + '</option>'; }).join('');
    var partsHtml = '<option value="">כל סוגי המילים</option>' + parts.map(function (part) { return '<option value="' + esc(part) + '">' + esc(part) + '</option>'; }).join('');
    var rows = filtered.map(function (word) {
      var status = wordStatus(word);
      return '<article class="vocab-row"><div><div class="vocab-word">' + esc(word.word) + '</div>' +
        '<div class="vocab-detail">' + esc(word.translation) + ' · ' + esc(word.pronunciation) + '</div>' +
        '<div class="vocab-detail">' + esc(word.exampleSentence) + ' · ' + esc(word.exampleTranslation) + '</div>' +
        '<span class="tag">' + esc(word.unit) + '</span><span class="tag">' + esc(wordStatusName(status)) + '</span><span class="tag">' + esc(word.difficulty) + '</span></div>' +
        '<button type="button" data-action="focus-word" data-word="' + esc(word.id) + '">כרטיסייה</button></article>';
    }).join('');
    var dueQueue = dueWords().map(function (word) { return word.id; });
    cardQueue = dueQueue.length ? dueQueue : content.words.map(function (word) { return word.id; });
    if (forcedCardId) {
      cardQueue = [forcedCardId].concat(cardQueue.filter(function (id) { return id !== forcedCardId; }));
      forcedCardId = '';
      cardIndex = 0;
    }
    cardIndex = cardQueue.length ? cardIndex % cardQueue.length : 0;
    var currentWord = wordById(cardQueue[cardIndex]);
    var flash = currentWord ? flashcardMarkup(currentWord) : '<div class="empty-state">אין כרגע מילים להצגה.</div>';
    root.innerHTML = '<div class="view-title"><div><h2>מרכז אוצר המילים</h2><p>' + content.words.length + ' מילים עצמאיות עם פירוש, הגייה, הקשר ומשפחות מילים. המאגר אינו רשימה רשמית.</p></div></div>' +
      '<div class="grid"><article class="panel"><div class="metric">' + masteredCount() + '/' + content.words.length + '</div><div class="metric-label">מילים משולטות</div></article>' +
      '<article class="panel"><div class="metric">' + dueWords().length + '</div><div class="metric-label">מילים שמועד החזרה שלהן הגיע</div></article>' +
      '<article class="panel"><div class="metric">' + streakCount() + '</div><div class="metric-label">ימי פעילות ברצף</div></article></div>' +
      '<div class="flashcard-wrap">' + flash + '</div>' +
      '<section class="panel vocab-browser"><h3>חיפוש ומסננים</h3><div class="vocab-tools">' +
      '<input id="vocab-search" type="search" placeholder="חיפוש באנגלית, בעברית או בדוגמה" value="' + esc(vocabFilters.query || '') + '" aria-label="חיפוש במאגר">' +
      '<select id="vocab-unit" aria-label="סינון לפי יחידה">' + unitsHtml + '</select>' +
      '<select id="vocab-part" aria-label="סינון לפי סוג מילה">' + partsHtml + '</select>' +
      '<select id="vocab-difficulty" aria-label="סינון לפי רמה"><option value="">כל הרמות</option>' + difficulties.map(function (level) { return '<option value="' + level + '">' + level + '</option>'; }).join('') + '</select>' +
      '<select id="vocab-frequency" aria-label="סינון לפי שכיחות"><option value="">כל התדירויות</option><option value="high">גבוהה</option><option value="medium">בינונית</option><option value="low">נמוכה</option></select>' +
      '<select id="vocab-status" aria-label="סינון לפי מצב למידה"><option value="">כל המצבים</option><option value="new">חדשות</option><option value="learning">בלמידה</option><option value="due">לחזרה</option><option value="mastered">משולטות</option><option value="favorites">מועדפות</option></select></div>' +
      '<p class="muted small">מוצגות ' + filtered.length + ' מתוך ' + content.words.length + ' מילים.</p><div class="vocab-list">' + (rows || '<div class="empty-state">לא נמצאו מילים לפי המסננים. נסו לשנות את החיפוש.</div>') + '</div></section>' +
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

  function flashcardMarkup(word) {
    var progress = getWordProgress(word.id);
    var details = cardRevealed ?
      '<p class="flash-translation">' + esc(word.translation) + '</p><p class="flash-example">' + esc(word.exampleSentence) + '</p>' +
      '<p class="muted">' + esc(word.exampleTranslation) + '</p><p class="muted small">מילים נרדפות: ' + esc(word.synonyms.join(', ') || '—') +
      ' · משפחת מילים: ' + esc(word.wordFamily.join(', ') || '—') + '</p>' : '<p class="muted">חשבו על המשמעות ואז חשפו את התשובה.</p>';
    return '<article class="flashcard" data-word-card="' + esc(word.id) + '"><span class="tag">' + esc(word.difficulty) + ' · ' + esc(word.partOfSpeech) + '</span>' +
      '<h3 class="flash-word">' + esc(word.word) + '</h3><p class="muted">' + esc(word.pronunciation) + '</p>' + details +
      '<div class="flash-controls">' + (cardRevealed ? '' : '<button type="button" data-action="reveal-card">חשיפת התרגום</button>') +
      '<button type="button" data-action="speak-word" data-word="' + esc(word.id) + '">השמעת הגייה</button>' +
      '<button type="button" data-action="favorite-word" data-word="' + esc(word.id) + '">' + (progress.favorite ? 'הסרה ממועדפים' : 'שמירה במועדפים') + '</button>' +
      '<button class="known" type="button" data-action="rate-word" data-rating="known" data-word="' + esc(word.id) + '">ידעתי</button>' +
      '<button class="difficult" type="button" data-action="rate-word" data-rating="difficult" data-word="' + esc(word.id) + '">קשה לי</button>' +
      '<button type="button" data-action="next-card">למילה הבאה</button></div>' +
      '<p class="muted small">חזרה הבאה: ' + (progress.dueAt ? formatDate(progress.dueAt) : 'לא תוזמנה עדיין') + '</p></article>';
  }

  function rateWord(wordId, rating) {
    var old = getWordProgress(wordId);
    var progress = Object.assign({},old);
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
    var due = dateOffset(progress.interval);
    progress.dueAt = due.getTime();
    progress.lastReviewedAt = Date.now();
    state.wordProgress[wordId] = progress;
    touchActivity();
    saveState();
  }

  function toggleFavorite(wordId) {
    var progress = Object.assign({},getWordProgress(wordId));
    progress.favorite = !progress.favorite;
    state.wordProgress[wordId] = progress;
    saveState();
  }

  function createWordQuiz(word, mode) {
    if (mode === 'mixed') {
      var modes = ['en-he','he-en','fill','context'];
      if (word.synonyms.length) modes.push('synonym');
      mode = modes[Math.floor(Math.random() * modes.length)];
    }
    var candidates = content.words.filter(function (entry) {
      return entry.id !== word.id && (mode !== 'synonym' || entry.synonyms.length);
    });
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
      options = shuffle([answerValue].concat(shuffle(candidates).slice(0,3).map(function (entry) { return entry.synonyms[0] || entry.word; })));
    } else if (mode === 'fill') {
      answerValue = word.word;
      prompt = 'השלימו את המילה החסרה: ' + word.exampleSentence.replace(new RegExp('\\b' + word.word + '\\b','i'),'_____');
      options = shuffle([word].concat(shuffle(candidates).slice(0,3))).map(function (entry) { return entry.word; });
    } else if (mode === 'context') {
      answerValue = word.translation;
      prompt = 'מה פירוש המילה המסומנת במשפט? ' + word.exampleSentence.replace(new RegExp('\\b' + word.word + '\\b','i'),'[' + word.word + ']');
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
      difficulty:{beginner:1,intermediate:3,advanced:5}[word.difficulty] || 3,
      prompt:prompt,
      options:options,
      answer:correct,
      explanation:word.word + ' פירושו ' + word.translation + '. ' + word.exampleTranslation,
      terms:[word.word],
      wordId:word.id
    };
  }

  function startDailyChallenge() {
    var today = todayKey();
    if (!state.dailyChallenge || state.dailyChallenge.date !== today) {
      var target = state.placement ? Math.max(1,Math.min(5,state.placement.startingDifficulty)) : 3;
      var weighted = shuffle(content.words.filter(function (word) {
        var progress = getWordProgress(word.id);
        return progress.status !== 'mastered' || progress.dueAt <= Date.now();
      })).sort(function (a,b) {
        var aDue = getWordProgress(a.id).dueAt && getWordProgress(a.id).dueAt <= Date.now() ? -1 : 0;
        var bDue = getWordProgress(b.id).dueAt && getWordProgress(b.id).dueAt <= Date.now() ? -1 : 0;
        return aDue - bDue || Math.abs(difficultyNumber(a.difficulty) - target) - Math.abs(difficultyNumber(b.difficulty) - target);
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
  function updateAbility(skill, difficulty, correct) {
    if (!skill) return;
    var ability = abilityFor(skill);
    var expected = 1 / (1 + Math.exp(-1.3 * (ability - (Number(difficulty) || 3))));
    state.ability[skill] = Math.max(1,Math.min(5,ability + 0.55 * ((correct ? 1 : 0) - expected)));
  }

  function targetDifficulty(skill) {
    return Math.max(1,Math.min(5,Math.round(abilityFor(skill))));
  }

  function renderPractice() {
    var activeHtml = '';
    if (activePractice) activeHtml = practiceQuestionMarkup(activePractice.question);
    var dailySummary = vocabMode === 'daily' && state.dailyChallenge && state.dailyChallenge.answered.length >= state.dailyChallenge.ids.length ?
      '<div class="feedback correct">האתגר היומי הושלם: ' + state.dailyChallenge.answered.length + ' מילים תורגלו. אפשר לחזור עליו מחר.</div>' : '';
    root.innerHTML = '<div class="view-title"><div><h2>תרגול לפי מיומנות</h2><p>הקושי וההמלצה מתעדכנים לפי תשובות קודמות. כל השאלות מקוריות.</p></div></div>' +
      '<section class="panel"><div class="practice-tools"><label>תחום לתרגול <select id="practice-type">' +
      '<option value="mixed">תרגול מותאם · כל התחומים</option><option value="sentence">השלמת משפטים</option><option value="restatement">ניסוח מחדש</option><option value="reading">הבנת הנקרא</option><option value="grammar">דקדוק בהקשר</option><option value="wordFormation">יצירת מילה</option><option value="listening">הבנת הנשמע · הקראה</option><option value="vocabulary">בוחן אוצר מילים</option></select></label>' +
      '<label>סוג בוחן מילים <select id="practice-vocab-mode"><option value="en-he">אנגלית לעברית</option><option value="he-en">עברית לאנגלית</option><option value="synonym">מילים נרדפות</option><option value="fill">השלמת מילה במשפט</option><option value="context">משמעות בהקשר</option><option value="mixed">אתגר משולב</option><option value="daily">אתגר יומי · 10 מילים</option></select></label>' +
      '<button class="button primary" type="button" data-action="next-practice">' + (activePractice ? 'שאלה חדשה' : 'התחלת תרגול') + '</button></div>' +
      (readingPassageId ? '<p class="notice">מתרגלים שאלות על הקטע שנבחר. כדי לחזור לכל השאלות בחרו תחום אחר בתפריט.</p>' : '') +
      '<p class="muted small">התחום המומלץ כרגע: ' + esc(skillLabel(getWeakSkill())) + ' · רמת קושי מותאמת: ' + esc(levelNames[targetDifficulty(getWeakSkill())] || 'בינונית') + '</p>' +
      (activeHtml || dailySummary || '<div class="empty-state">בחרו תחום והתחילו. התשובות והזמן לכל שאלה יישמרו בהיסטוריה האישית.</div>') + '</section>' +
      '<section class="panel"><h3>הבנת הנשמע</h3><p>השלמת קטע שמע ושאלות על הרצאה או שיחה, כמו בפרקים הניסיוניים ובבחינה של 2027. הדפדפן מקריא את הקטעים, והתמליל נחשף רק אחרי שעונים.</p>' +
      '<button class="button secondary" type="button" data-action="start-listening-practice">להתחיל תרגול האזנה</button></section>' +
      '<section class="panel" id="writing-panel"><h3>מטלת כתיבה · 90–120 מילים ב־12 דקות</h3><p>הטיוטה נשמרת בדפדפן. הבדיקה כאן מבנית בלבד: אורך, משפטים, מילות קישור ואותיות גדולות. היא לא מחליפה בדיקת דקדוק של מורה. התבנית ורשימת הבדיקה נמצאות בשיעור "מטלת הכתיבה" בקורס.</p>' +
      '<label for="writing-draft" class="english-text writing-topic">' + esc(writingTopic()) + '</label><textarea id="writing-draft" class="write-box" dir="ltr" placeholder="Write 90–120 words in English…">' + esc(state.writingDraft || '') + '</textarea>' +
      '<div class="practice-tools"><span id="writing-count" class="pill">' + writingWordCount(state.writingDraft || '') + ' מילים</span><button class="button secondary" type="button" data-action="analyze-writing">בדיקה מבנית</button><span id="writing-feedback" class="muted small"></span></div></section>';
    document.getElementById('practice-type').value = practiceType;
    document.getElementById('practice-vocab-mode').value = vocabMode;
  }

  function practiceQuestionMarkup(q) {
    if (!q) return '';
    var passage = q.passage && q.type !== 'listening' ? '<blockquote class="question-passage">' + esc(q.passage) + '</blockquote>' : '';
    var audio = audioTurns(q).length ? audioMarkup(q,activePractice.answered) : '';
    var answerArea;
    if (isTyped(q)) {
      answerArea = '<div class="typed-answer"><label for="typed-answer" class="sr-only">התשובה שלך</label><input id="typed-answer" type="text" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(activePractice.typed || '') + '"' + (activePractice.answered ? ' disabled' : '') + ' placeholder="type one word"></div>';
    } else {
      answerArea = '<ol class="options">' + q.options.map(function (option,index) {
        var selected = activePractice.selected === index;
        var disabled = activePractice.answered ? ' disabled' : '';
        return '<li><button class="option-button" type="button" data-practice-answer="' + index + '" aria-pressed="' + selected + '"' + disabled + '><span class="option-letter">' + (index + 1) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
      }).join('') + '</ol>';
    }
    var feedback = '';
    if (activePractice.answered) {
      var correctText = isTyped(q) ? q.accepted.join(' / ') : q.options[q.answer];
      var caseNote = activePractice.typedResult === 'case' ? 'המילה נכונה, אבל האותיות הגדולות לא: בבחינה תשובה כזו לא מתקבלת. ' : '';
      feedback = '<div class="feedback ' + (activePractice.correct ? 'correct' : 'incorrect') + '"><p>' +
        (activePractice.correct ? 'נכון. ' : caseNote + 'תשובה נכונה: <bdi dir="ltr">' + esc(correctText) + '</bdi>. ') + esc(q.explanation) + '</p>' + trapsMarkup(q) + '</div>' +
        (activePractice.levelChange ? '<p class="level-change ' + activePractice.levelChange + '">' + (activePractice.levelChange === 'up' ?
          '▲ עליתם רמה ב' + esc(skillLabel(q.skill)) + ': מעכשיו השאלות ברמה ' + activePractice.levelAfter + ' מתוך 5.' :
          '▼ הרמה ב' + esc(skillLabel(q.skill)) + ' ירדה ל־' + activePractice.levelAfter + ' מתוך 5, כדי לחזק את היסודות.') + '</p>' : '');
    }
    var ready = isTyped(q) ? true : activePractice.selected !== null;
    return '<article class="question-card practice-question"><div class="question-meta"><span class="tag">' + esc(skillLabel(q.skill)) + '</span><span class="tag">רמה ' + esc(q.difficulty) + '</span>' + (activePractice.review ? '<span class="tag review-tag">חזרה על טעות</span>' : '') + (q.category ? '<span class="tag">' + esc({vocabulary:'משמעות',connector:'מילת קישור',phrase:'צירוף'}[q.category] || q.category) + '</span>' : '') + '</div>' +
      audio + passage + promptMarkup(q) + answerArea + feedback +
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
          return Math.abs(difficultyNumber(a.difficulty) - targetDifficulty('vocabulary')) - Math.abs(difficultyNumber(b.difficulty) - targetDifficulty('vocabulary'));
        });
        word = shuffle(wordCandidates.slice(0,Math.min(12,wordCandidates.length)))[0];
        if (word) practiceSeen[word.id] = true;
      }
      if (word) q = createWordQuiz(word,vocabMode === 'daily' ? 'en-he' : vocabMode);
    } else {
      var pool = content.questions.filter(function (entry) {
        if (practiceType === 'listening') return entry.type === 'listening' && audioTurns(entry).length;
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
      var last = {};
      state.history.forEach(function (entry,index) { last[entry.id] = {correct:entry.correct,index:index}; });
      var reviewDue = pool.filter(function (entry) {
        var seen = last[entry.id];
        return seen && !seen.correct && state.history.length - seen.index >= 6 && !practiceSeen[entry.id];
      });
      if (reviewDue.length && practiceType !== 'listening' && Math.random() < 0.35) {
        var reviewPick = shuffle(reviewDue)[0];
        practiceSeen[reviewPick.id] = true;
        activePractice = {question:reviewPick,selected:null,answered:false,startedAt:Date.now(),review:true};
        stopAudio();
        renderPractice();
        return;
      }
      var notMastered = pool.filter(function (entry) { return !(last[entry.id] && last[entry.id].correct); });
      if (notMastered.length) pool = notMastered;
      var recentIds = state.history.slice(-8).map(function (entry) { return entry.id; });
      var available = pool.filter(function (entry) { return !practiceSeen[entry.id] && recentIds.indexOf(entry.id) === -1; });
      if (!available.length) available = pool.filter(function (entry) { return !practiceSeen[entry.id]; });
      if (!available.length) {
        practiceSeen = {};
        available = pool;
      }
      available.sort(function (a,b) {
        return Math.abs(a.difficulty - targetDifficulty(a.skill)) - Math.abs(b.difficulty - targetDifficulty(b.skill));
      });
      var close = available.filter(function (entry) { return Math.abs(entry.difficulty - targetDifficulty(entry.skill)) <= 1; });
      var chosen = shuffle((close.length ? close : available).slice(0,Math.min(8,(close.length ? close : available).length)))[0];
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
      terms:q.terms || [],
      at:Date.now()
    });
    var levelAfter = targetDifficulty(q.skill);
    activePractice.levelChange = levelAfter > levelBefore ? 'up' : levelAfter < levelBefore ? 'down' : '';
    activePractice.levelAfter = levelAfter;
    if (q.wordId) rateWord(q.wordId,correct ? 'known' : 'difficult');
    if (q.wordId && vocabMode === 'daily' && state.dailyChallenge) {
      if (state.dailyChallenge.answered.indexOf(q.wordId) === -1) state.dailyChallenge.answered.push(q.wordId);
      saveState();
    }
    renderPractice();
  }

  function recordAnswer(entry) {
    updateAbility(entry.skill,entry.difficulty,entry.correct);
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

  function startSimulation(mode, numberOfSections, experiment) {
    var used = [];
    var sections;
    if (typeof numberOfSections === 'string') {
      var sectionType = numberOfSections;
      var sectionConfig = {sentence:{count:4,seconds:4 * 60,title:'השלמת משפטים'},reading:{count:5,seconds:15 * 60,title:'הבנת הנקרא'},restatement:{count:3,seconds:6 * 60,title:'ניסוח מחדש'}}[sectionType];
      sections = [{title:sectionConfig.title + ' · פרק תרגול',type:sectionType,questionIds:chooseSimulationQuestions(sectionType,sectionConfig.count,used),duration:sectionConfig.seconds}];
    } else {
      // Like the real exam: the first section is medium; each later section is picked from performance so far.
      sections = [
        {title:'השלמת משפטים · פרק 1',type:'sentence',questionIds:chooseSimulationQuestions('sentence',4,used,3),duration:4 * 60,level:3},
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
          sections.push(experimentalSection(picked,used));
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
      level:3,
      levelPath:typeof numberOfSections === 'string' ? null : [3],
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
      root.innerHTML = '<div class="view-title"><div><h2>סימולציות תרגול</h2><p>תרגול מדורג, מתוזמן או ללא הגבלת זמן. התוצאות הן אישיות ואינן ציון רשמי.</p></div></div>' +
        '<section class="panel"><h3>לפני שמתחילים</h3><p>הסימולציה כוללת 6 פרקי תרגול עיקריים ופרק ניסיוני אחד או שניים. השאלות מקוריות.</p>' +
        '<p class="notice">המבנה והזמנים כמו בבחינה לפי מאל״ו: 4 ו־4 דקות להשלמת משפטים, 15 לקטע הקריאה, 6 ו־6 לניסוח מחדש ו־4 להשלמת משפטים. אחריהם שני פרקים ניסיוניים, או מטלת כתיבה אחת של 12 דקות. הפרקים הניסיוניים מוצגים בנפרד בתוצאות, כי בבחינה הם רק בונוס של עד 2 נקודות.</p>' +
        '<div class="simulation-tools"><label>מצב אימון<select id="sim-kind"><option value="full">סימולציה מלאה · 7 או 8 פרקים</option><option value="section">תרגול פרק יחיד</option></select></label>' +
        '<label id="sim-section-select" hidden>תחום הפרק היחיד<select id="sim-section-type"><option value="sentence">השלמת משפטים</option><option value="reading">הבנת הנקרא</option><option value="restatement">ניסוח מחדש</option></select></label>' +
          '<label>מצב זמן<select id="sim-mode"><option value="timed">מתוזמנת</option><option value="untimed">ללא הגבלת זמן</option></select></label>' +
        '<label id="sim-number-select">מספר פרקים בסימולציה<select id="sim-sections"><option value="8">8 פרקים · שני פרקים ניסיוניים</option><option value="7">7 פרקים · מטלת כתיבה</option></select></label>' +
        '<label id="sim-experiment-select">סוג הפרקים הניסיוניים<select id="sim-experiment"><option value="random">אקראי, כמו בבחינה</option><option value="continuation">השלמת קטע שמע</option><option value="lecture">הרצאה/שיחה ושאלות</option><option value="grammar">דקדוק בהקשר</option><option value="wordFormation">יצירת מילה (הקלדה)</option></select></label>' +
        '<button class="button primary" type="button" data-action="start-simulation">התחלת סימולציה</button></div></section>' +
        (state.simulations.length ? '<section class="panel"><h3>תוצאות קודמות</h3><ul class="result-list">' + state.simulations.slice().reverse().slice(0,5).map(function (sim) { return '<li>' + formatDate(sim.at) + ' · ' + sim.correct + '/' + sim.total + ' תשובות נכונות</li>'; }).join('') + '</ul></section>' : '');
      return;
    }
    var section = currentSimulationSection();
    if (!section) return finishSimulation();
    activeSimQuestion = Math.min(active.questionIndex,Math.max(section.questionIds.length - 1,0));
    var timerHtml = active.mode === 'timed' ? '<span id="sim-timer" class="sim-timer"></span>' : '<span class="sim-timer">ללא טיימר</span>';
    var progress = '<div class="sim-status"><span>פרק ' + (active.sectionIndex + 1) + ' מתוך ' + active.sections.length + ' · ' + esc(section.title) + '</span>' + timerHtml + '</div>';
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
        (question.passage && question.type !== 'listening' ? '<blockquote class="question-passage">' + esc(question.passage) + '</blockquote>' : '') +
        promptMarkup(question) + answerArea + '</article>' :
        '<div class="empty-state">השאלה אינה זמינה בסביבה המקומית.</div>';
    }
    var nav = section.questionIds.length > 1 ? '<div class="sim-nav" aria-label="ניווט בשאלות בפרק">' + section.questionIds.map(function (id,index) {
      return '<button type="button" data-sim-question="' + index + '" aria-current="' + (index === active.questionIndex) + '" aria-pressed="' + (active.answers[id] !== undefined) + '">' + (index + 1) + '</button>';
    }).join('') + '</div>' : '';
    var sectionButton = active.sectionIndex < active.sections.length - 1 ? 'לפרק הבא' : 'סיום הסימולציה';
    root.innerHTML = '<div class="view-title"><div><h2>סימולציה · ' + (active.mode === 'timed' ? 'מתוזמנת' : 'ללא טיימר') + '</h2><p>אפשר לשנות תשובות ולנווט בתוך הפרק הפעיל. לאחר המעבר לא ניתן לחזור לפרק קודם.</p></div>' +
      '<button class="button secondary" type="button" data-action="quit-simulation">יציאה מהסימולציה</button></div>' + progress + nav + body +
      '<div class="question-actions"><button class="button secondary" type="button" data-action="sim-previous-question" ' + (active.questionIndex === 0 || !section.questionIds.length ? 'disabled' : '') + '>שאלה קודמת</button>' +
      '<button class="button secondary" type="button" data-action="sim-next-question" ' + (active.questionIndex >= section.questionIds.length - 1 || !section.questionIds.length ? 'disabled' : '') + '>שאלה הבאה</button>' +
      '<button class="button primary" type="button" data-action="advance-simulation">' + sectionButton + '</button></div>';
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
    if (active.sectionIndex >= active.sections.length - 1) return finishSimulation();
    var finished = active.sections[active.sectionIndex];
    if (finished && !finished.experimental && finished.questionIds.length && active.levelPath) {
      var right = finished.questionIds.filter(function (id) {
        var q = questionById(id);
        return q && active.answers[id] === q.answer;
      }).length;
      var accuracy = right / finished.questionIds.length;
      var level = active.level || 3;
      if (accuracy >= .75) level++;
      else if (accuracy <= .34) level--;
      active.level = Math.max(1,Math.min(5,level));
    }
    active.sectionIndex++;
    var upcoming = active.sections[active.sectionIndex];
    if (upcoming.pending) {
      var usedIds = [];
      active.sections.forEach(function (section) { usedIds = usedIds.concat(section.questionIds); });
      upcoming.questionIds = chooseSimulationQuestions(upcoming.type,upcoming.count,usedIds,active.level);
      upcoming.level = active.level;
      upcoming.pending = false;
      active.levelPath.push(active.level);
    }
    active.questionIndex = 0;
    active.sectionStartedAt = Date.now();
    active.deadline = active.mode === 'timed' ? Date.now() + active.sections[active.sectionIndex].duration * 1000 : 0;
    if (auto) showNotice('הזמן בפרק הסתיים; הסימולציה עברה לפרק הבא.');
    saveState();
    renderSimulation();
  }

  function finishSimulation() {
    if (simTimer) {
      clearInterval(simTimer);
      simTimer = null;
    }
    var active = state.activeSimulation;
    if (!active) return;
    var result = {at:Date.now(),mode:active.mode,sections:active.sections.length,correct:0,total:0,bySkill:{},wrong:[],experimental:{correct:0,total:0},levelPath:active.levelPath || null,duration:Date.now() - active.startedAt,writing:active.writingDraft || ''};
    active.sections.forEach(function (section) {
      section.questionIds.forEach(function (id) {
        var q = questionById(id);
        if (!q) return;
        var selected = active.answers[id];
        var typed = isTyped(q);
        var correct = typed ? typedResult(q,selected) === 'correct' : selected === q.answer;
        var tally = section.experimental ? result.experimental : result;
        tally.total++;
        if (correct) tally.correct++;
        result.bySkill[q.skill] = result.bySkill[q.skill] || {correct:0,total:0};
        result.bySkill[q.skill].total++;
        if (correct) result.bySkill[q.skill].correct++;
        else result.wrong.push({id:id,selected:selected,answer:q.answer,experimental:!!section.experimental});
        updateAbility(q.skill,q.difficulty,correct);
        state.history.push({
          id:id,skill:q.skill,type:q.type,difficulty:q.difficulty,correct:correct,
          selected:selected === undefined || selected === null ? null : typed ? String(selected) : q.options[selected],elapsed:active.questionElapsed[id] || 0,terms:q.terms || [],at:Date.now()
        });
      });
    });
    if (state.history.length > 10000) state.history.splice(0,state.history.length - 10000);
    state.simulations.push(result);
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
    root.innerHTML = '<div class="panel report-card"><p class="eyebrow">סיכום סימולציה · לא ציון רשמי</p><h2>' + result.correct + ' מתוך ' + result.total + ' תשובות נכונות</h2>' +
      '<p>דיוק בששת הפרקים העיקריים: ' + percent(result.correct / Math.max(1,result.total)) + '% · משך כולל: ' + Math.round(result.duration / 60000) + ' דקות · ' + result.sections + ' פרקים.</p>' +
      (result.experimental && result.experimental.total ? '<p class="muted">פרקים ניסיוניים: ' + result.experimental.correct + ' מתוך ' + result.experimental.total + ' נכונות. בבחינה הם מוסיפים עד 2 נקודות ולא מורידים.</p>' : '') +
      (result.levelPath && result.levelPath.length > 1 ? '<p><b>מסלול הקושי בפרקים:</b> <bdi dir="ltr">' + result.levelPath.join(' → ') + '</bdi> מתוך 5. כמו בבחינה האמיתית, כל פרק נבחר לפי הביצועים בפרקים שלפניו, אז רמה שעולה היא סימן טוב.</p>' : '') +
      '<h3>ביצועים לפי סוג שאלה</h3><ul class="result-list">' + bySkill + '</ul><h3>שאלות לחזרה</h3><ul class="result-list">' + wrong + '</ul>' +
      (result.writing ? '<h3>דוגמת כתיבה ניסיונית · ללא בדיקת דקדוק אוטומטית</h3><blockquote class="question-passage">' + esc(result.writing) + '</blockquote>' : '') +
      '<p><b>המלצה להמשך:</b> ' + esc(recommendation()) + '</p><button class="button primary" type="button" data-action="new-simulation">סימולציה נוספת</button></div>';
  }

  function planDays() {
    var weak = skillLabel(getWeakSkill());
    return [
      {title:'מיפוי והכרת הבחינה',task:'קראו את שיעורי הקורס "הכירו את הבחינה" ו"ניהול זמן", בדקו את תוצאות המבדק ולמדו 10 מילים.',minutes:30,lesson:'exam'},
      {title:'מילות קישור',task:'למדו את שיעור מילות הקישור ופתרו 8 שאלות השלמת משפטים. בכל משפט סמנו + / − בשני החלקים.',minutes:35,lesson:'connectors'},
      {title:'השלמת משפטים',task:'למדו את שיטת 5 הצעדים ופתרו 12 שאלות השלמה. לפני שאתם רואים את האפשרויות, נחשו מילה משלכם.',minutes:35,lesson:'sentence'},
      {title:'ניסוח מחדש',task:'למדו את שיעור הניסוח מחדש ופתרו 8 שאלות. אחרי כל שאלה קראו לאיזו מלכודת שייכת כל תשובה שגויה.',minutes:35,lesson:'restatement'},
      {title:'אוצר מילים חכם',task:'למדו את שיעורי אוצר המילים וחלקי המילה, ותרגלו 15 מילים חדשות בכרטיסיות.',minutes:30,lesson:'vocabulary'},
      {title:'הבנת הנקרא',task:'למדו את תוכנית 15 הדקות וקראו שני קטעים עם השאלות שלהם. רשמו מפת פסקאות בטיוטה.',minutes:40,lesson:'reading'},
      {title:'תרגול מתוזמן קצר',task:'בצעו מקבץ מתוזמן של השלמת משפטים ומקבץ של ניסוח מחדש, וחזרו על 10 מילים.',minutes:30,lesson:'time'},
      {title:'חיזוק אישי',task:'התמקדו ב' + weak + ' ונתחו כל טעות לפני המעבר לשאלה הבאה.',minutes:30},
      {title:'סימולציה מלאה',task:'בצעו סימולציה מתוזמנת של 8 פרקים ועיינו בדוח הביצועים.',minutes:55},
      {title:'ניתוח טעויות ודקדוק',task:'חזרו על השאלות השגויות ולמדו את שיעור הדקדוק. פתרו 8 שאלות דקדוק בהקשר.',minutes:35,lesson:'grammar'},
      {title:'פרקים ניסיוניים',task:'למדו את שיעור הפרקים הניסיוניים, ותרגלו יצירת מילה בהקלדה ושני קטעי האזנה.',minutes:35,lesson:'experimental'},
      {title:'כתיבה וסימולציה',task:'כתבו חיבור של 90–120 מילים לפי התבנית, ואחר כך בצעו סימולציה מלאה נוספת.',minutes:60,lesson:'writing'},
      {title:'חזרה ממוקדת',task:'תרגלו את התחום החלש ביותר וחזרו על מילים שמועד החזרה שלהן הגיע.',minutes:30},
      {title:'חזרה קלה לפני הבחינה',task:'קראו את שיעור יום הבחינה וחזרו על מילים מוכרות. לא מוסיפים חומר חדש.',minutes:20,lesson:'examday'}
    ];
  }

  function renderPlan() {
    if (!state.plan.startDate) {
      state.plan.startDate = todayKey();
      saveState();
    }
    var days = planDays();
    var completed = days.filter(function (_,index) { return !!state.plan.completed[index + 1]; }).length;
    var rows = days.map(function (day,index) {
      var number = index + 1;
      var date = new Date(state.plan.startDate + 'T12:00:00');
      date.setDate(date.getDate() + index);
      var checked = !!state.plan.completed[number];
      return '<label class="plan-day"><input type="checkbox" data-plan-day="' + number + '" ' + (checked ? 'checked' : '') + '><span><h3>יום ' + number + ' · ' + esc(day.title) + '</h3><p>' + esc(day.task) + '</p>' +
        (day.lesson && lessonById(day.lesson) ? '<button class="button secondary plan-lesson" type="button" data-action="open-course" data-lesson="' + esc(day.lesson) + '">לשיעור: ' + esc(lessonById(day.lesson).title) + '</button>' : '') +
        '</span><span class="tag">' + day.minutes + ' דק׳ · ' + formatDate(date) + '</span></label>';
    }).join('');
    root.innerHTML = '<div class="view-title"><div><h2>תוכנית הכנה ל־14 יום</h2><p>התוכנית מותאמת לתחום החלש ביותר שלך. אפשר לסמן כל יום כהושלם.</p></div><span class="pill">' + Math.round((completed / days.length) * 100) + '% הושלמו</span></div>' +
      '<div class="panel"><p>המלצת זמן: כ־20–50 דקות ביום, לפי הפעילות המתוכננת. אפשר לפצל את המשימות למקטעים קצרים.</p><div class="progress-track"><span style="width:' + Math.round((completed / days.length) * 100) + '%"></span></div><div class="plan-list">' + rows + '</div></div>';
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
    return courseLessons.filter(function (lesson) { return lesson.id === id; })[0] || null;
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

  function renderCourse() {
    if (!courseLessons.length) {
      root.innerHTML = '<div class="empty-state">תוכן הקורס לא נטען. רעננו את העמוד.</div>';
      return;
    }
    var progress = courseProgress();
    var lesson = activeLessonId ? lessonById(activeLessonId) : null;
    if (!lesson) {
      activeLessonId = '';
      var groups = [];
      courseLessons.forEach(function (item) { if (groups.indexOf(item.group) === -1) groups.push(item.group); });
      var cards = groups.map(function (group) {
        return '<h3 class="course-group">' + esc(group) + '</h3><div class="lesson-grid">' + courseLessons.filter(function (item) { return item.group === group; }).map(function (item) {
          var number = courseLessons.indexOf(item) + 1;
          var done = !!state.course.completed[item.id];
          return '<button class="lesson-card' + (done ? ' done' : '') + '" type="button" data-action="open-lesson" data-lesson="' + esc(item.id) + '">' +
            '<span class="lesson-num">' + (done ? '✓' : String(number).padStart(2,'0')) + '</span><span class="lesson-body"><b>' + esc(item.title) + '</b><small>' + esc(item.subtitle) + '</small></span><span class="tag">' + item.minutes + ' דק׳</span></button>';
        }).join('') + '</div>';
      }).join('');
      var pct = Math.round((progress.done / progress.total) * 100);
      var links = (course.officialLinks || []).map(function (link) { return '<li><a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label) + '</a></li>'; }).join('');
      root.innerHTML = '<div class="view-title"><div><h2>קורס אמירנט</h2><p>' + progress.total + ' שיעורים קצרים שמבוססים על ההנחיות הרשמיות של מאל״ו ועל השיטות שמורים ואתרי הכנה ממליצים עליהן. בכל שיעור יש בדיקה עצמית ותרגול מתאים.</p></div><span class="pill">' + progress.done + '/' + progress.total + ' שיעורים</span></div>' +
        '<section class="panel course-hero"><div class="progress-track"><span style="width:' + pct + '%"></span></div>' +
        (progress.next ? '<p>השיעור הבא שלך: <b>' + esc(progress.next.title) + '</b></p><button class="button primary" type="button" data-action="open-lesson" data-lesson="' + esc(progress.next.id) + '">להמשיך בקורס ←</button>' :
          '<p><b>סיימתם את כל השיעורים.</b> עכשיו הכי חשוב לתרגל: סימולציות מלאות ותרגול בתחום החלש.</p><button class="button primary" type="button" data-view="simulation">לסימולציה מלאה</button>') + '</section>' +
        cards + '<section class="panel"><h3>חומרים רשמיים של מאל״ו</h3><p>מאל״ו מספק שלוש בחינות התנסות בממשק האמיתי (בכרום, במסך Full HD) ומפתחות תשובות. מומלץ לעשות את שלושתן.</p><ul class="result-list">' + links + '</ul>' +
        '<p class="muted small">המידע עודכן ב־' + esc(formatDate(course.updated)) + '. מאל״ו עשוי לעדכן את מבנה הבחינה, אז לפני הבחינה בדקו באתר הרשמי.</p></section>';
      return;
    }
    var position = courseLessons.indexOf(lesson);
    var prev = courseLessons[position - 1];
    var next = courseLessons[position + 1];
    var done = !!state.course.completed[lesson.id];
    var sources = (lesson.sources || []).map(function (source) { return '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + '</a></li>'; }).join('');
    root.innerHTML = '<div class="view-title"><div><p class="eyebrow">שיעור ' + (position + 1) + ' מתוך ' + courseLessons.length + ' · ' + esc(lesson.group) + '</p><h2>' + esc(lesson.title) + '</h2><p>' + esc(lesson.subtitle) + ' · כ־' + lesson.minutes + ' דקות</p></div>' +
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

  function renderView(view) {
    currentView = view;
    stopAudio();
    document.querySelectorAll('#learning-nav [data-view]').forEach(function (button) {
      button.setAttribute('aria-current',button.dataset.view === view ? 'page' : 'false');
    });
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
    else if (view === 'analytics') renderAnalytics();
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
      practiceType = getWeakSkill();
      readingPassageId = '';
      activePractice = null;
      practiceSeen = {};
      renderView('practice');
      return nextPracticeQuestion();
    }
    if (action === 'retake-placement') {
      state.placementSession = null;
      startPlacement();
      return;
    }
    if (action === 'reveal-card') {
      cardRevealed = true;
      return renderVocabulary();
    }
    if (action === 'next-card') {
      cardIndex = (cardIndex + 1) % Math.max(1,cardQueue.length);
      cardRevealed = false;
      return renderVocabulary();
    }
    if (action === 'focus-word') {
      forcedCardId = target.dataset.word;
      cardRevealed = false;
      return renderVocabulary();
    }
    if (action === 'rate-word') {
      rateWord(target.dataset.word,target.dataset.rating);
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
    if (action === 'start-vocab-quiz') return beginVocabularyQuiz();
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
  document.getElementById('retake-placement').addEventListener('click',function () {
    state.placementSession = null;
    startPlacement();
  });
  document.getElementById('learning-nav').addEventListener('click',function (event) {
    var button = event.target.closest('[data-view]');
    if (button) renderView(button.dataset.view);
  });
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
    if (target.hasAttribute('data-course-check')) {
      var checkKey = target.dataset.courseCheck;
      if (state.course.checks[checkKey] === undefined) {
        state.course.checks[checkKey] = Number(target.dataset.option);
        touchActivity();
        saveState();
        var holder = target.closest('.lesson-check');
        renderCourse();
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
    if (field.id === 'wiktionary-search') {
      renderWiktionaryResults(field.value);
      return;
    }
    if (field.id === 'vocab-search') {
      vocabFilters.query = field.value;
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
    if (field.id === 'sim-kind') {
      var isFull = field.value === 'full';
      document.getElementById('sim-section-select').hidden = isFull;
      document.getElementById('sim-number-select').hidden = !isFull;
      document.getElementById('sim-experiment-select').hidden = !isFull || document.getElementById('sim-sections').value === '7';
    } else if (field.id === 'sim-sections') {
      document.getElementById('sim-experiment-select').hidden = field.value === '7' || document.getElementById('sim-kind').value === 'section';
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
    } else if (field.dataset.planDay) {
      state.plan.completed[field.dataset.planDay] = field.checked;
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

  function boot() {
    if (new URLSearchParams(location.search).get('view') === 'dashboard') {
      if (state.placement && !state.placementSession) return openDashboard();
      showGate();
      gate.scrollIntoView({block:'start'});
      return;
    }
    showEnglishLanding();
  }

  boot();
}());
