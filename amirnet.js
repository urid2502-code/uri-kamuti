(function () {
  'use strict';
  var content = window.AMIRNET_CONTENT;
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
    wordFormation: 'יצירת מילים',
    listening: 'האזנה ניסיונית'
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
    writingDraft: ''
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
  var activePlacementChoice = null;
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
  var listeningOpen = false;
  var listeningChoice = null;
  var listeningAnswered = false;
  var listeningStartedAt = 0;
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

  function levelFromAccuracy(accuracy) {
    if (accuracy >= .9) return 6;
    if (accuracy >= .78) return 5;
    if (accuracy >= .62) return 4;
    if (accuracy >= .42) return 3;
    if (accuracy >= .22) return 2;
    return 1;
  }

  function placementStats(answers) {
    var result = {};
    skills.forEach(function (skill) {
      var ids = Object.keys(answers || {}).filter(function (id) {
        var q = questionById(id);
        return q && q.skill === skill;
      });
      var correct = ids.filter(function (id) { return answers[id].correct; }).length;
      var accuracy = ids.length ? correct / ids.length : 0;
      result[skill] = {answered:ids.length,correct:correct,accuracy:accuracy,level:levelFromAccuracy(accuracy)};
    });
    return result;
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

  function showGate() {
    landingScreen.hidden = false;
    landingDetails.hidden = false;
    landingEnter.textContent = state.placementSession ? 'להמשיך במבדק הרמה ←' : 'למבדק הרמה ←';
    gate.hidden = false;
    testScreen.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    var resume = document.getElementById('placement-resume');
    if (state.placementSession) {
      var answered = Object.keys(state.placementSession.answers || {}).length;
      resume.hidden = false;
      resume.innerHTML = '<p>יש מבדק לא גמור (' + answered + ' מתוך 30 תשובות). אפשר להמשיך מהמקום שבו עצרת.</p><button class="button secondary" type="button" data-action="resume-placement">להמשיך במבדק</button>';
    } else {
      resume.hidden = true;
      resume.textContent = '';
    }
  }

  function startPlacement() {
    var targets = {};
    skills.forEach(function (skill) { targets[skill] = 3; });
    state.placementSession = {index:0,answers:{},targets:targets,asked:[],startedAt:Date.now(),questionStartedAt:Date.now()};
    activePlacementChoice = null;
    saveState();
    renderPlacement();
    testScreen.scrollIntoView({block:'start'});
  }

  function getPlacementQuestion(index) {
    var session = state.placementSession;
    var skill = skills[index % skills.length];
    var used = session.asked || (session.asked = []);
    var candidates = content.questions.filter(function (q) {
      return q.skill === skill && used.indexOf(q.id) === -1;
    });
    candidates.sort(function (a,b) {
      var target = session.targets[skill] || 3;
      return Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target) || a.difficulty - b.difficulty;
    });
    var chosen = candidates[0];
    if (chosen) used.push(chosen.id);
    return chosen;
  }

  function renderPlacement() {
    if (!state.placementSession) return showGate();
    document.getElementById('placement-required').hidden = true;
    landingScreen.hidden = true;
    landingDetails.hidden = true;
    gate.hidden = true;
    reportScreen.hidden = true;
    appScreen.hidden = true;
    testScreen.hidden = false;
    var session = state.placementSession;
    var index = session.index;
    if (index >= 30) return finishPlacement();
    if (!session.currentQuestionId) {
      var next = getPlacementQuestion(index);
      if (!next) {
        showNotice('לא נמצאו מספיק שאלות עבור מבדק הרמה. רעננו את העמוד או פנו לתמיכה.');
        return;
      }
      session.currentQuestionId = next.id;
      session.questionStartedAt = Date.now();
      saveState();
    }
    if (!session.questionStartedAt) session.questionStartedAt = Date.now();
    var q = questionById(session.currentQuestionId);
    if (!q) {
      showNotice('שאלה שמורה אינה זמינה. אפשר להתחיל מבדק חדש.');
      return;
    }
    var saved = session.answers[q.id];
    activePlacementChoice = saved ? saved.selected : null;
    document.getElementById('test-category').textContent = skillLabel(q.skill);
    document.getElementById('test-progress').textContent = (index + 1) + ' / 30';
    document.getElementById('test-progress-bar').style.width = Math.round(((index + 1) / 30) * 100) + '%';
    document.getElementById('test-adaptive-note').textContent = 'רמת קושי מותאמת: ' + (levelNames[session.targets[q.skill]] || 'בינונית');
    document.getElementById('test-question').innerHTML = questionMarkup(q, saved ? saved.selected : null, !!saved);
    var feedback = document.getElementById('test-feedback');
    feedback.hidden = !saved;
    feedback.className = 'feedback ' + (saved && saved.correct ? 'correct' : 'incorrect');
    feedback.textContent = saved ? (saved.correct ? 'נכון. ' : 'לא בדיוק. ') + q.explanation : '';
    var nextButton = document.getElementById('test-next');
    nextButton.disabled = !saved && activePlacementChoice === null;
    nextButton.textContent = saved ? (index === 29 ? 'לראות את התוצאות' : 'לשאלה הבאה') : 'בדיקת תשובה';
  }

  function questionMarkup(q, selected, locked) {
    var passage = q.passage ? '<blockquote class="question-passage">' + esc(q.passage) + '</blockquote>' : '';
    var options = q.options.map(function (option, index) {
      var pressed = selected === index;
      return '<li><button class="option-button" type="button" data-answer="' + index + '" aria-pressed="' + pressed + '"' + (locked ? ' disabled' : '') + '><span class="option-letter">' + String.fromCharCode(65 + index) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
    return '<div class="question-meta"><span class="tag">' + esc(skillLabel(q.skill)) + '</span><span class="tag">רמה ' + q.difficulty + '</span></div>' +
      passage + '<p class="question-prompt english-text">' + esc(q.prompt) + '</p><ol class="options">' + options + '</ol>';
  }

  function submitPlacementAnswer() {
    var session = state.placementSession;
    if (!session) return;
    var q = questionById(session.currentQuestionId);
    if (!q) return;
    if (session.answers[q.id]) {
      if (session.index === 29) return finishPlacement();
      session.index++;
      session.currentQuestionId = '';
      activePlacementChoice = null;
      saveState();
      return renderPlacement();
    }
    if (activePlacementChoice === null) return;
    var correct = activePlacementChoice === q.answer;
    session.answers[q.id] = {selected:activePlacementChoice,correct:correct,at:Date.now(),elapsed:Math.max(0,Date.now() - session.questionStartedAt),difficulty:q.difficulty};
    var recent = Object.keys(session.answers).map(function (id) {
      var item = session.answers[id];
      var question = questionById(id);
      return question && question.skill === q.skill ? item : null;
    }).filter(Boolean).slice(-4);
    if (recent.length >= 2) {
      var accuracy = recent.filter(function (item) { return item.correct; }).length / recent.length;
      if (accuracy >= .75) session.targets[q.skill] = Math.min(5,session.targets[q.skill] + 1);
      else if (accuracy <= .4) session.targets[q.skill] = Math.max(1,session.targets[q.skill] - 1);
    }
    saveState();
    renderPlacement();
  }

  function finishPlacement() {
    var session = state.placementSession;
    if (!session) return;
    var stats = placementStats(session.answers);
    var totalCorrect = Object.keys(session.answers).filter(function (id) { return session.answers[id].correct; }).length;
    var total = Object.keys(session.answers).length;
    var overall = levelFromAccuracy(total ? totalCorrect / total : 0);
    var attempt = {at:Date.now(),stats:stats,correct:totalCorrect,total:total,level:overall};
    state.placementAttempts.push(attempt);
    state.placement = {
      completedAt:attempt.at,
      stats:stats,
      correct:totalCorrect,
      total:total,
      level:overall,
      readiness:overall >= 5 ? 'בסיס טוב לתרגול מתקדם' : overall >= 3 ? 'בבנייה — מומלץ תרגול ממוקד' : 'בתחילת הדרך — מומלץ לבנות יסודות',
      startingDifficulty:Math.max(1,Math.min(5,Math.round(skills.reduce(function(sum,skill){return sum + (session.targets[skill] || 3);},0) / skills.length))),
      answers:session.answers
    };
    state.profile.level = overall;
    state.placementSession = null;
    if (!state.plan.startDate) state.plan.startDate = todayKey();
    saveState();
    renderPlacementReport();
  }

  function renderPlacementReport() {
    gate.hidden = true;
    testScreen.hidden = true;
    appScreen.hidden = true;
    reportScreen.hidden = false;
    var placement = state.placement;
    if (!placement) return showGate();
    var rows = skills.map(function (skill) {
      var item = placement.stats[skill];
      return '<li><span>' + esc(skillLabel(skill)) + '</span><b>' + esc(levelNames[item.level]) + '</b><span>' + percent(item.accuracy) + '% (' + item.correct + '/' + item.answered + ')</span></li>';
    }).join('');
    var sorted = skills.slice().sort(function (a,b) { return placement.stats[b].accuracy - placement.stats[a].accuracy; });
    var strong = skillLabel(sorted[0]);
    var weak = skillLabel(sorted[sorted.length - 1]);
    reportScreen.innerHTML = '<div class="panel report-card"><p class="eyebrow">תוצאות מבדק פנימי</p><h1>מפת הלמידה שלך מוכנה</h1>' +
      '<p class="notice">הערכה לימודית בלבד; אין מדובר בציון רשמי או בתחזית לציון אמירנט.</p>' +
      '<div class="grid report-metrics"><article class="panel"><span class="metric">' + esc(levelNames[placement.level]) + '</span><span class="metric-label">רמה משוערת</span></article>' +
      '<article class="panel"><span class="metric">' + percent(placement.correct / Math.max(1,placement.total)) + '%</span><span class="metric-label">דיוק במבדק</span></article>' +
      '<article class="panel"><span class="metric">' + esc(placement.readiness) + '</span><span class="metric-label">מוכנות לתרגול</span></article></div>' +
      '<h2>תוצאות לפי מיומנות</h2><ul class="result-list">' + rows + '</ul>' +
      '<p><b>נקודת חוזק:</b> ' + esc(strong) + ' · <b>כדאי לחזק:</b> ' + esc(weak) + '.</p>' +
      '<p>רמת קושי מומלצת להתחלה: ' + esc(levelNames[placement.startingDifficulty] || 'בינונית') + '.</p>' +
      '<p class="muted">ההמלצה הראשונית: להתחיל ב' + esc(weak) + ', ובמקביל לתרגל אוצר מילים באופן יומי.</p>' +
      '<button class="button primary" type="button" data-action="open-dashboard">לפתיחת סביבת הלמידה</button> ' +
      '<button class="button secondary" type="button" data-action="retake-placement">למבדק נוסף</button></div>';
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
      return '<div class="level-row"><strong>' + esc(skillLabel(skill)) + '</strong><div class="mini-bar"><span style="width:' + percent(m.accuracy) + '%"></span></div><span>' + (m.answered ? percent(m.accuracy) + '%' : 'חדש') + '</span></div>';
    }).join('');
    var qCount = state.history.length;
    var correct = state.history.filter(function (entry) { return entry.correct; }).length;
    var accuracy = qCount ? Math.round((correct / qCount) * 100) : null;
    var placementLevel = state.placement ? levelNames[state.placement.level] : '—';
    var vocabTotal = content.words.length;
    var simRows = state.simulations.slice(-3).reverse().map(function (sim) {
      return '<li>' + formatDate(sim.at) + ' · ' + sim.correct + '/' + sim.total + ' תשובות נכונות</li>';
    }).join('') || '<li>הסימולציות שהשלמת יופיעו כאן.</li>';
    root.innerHTML = '<div class="view-title"><div><h2>הסקירה שלי</h2><p>התקדמות והצעד הבא, על סמך המבדק והתרגולים שלך.</p></div></div>' +
      '<div class="grid"><article class="panel"><div class="metric">' + esc(placementLevel) + '</div><div class="metric-label">רמת אנגלית משוערת</div></article>' +
      '<article class="panel"><div class="metric">' + esc(state.placement.readiness) + '</div><div class="metric-label">מוכנות לתרגול · לא ציון רשמי</div></article>' +
      '<article class="panel"><div class="metric">' + qCount + '</div><div class="metric-label">שאלות תרגול שנענו</div></article>' +
      '<article class="panel"><div class="metric">' + (accuracy === null ? '—' : accuracy + '%') + '</div><div class="metric-label">דיוק בתרגול</div></article>' +
      '<article class="panel"><div class="metric">' + masteredCount() + '/' + vocabTotal + '</div><div class="metric-label">מילים שסומנו כמשולטות</div></article>' +
      '<article class="panel"><div class="metric">' + dueWords().length + '</div><div class="metric-label">מילים שממתינות לחזרה</div></article>' +
      '<article class="panel wide recommendation"><h3>Your Next Best Action · הצעד הבא שלך</h3><p>' + esc(recommendation()) + '</p><button class="button primary" type="button" data-action="start-recommended-practice">לתרגל עכשיו: ' + esc(skillLabel(weak)) + '</button></article>' +
      '<article class="panel wide"><h3>ביצועים לפי מיומנות</h3><div class="level-list">' + skillsHtml + '</div><p class="muted small">כשעוד אין תרגולי המשך, המדדים נשענים על מבדק הרמה.</p></article>' +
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

  function targetDifficulty(skill) {
    var base = state.placement && state.placement.stats[skill] ? Math.min(5,state.placement.stats[skill].level) : 3;
    var recent = state.history.filter(function (entry) { return entry.skill === skill; }).slice(-5);
    if (recent.length >= 4) {
      var accuracy = recent.filter(function (entry) { return entry.correct; }).length / recent.length;
      if (accuracy >= .8) base++;
      else if (accuracy <= .4) base--;
    }
    return Math.max(1,Math.min(5,base));
  }

  function renderPractice() {
    var activeHtml = '';
    if (activePractice) activeHtml = practiceQuestionMarkup(activePractice.question);
    var dailySummary = vocabMode === 'daily' && state.dailyChallenge && state.dailyChallenge.answered.length >= state.dailyChallenge.ids.length ?
      '<div class="feedback correct">האתגר היומי הושלם: ' + state.dailyChallenge.answered.length + ' מילים תורגלו. אפשר לחזור עליו מחר.</div>' : '';
    root.innerHTML = '<div class="view-title"><div><h2>תרגול לפי מיומנות</h2><p>הקושי וההמלצה מתעדכנים לפי תשובות קודמות. כל השאלות מקוריות.</p></div></div>' +
      '<section class="panel"><div class="practice-tools"><label>תחום לתרגול <select id="practice-type">' +
      '<option value="mixed">תרגול מותאם · כל התחומים</option><option value="sentence">השלמת משפטים</option><option value="restatement">ניסוח מחדש</option><option value="reading">הבנת הנקרא</option><option value="grammar">דקדוק בהקשר</option><option value="wordFormation">יצירת מילים</option><option value="vocabulary">בוחן אוצר מילים</option></select></label>' +
      '<label>סוג בוחן מילים <select id="practice-vocab-mode"><option value="en-he">אנגלית לעברית</option><option value="he-en">עברית לאנגלית</option><option value="synonym">מילים נרדפות</option><option value="fill">השלמת מילה במשפט</option><option value="context">משמעות בהקשר</option><option value="mixed">אתגר משולב</option><option value="daily">אתגר יומי · 10 מילים</option></select></label>' +
      '<button class="button primary" type="button" data-action="next-practice">' + (activePractice ? 'שאלה חדשה' : 'התחלת תרגול') + '</button></div>' +
      (readingPassageId ? '<p class="notice">מתרגלים שאלות על הקטע שנבחר. כדי לחזור לכל השאלות בחרו תחום אחר בתפריט.</p>' : '') +
      '<p class="muted small">התחום המומלץ כרגע: ' + esc(skillLabel(getWeakSkill())) + ' · רמת קושי מותאמת: ' + esc(levelNames[targetDifficulty(getWeakSkill())] || 'בינונית') + '</p>' +
      (activeHtml || dailySummary || '<div class="empty-state">בחרו תחום והתחילו. התשובות והזמן לכל שאלה יישמרו בהיסטוריה האישית.</div>') + '</section>' +
      '<section class="panel"><h3>תרגול הבנת הנשמע · ניסיוני</h3><p>אין בקובץ הזה אודיו. הפעילות הבאה מבוססת על תמליל כתוב בלבד ואינה תרגול האזנה אמיתי.</p>' +
      (listeningOpen ? listeningMarkup() : '<button class="button secondary" type="button" data-action="open-listening">פתיחת פעילות תמליל</button>') + '</section>' +
      '<section class="panel"><h3>כתיבה · ניסיוני ולא חלק ממיומנויות המבדק</h3><p>הכתיבה נשמרת בדפדפן. המשוב כאן הוא בדיקות מבניות בסיסיות בלבד — הוא אינו בודק דקדוק כמו מורה או שירות AI.</p>' +
      '<label for="writing-draft">Write a short response: How can cities make public spaces more useful?</label><textarea id="writing-draft" class="write-box" dir="ltr" placeholder="Write 4–6 sentences in English…">' + esc(state.writingDraft || '') + '</textarea>' +
      '<div class="practice-tools"><button class="button secondary" type="button" data-action="analyze-writing">בדיקת מבנה בסיסית</button><span id="writing-feedback" class="muted small"></span></div></section>';
    document.getElementById('practice-type').value = practiceType;
    document.getElementById('practice-vocab-mode').value = vocabMode;
  }

  function practiceQuestionMarkup(q) {
    if (!q) return '';
    var passage = q.passage ? '<blockquote class="question-passage">' + esc(q.passage) + '</blockquote>' : '';
    var options = q.options.map(function (option,index) {
      var selected = activePractice.selected === index;
      var disabled = activePractice.answered ? ' disabled' : '';
      return '<li><button class="option-button" type="button" data-practice-answer="' + index + '" aria-pressed="' + selected + '"' + disabled + '><span class="option-letter">' + String.fromCharCode(65 + index) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
    var feedback = activePractice.answered ?
      '<p class="feedback ' + (activePractice.correct ? 'correct' : 'incorrect') + '">' +
      (activePractice.correct ? 'נכון. ' : 'תשובה נכונה: ' + esc(q.options[q.answer]) + '. ') + esc(q.explanation) + '</p>' : '';
    return '<article class="question-card practice-question">' + passage + '<p class="question-prompt english-text">' + esc(q.prompt) + '</p>' +
      '<ol class="options">' + options + '</ol>' + feedback +
      '<div class="question-actions">' + (activePractice.answered ? '<button class="button primary" type="button" data-action="next-practice">לשאלה הבאה</button>' :
      '<button class="button primary" type="button" data-action="submit-practice" ' + (activePractice.selected === null ? 'disabled' : '') + '>בדיקת תשובה</button>') + '</div></article>';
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
        return entry.type !== 'listening' && (practiceType === 'mixed' || entry.type === practiceType) &&
          (!readingPassageId || entry.passage === content.passages[readingPassageId]);
      });
      if (practiceType === 'mixed') {
        var weak = getWeakSkill();
        var weakPool = pool.filter(function (entry) { return entry.skill === weak; });
        if (weakPool.length) pool = weakPool;
      }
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
    renderPractice();
  }

  function submitPractice() {
    if (!activePractice || activePractice.answered || activePractice.selected === null) return;
    var q = activePractice.question;
    var correct = activePractice.selected === q.answer;
    activePractice.answered = true;
    activePractice.correct = correct;
    var elapsed = Date.now() - activePractice.startedAt;
    recordAnswer({
      id:q.id,
      skill:q.skill,
      type:q.type,
      difficulty:q.difficulty,
      correct:correct,
      selected:q.options[activePractice.selected],
      elapsed:elapsed,
      terms:q.terms || [],
      at:Date.now()
    });
    if (q.wordId) rateWord(q.wordId,correct ? 'known' : 'difficult');
    if (q.wordId && vocabMode === 'daily' && state.dailyChallenge) {
      if (state.dailyChallenge.answered.indexOf(q.wordId) === -1) state.dailyChallenge.answered.push(q.wordId);
      saveState();
    }
    renderPractice();
  }

  function recordAnswer(entry) {
    state.history.push(entry);
    if (state.history.length > 10000) state.history.splice(0,state.history.length - 10000);
    touchActivity();
    saveState();
  }

  function listeningMarkup() {
    var q = questionById('listen01');
    var options = q.options.map(function (option,index) {
      return '<li><button class="option-button" type="button" data-listening-answer="' + index + '" aria-pressed="' + (listeningChoice === index) + '"' + (listeningAnswered ? ' disabled' : '') + '><span class="option-letter">' + String.fromCharCode(65 + index) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
    }).join('');
    var feedback = listeningAnswered ? '<p class="feedback ' + (listeningChoice === q.answer ? 'correct' : 'incorrect') + '">' +
      (listeningChoice === q.answer ? 'נכון. ' : 'תשובה נכונה: ' + esc(q.options[q.answer]) + '. ') + esc(q.explanation) + '</p>' : '';
    return '<div class="question-card"><p class="tag">תמליל כתוב בלבד · אין אודיו</p><blockquote class="question-passage">' + esc(q.passage) + '</blockquote>' +
      '<p class="question-prompt english-text">' + esc(q.prompt) + '</p><ol class="options">' + options + '</ol>' + feedback +
      '<div class="question-actions"><button class="button primary" type="button" data-action="submit-listening" ' + (listeningAnswered || listeningChoice === null ? 'disabled' : '') + '>בדיקת תשובה</button></div></div>';
  }

  function analyzeWriting() {
    var field = document.getElementById('writing-draft');
    var feedback = document.getElementById('writing-feedback');
    if (!field || !feedback) return;
    state.writingDraft = field.value;
    var text = field.value.trim();
    var words = text ? text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || [] : [];
    var sentences = text ? text.split(/[.!?]+/).filter(function (part) { return part.trim(); }).length : 0;
    var connectors = ['however','therefore','although','because','moreover','for example','in addition'];
    var matchedConnectors = connectors.filter(function (word) { return new RegExp('\\b' + word.replace(/ /g,'\\s+') + '\\b','i').test(text); });
    var usedWords = content.words.filter(function (word) { return new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '\\b','i').test(text); });
    var notes = [];
    notes.push(words.length >= 35 ? 'יש תשובה מפותחת (' + words.length + ' מילים).' : 'נסו להרחיב את התשובה לכ־35 מילים לפחות; כרגע יש ' + words.length + '.');
    notes.push(sentences >= 3 ? 'יש כמה משפטים.' : 'נסו לכתוב לפחות 3 משפטים שלמים.');
    notes.push(matchedConnectors.length ? 'נמצא קישור בין רעיונות: ' + matchedConnectors.join(', ') + '.' : 'אפשר להוסיף connector כגון however או therefore.');
    notes.push(usedWords.length ? 'זוהו מילים מאוצר המילים: ' + usedWords.slice(0,5).map(function (word) { return word.word; }).join(', ') + '.' : 'לא זוהו עדיין מילים ממאגר אוצר המילים.');
    feedback.textContent = notes.join(' ');
    touchActivity();
    saveState();
  }

  function chooseSimulationQuestions(type, count, used) {
    var pool = content.questions.filter(function (question) {
      return question.type === type && used.indexOf(question.id) === -1;
    });
    pool.sort(function (a,b) {
      return Math.abs(a.difficulty - targetDifficulty(a.skill)) - Math.abs(b.difficulty - targetDifficulty(b.skill));
    });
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
      sections = [
        {title:'השלמת משפטים · פרק 1',type:'sentence',questionIds:chooseSimulationQuestions('sentence',4,used),duration:4 * 60},
        {title:'השלמת משפטים · פרק 2',type:'sentence',questionIds:chooseSimulationQuestions('sentence',4,used),duration:4 * 60},
        {title:'הבנת הנקרא',type:'reading',questionIds:chooseSimulationQuestions('reading',5,used),duration:15 * 60},
        {title:'ניסוח מחדש · פרק 1',type:'restatement',questionIds:chooseSimulationQuestions('restatement',3,used),duration:6 * 60},
        {title:'ניסוח מחדש · פרק 2',type:'restatement',questionIds:chooseSimulationQuestions('restatement',3,used),duration:6 * 60},
        {title:'השלמת משפטים · פרק 3',type:'sentence',questionIds:chooseSimulationQuestions('sentence',4,used),duration:4 * 60}
      ];
      if (numberOfSections === 7) {
        sections.push(experimentalSection(experiment,11 * 60));
      } else {
        sections.push(experimentalSection('listening',5.5 * 60));
        sections.push(experimentalSection('writing',5.5 * 60));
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
      numberOfSections:numberOfSections,
      experiment:experiment
    };
    state.activeSimulation = active;
    saveState();
    renderSimulation();
  }

  function experimentalSection(type,duration) {
    if (type === 'writing') {
      return {title:'פרק ניסיוני · כתיבה',type:'writing',questionIds:[],duration:duration};
    }
    return {title:'פרק ניסיוני · תמליל הבנת הנשמע',type:'listening',questionIds:['listen01'],duration:duration};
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
        '<p class="notice">הזמנים המוצגים הם הגדרות תרגול על בסיס המסגרת שבבקשתך, ולא הצהרה על זמן רשמי עדכני לכל פרק. מאל״ו מציין שהבחינה אורכת כ־50 דקות וכוללת 7–8 פרקים; המבנה עשוי להשתנות.</p>' +
        '<div class="simulation-tools"><label>מצב אימון<select id="sim-kind"><option value="full">סימולציה מלאה · 7 או 8 פרקים</option><option value="section">תרגול פרק יחיד</option></select></label>' +
        '<label id="sim-section-select" hidden>תחום הפרק היחיד<select id="sim-section-type"><option value="sentence">השלמת משפטים</option><option value="reading">הבנת הנקרא</option><option value="restatement">ניסוח מחדש</option></select></label>' +
          '<label>מצב זמן<select id="sim-mode"><option value="timed">מתוזמנת</option><option value="untimed">ללא הגבלת זמן</option></select></label>' +
        '<label id="sim-number-select">מספר פרקים בסימולציה<select id="sim-sections"><option value="7">7 פרקים</option><option value="8">8 פרקים</option></select></label>' +
        '<label id="sim-experiment-select">פרק ניסיוני (ב־7 פרקים)<select id="sim-experiment"><option value="writing">כתיבה ניסיונית</option><option value="listening">תמליל · לא אודיו</option></select></label>' +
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
      body = '<article class="question-card"><p class="tag">כתיבה ניסיונית · ללא ציון אוטומטי</p><p class="question-prompt">Write a short response: Should cities invest more in public libraries? Support your view with reasons.</p>' +
        '<textarea id="sim-writing" class="write-box" dir="ltr" placeholder="Write your response in English…">' + esc(active.writingDraft || '') + '</textarea>' +
        '<p class="muted small">הטיוטה נשמרת בתוך הסימולציה. אין כאן בדיקת דקדוק אוטומטית.</p></article>';
    } else if (section.type === 'listening') {
      var listen = questionById('listen01');
      body = '<article class="question-card"><p class="tag">ניסיוני · תמליל כתוב בלבד, לא האזנה</p><blockquote class="question-passage">' + esc(listen.passage) + '</blockquote>' +
        '<p class="question-prompt english-text">' + esc(listen.prompt) + '</p><ol class="options">' + simulationOptions(listen,active.answers[listen.id]) + '</ol></article>';
    } else {
      var qid = section.questionIds[active.questionIndex];
      var question = questionById(qid);
      body = question ? '<article class="question-card"><div class="question-meta"><span class="tag">' + esc(skillLabel(question.skill)) + '</span><span class="tag">שאלה ' + (active.questionIndex + 1) + ' מתוך ' + section.questionIds.length + '</span></div>' +
        (question.passage ? '<blockquote class="question-passage">' + esc(question.passage) + '</blockquote>' : '') +
        '<p class="question-prompt english-text">' + esc(question.prompt) + '</p><ol class="options">' + simulationOptions(question,active.answers[qid]) + '</ol></article>' :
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
      active.currentQuestionId = section.type === 'listening' ? 'listen01' : section.questionIds[active.questionIndex];
      active.currentQuestionStartedAt = Date.now();
    }
    if (active.mode === 'timed') {
      simTimer = setInterval(updateSimTimer,1000);
      updateSimTimer();
    }
  }

  function simulationOptions(question,selected) {
    return question.options.map(function (option,index) {
      return '<li><button class="option-button" type="button" data-sim-answer="' + index + '" aria-pressed="' + (selected === index) + '"><span class="option-letter">' + String.fromCharCode(65 + index) + '</span><span class="option-text" dir="auto">' + esc(option) + '</span></button></li>';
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
    var id = section.type === 'listening' ? 'listen01' : section.questionIds[active.questionIndex];
    if (section.type === 'writing') return;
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
    active.sectionIndex++;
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
    var result = {at:Date.now(),mode:active.mode,sections:active.sections.length,correct:0,total:0,bySkill:{},wrong:[],duration:Date.now() - active.startedAt,writing:active.writingDraft || ''};
    active.sections.forEach(function (section) {
      section.questionIds.forEach(function (id) {
        var q = questionById(id);
        if (!q) return;
        var selected = active.answers[id];
        var correct = selected === q.answer;
        result.total++;
        if (correct) result.correct++;
        result.bySkill[q.skill] = result.bySkill[q.skill] || {correct:0,total:0};
        result.bySkill[q.skill].total++;
        if (correct) result.bySkill[q.skill].correct++;
        else result.wrong.push({id:id,selected:selected,answer:q.answer});
        state.history.push({
          id:id,skill:q.skill,type:q.type,difficulty:q.difficulty,correct:correct,
          selected:selected === undefined ? null : q.options[selected],elapsed:active.questionElapsed[id] || 0,terms:q.terms || [],at:Date.now()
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
      return '<li>' + esc(skillLabel(q.skill)) + ': ' + esc(q.prompt) + '<br><span class="muted">תשובה: ' + esc(q.options[q.answer]) + '</span></li>';
    }).join('') || '<li>כל התשובות שנבדקו נכונות. יפה!</li>';
    root.innerHTML = '<div class="panel report-card"><p class="eyebrow">סיכום סימולציה · לא ציון רשמי</p><h2>' + result.correct + ' מתוך ' + result.total + ' תשובות נכונות</h2>' +
      '<p>דיוק: ' + percent(result.correct / Math.max(1,result.total)) + '% · משך כולל: ' + Math.round(result.duration / 60000) + ' דקות · ' + result.sections + ' פרקים.</p>' +
      '<h3>ביצועים לפי סוג שאלה</h3><ul class="result-list">' + bySkill + '</ul><h3>שאלות לחזרה</h3><ul class="result-list">' + wrong + '</ul>' +
      (result.writing ? '<h3>דוגמת כתיבה ניסיונית · ללא בדיקת דקדוק אוטומטית</h3><blockquote class="question-passage">' + esc(result.writing) + '</blockquote>' : '') +
      '<p><b>המלצה להמשך:</b> ' + esc(recommendation()) + '</p><button class="button primary" type="button" data-action="new-simulation">סימולציה נוספת</button></div>';
  }

  function planDays() {
    var weak = skillLabel(getWeakSkill());
    return [
      {title:'מיפוי והקמת שגרה',task:'בדקו את תוצאות מבדק הרמה, למדו 8 מילים וחזרו על טעויות.',minutes:25},
      {title:'יסודות אוצר מילים',task:'למדו 10 מילים חדשות ופתרו 6 שאלות השלמת משפטים.',minutes:30},
      {title:'השלמת משפטים',task:'פתרו 8 שאלות. סמנו connectors ומילות מפתח בכל משפט.',minutes:25},
      {title:'ניסוח מחדש',task:'פתרו 8 שאלות ניסוח מחדש והסבירו לעצמכם מה נשאר זהה במשמעות.',minutes:30},
      {title:'מילים בהקשר',task:'תרגלו 10 מילים, מילים נרדפות והשלמה בהקשר.',minutes:25},
      {title:'הבנת הנקרא',task:'קראו שני קטעים מקוריים וענו על שאלות עיקריות והסקה.',minutes:35},
      {title:'תרגול מתוזמן קצר',task:'בצעו פרק השלמת משפטים אחד ופרק ניסוח מחדש אחד עם שעון.',minutes:30},
      {title:'חיזוק אישי',task:'התמקדו ב' + weak + ' ונתחו כל טעות לפני המעבר לשאלה הבאה.',minutes:30},
      {title:'סימולציה מלאה',task:'בצעו סימולציה מתוזמנת ועיינו בדוח הביצועים.',minutes:50},
      {title:'ניתוח טעויות',task:'חזרו על השאלות השגויות ולמדו 8 מילים שהופיעו בהן.',minutes:25},
      {title:'תרגול מעורב',task:'פתרו שאלות מתחלפות בהשלמה, ניסוח מחדש והבנת הנקרא.',minutes:35},
      {title:'סימולציה נוספת',task:'בצעו סימולציה נוספת והשוו את הדיוק לפי מיומנות.',minutes:50},
      {title:'חזרה ממוקדת',task:'תרגלו את התחום החלש ביותר ובצעו חזרה על מילים שמועדן הגיע.',minutes:30},
      {title:'חזרה קלה לפני הבחינה',task:'חזרו על מילים מוכרות והסברים שסימנתם. אל תעמיסו חומר חדש.',minutes:20}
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
      return '<label class="plan-day"><input type="checkbox" data-plan-day="' + number + '" ' + (checked ? 'checked' : '') + '><span><h3>יום ' + number + ' · ' + esc(day.title) + '</h3><p>' + esc(day.task) + '</p></span><span class="tag">' + day.minutes + ' דק׳ · ' + formatDate(date) + '</span></label>';
    }).join('');
    root.innerHTML = '<div class="view-title"><div><h2>תוכנית הכנה ל־14 יום</h2><p>התוכנית מותאמת לתחום החלש ביותר שלך. אפשר לסמן כל יום כהושלם.</p></div><span class="pill">' + Math.round((completed / days.length) * 100) + '% הושלמו</span></div>' +
      '<div class="panel"><p>המלצת זמן: כ־20–50 דקות ביום, לפי הפעילות המתוכננת. אפשר לפצל את המשימות למקטעים קצרים.</p><div class="progress-track"><span style="width:' + Math.round((completed / days.length) * 100) + '%"></span></div><div class="plan-list">' + rows + '</div></div>';
  }

  function renderReading() {
    var titles = {p1:'Urban trees',p2:'Restoring wetlands',p3:'Historical sources',p4:'Sleep and routine',p5:'A community garden',p6:'A library of tools',p7:'Learning with recordings'};
    var passages = Object.keys(content.passages).map(function (id) {
      return '<details><summary dir="ltr">' + esc(titles[id] || id) + '</summary>' +
        '<p class="question-passage" lang="en">' + esc(content.passages[id]) + '</p>' +
        '<button class="button secondary" type="button" data-action="practice-reading" data-passage="' + esc(id) + '">לשאלות על הקטע</button></details>';
    }).join('');
    root.innerHTML = '<div class="view-title"><div><h2>טקסטים באנגלית</h2><p>קטעי קריאה מקוריים לתרגול, עם שאלות והסברים. בחרו קטע כדי לקרוא ולתרגל.</p></div></div>' +
      '<section class="reading-passages" aria-label="קטעי קריאה באנגלית">' + passages + '</section>';
  }

  function renderView(view) {
    currentView = view;
    document.querySelectorAll('#learning-nav [data-view]').forEach(function (button) {
      button.setAttribute('aria-current',button.dataset.view === view ? 'page' : 'false');
    });
    if (simTimer && view !== 'simulation') {
      accumulateSimulationQuestionTime();
      clearInterval(simTimer);
      simTimer = null;
    }
    if (view === 'dashboard') renderDashboard();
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
      var menu = target.closest('.account-menu');
      if (menu) menu.open = false;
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
    if (action === 'open-listening') {
      listeningOpen = true;
      listeningChoice = null;
      listeningAnswered = false;
      listeningStartedAt = Date.now();
      return renderPractice();
    }
    if (action === 'submit-listening') {
      if (listeningChoice === null || listeningAnswered) return;
      var listenQ = questionById('listen01');
      listeningAnswered = true;
      recordAnswer({
        id:listenQ.id,skill:listenQ.skill,type:listenQ.type,difficulty:listenQ.difficulty,
        correct:listeningChoice === listenQ.answer,selected:listenQ.options[listeningChoice],
        elapsed:Math.max(0,Date.now() - listeningStartedAt),terms:listenQ.terms,at:Date.now()
      });
      return renderPractice();
    }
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
  document.getElementById('test-next').addEventListener('click',submitPlacementAnswer);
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
    if (target.hasAttribute('data-answer')) {
      if (state.placementSession && !state.placementSession.answers[state.placementSession.currentQuestionId]) {
        activePlacementChoice = Number(target.dataset.answer);
        document.querySelectorAll('#test-question [data-answer]').forEach(function (button) {
          button.setAttribute('aria-pressed',String(button === target));
        });
        document.getElementById('test-next').disabled = false;
      }
      return;
    }
    if (target.hasAttribute('data-practice-answer') && activePractice && !activePractice.answered) {
      activePractice.selected = Number(target.dataset.practiceAnswer);
      renderPractice();
      return;
    }
    if (target.hasAttribute('data-listening-answer') && !listeningAnswered) {
      listeningChoice = Number(target.dataset.listeningAnswer);
      renderPractice();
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
      saveState();
      return;
    }
    if (field.id === 'sim-writing' && state.activeSimulation) {
      state.activeSimulation.writingDraft = field.value;
      saveState();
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
      document.getElementById('sim-experiment-select').hidden = !isFull || document.getElementById('sim-sections').value === '8';
    } else if (field.id === 'sim-sections') {
      document.getElementById('sim-experiment-select').hidden = field.value === '8' || document.getElementById('sim-kind').value === 'section';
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
