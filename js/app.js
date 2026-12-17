(function() {
  const STORAGE_KEY = 'computer_explorer_state_v1';
  const LESSONS = window.EXPLORER_LESSONS || [];
  const CHAPTERS = window.EXPLORER_CHAPTERS || [];
  const QUIZZES = window.EXPLORER_QUIZZES || {};
  const COMPARE = window.EXPLORER_COMPARE || [];
  const MISTAKES = window.EXPLORER_MISTAKES || [];

  const defaultState = {
    completed: [],
    bookmarks: [],
    lastLessonId: LESSONS[0] ? LESSONS[0].id : 'c01',
    lastStepIndex: 0,
    quizScores: {},
    masteredCards: [],
    theme: 'dark',
    canvasMode: 'diagram'
  };

  let state = loadState();
  let currentFilter = 'all';
  let sidebarQuery = '';
  let collapsedChapters = new Set((CHAPTERS || []).map((c) => c.id));
  let playTimer = null;
  let playSpeed = 1;
  let activeLab = 'buyer';
  let activeQuizCh = 'ch1';
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let fcIndex = 0;
  let fcFlipped = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
    updateGlobalProgress();
  }

  function getLesson(id) {
    return LESSONS.find((l) => l.id === id) || LESSONS[0];
  }

  function getFilteredLessons() {
    const q = sidebarQuery.trim().toLowerCase();
    return LESSONS.filter((l) => {
      if (currentFilter === 'hardware' && !l.isHardware) return false;
      if (currentFilter === 'unread' && state.completed.includes(l.id)) return false;
      if (currentFilter === 'bookmarked' && !state.bookmarks.includes(l.id)) return false;
      if (q) {
        const hay = (l.title + ' ' + l.en + ' ' + l.summary).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateGlobalProgress() {
    const total = LESSONS.length;
    const done = state.completed.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const pt = document.getElementById('progressText');
    const pp = document.getElementById('progressPct');
    const pb = document.getElementById('progressBarFill');
    if (pt) pt.textContent = `${done} از ${total}`;
    if (pp) pp.textContent = `${pct}%`;
    if (pb) pb.style.width = `${pct}%`;

    const resumeBtn = document.getElementById('resumeBannerBtn');
    const resumeTarget = document.getElementById('resumeTargetText');
    const cur = getLesson(state.lastLessonId);
    const codeEl = document.getElementById('resumeCodeText');
    if (codeEl && cur) {
      codeEl.textContent = `CE-${String(cur.num).padStart(2, '0')}-${state.lastStepIndex + 1}`;
    }
    if (resumeBtn && resumeTarget && cur) {
      if (done > 0 || state.lastStepIndex > 0 || cur.id !== LESSONS[0].id) {
        resumeBtn.classList.remove('hidden');
        resumeTarget.textContent = `${cur.title} (گام ${state.lastStepIndex + 1})`;
      } else {
        resumeBtn.classList.add('hidden');
      }
    }
  }

  function openSidebar() {
    document.getElementById('lessonSidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').classList.remove('hidden');
  }
  function closeSidebar() {
    document.getElementById('lessonSidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.add('hidden');
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function renderSidebar() {
    const tree = document.getElementById('chapterTree');
    if (!tree) return;
    const filtered = getFilteredLessons();
    const byChap = {};
    filtered.forEach((l) => {
      if (!byChap[l.chapter]) byChap[l.chapter] = [];
      byChap[l.chapter].push(l);
    });

    tree.innerHTML = CHAPTERS.map((ch) => {
      const items = byChap[ch.id] || [];
      if (items.length === 0) return '';
      const allInChap = LESSONS.filter((l) => l.chapter === ch.id);
      const doneCount = allInChap.filter((l) => state.completed.includes(l.id)).length;
      const isCollapsed = collapsedChapters.has(ch.id) && !sidebarQuery;
      return `<div class="chapter-group ${isCollapsed ? 'collapsed' : ''}" data-ch="${ch.id}">
        <button class="chapter-btn" type="button">
          <span>${ch.title}</span>
          <span class="chapter-meta">${doneCount}/${allInChap.length}</span>
        </button>
        <div class="chapter-items">
          ${items.map((l) => {
            const isAct = l.id === state.lastLessonId;
            const isDone = state.completed.includes(l.id);
            const isStar = state.bookmarks.includes(l.id);
            return `<button class="lesson-item ${isAct ? 'active' : ''}" data-id="${l.id}" type="button">
              <span class="lesson-item-title">${l.num}. ${l.title}</span>
              <span class="lesson-item-icons">
                ${l.isHardware ? '<span title="سخت‌افزار">🔧</span>' : ''}
                ${isStar ? '<span class="star-badge">★</span>' : ''}
                ${isDone ? '<span class="done-badge">✓</span>' : ''}
              </span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    }).join('') || `<div style="padding:16px;text-align:center;color:var(--text-dim);font-size:0.85rem">موردی با این فیلتر پیدا نشد.</div>`;

    tree.querySelectorAll('.chapter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.closest('.chapter-group').dataset.ch;
        if (collapsedChapters.has(ch)) collapsedChapters.delete(ch);
        else collapsedChapters.add(ch);
        renderSidebar();
      });
    });

    tree.querySelectorAll('.lesson-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectLesson(btn.dataset.id, 0);
        closeSidebar();
      });
    });
  }

  function selectLesson(id, stepIdx = 0) {
    stopPlayback();
    const lesson = getLesson(id);
    if (!lesson) return;
    state.lastLessonId = lesson.id;
    state.lastStepIndex = Math.max(0, Math.min(stepIdx, lesson.steps.length - 1));
    collapsedChapters.delete(lesson.chapter);
    if (!lesson.isHardware && state.canvasMode === 'photo') {
      state.canvasMode = 'diagram';
    }
    saveState();
    renderExplorer();
    renderSidebar();
    const activeEl = document.querySelector('.lesson-item.active');
    if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
  }

  function renderExplorer() {
    const lesson = getLesson(state.lastLessonId);
    if (!lesson) return;
    const stepIdx = Math.max(0, Math.min(state.lastStepIndex, lesson.steps.length - 1));
    state.lastStepIndex = stepIdx;
    const step = lesson.steps[stepIdx];
    const chap = CHAPTERS.find((c) => c.id === lesson.chapter);

    // Header & badges
    document.getElementById('lessonChapterBadge').textContent = chap ? chap.short : lesson.chapter;
    document.getElementById('lessonNumberBadge').textContent = `#${String(lesson.num).padStart(2, '0')} / ${LESSONS.length}`;
    document.getElementById('lessonTypeBadge').textContent = lesson.isHardware ? '🔧 سخت‌افزار + تصویر' : '💡 مفهوم و نرم‌افزار';

    // Photo vs Diagram switch
    const photoBtn = document.getElementById('photoTabBtn');
    const diagBox = document.getElementById('svgDiagramContainer');
    const photoBox = document.getElementById('hardwarePhotoContainer');
    if (lesson.isHardware && lesson.photo) {
      photoBtn.classList.remove('hidden');
      document.getElementById('hardwarePhotoImg').src = lesson.photo;
      document.getElementById('hardwarePhotoCaption').textContent = lesson.photoCaption || lesson.title;
    } else {
      photoBtn.classList.add('hidden');
      state.canvasMode = 'diagram';
    }

    document.querySelectorAll('.cv-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.canvasMode === state.canvasMode);
    });
    if (state.canvasMode === 'photo' && lesson.isHardware && lesson.photo) {
      diagBox.classList.add('hidden');
      photoBox.classList.remove('hidden');
    } else {
      photoBox.classList.add('hidden');
      diagBox.classList.remove('hidden');
      diagBox.innerHTML = window.renderLessonDiagram(lesson, stepIdx);
    }

    // Step dots
    const dotsEl = document.getElementById('stepDots');
    dotsEl.innerHTML = lesson.steps.map((_, i) => {
      const cls = i === stepIdx ? 'active' : i < stepIdx ? 'done' : '';
      return `<button class="step-dot ${cls}" data-step="${i}" title="گام ${i + 1}"></button>`;
    }).join('');
    dotsEl.querySelectorAll('.step-dot').forEach((d) => {
      d.addEventListener('click', () => {
        stopPlayback();
        state.lastStepIndex = parseInt(d.dataset.step, 10);
        saveState();
        renderExplorer();
      });
    });

    // Text Info Card
    document.getElementById('lessonTitle').textContent = lesson.title;
    document.getElementById('lessonEnTitle').textContent = lesson.en;
    document.getElementById('lessonSummary').textContent = lesson.summary;

    const bmBtn = document.getElementById('bookmarkBtn');
    const isBm = state.bookmarks.includes(lesson.id);
    bmBtn.classList.toggle('is-bookmarked', isBm);
    bmBtn.textContent = isBm ? '★ نشان‌شده' : '☆ نشان';

    const cpBtn = document.getElementById('completeBtn');
    const isDone = state.completed.includes(lesson.id);
    cpBtn.classList.toggle('is-completed', isDone);
    cpBtn.textContent = isDone ? '✓ تکمیل‌شده' : '✓ تکمیل درس';

    document.getElementById('activeStepCounter').textContent = `گام ${stepIdx + 1} از ${lesson.steps.length}`;
    document.getElementById('activeStepTag').textContent = step.tag;
    document.getElementById('activeStepTitle').textContent = step.title;
    document.getElementById('activeStepDesc').textContent = step.desc;
    document.getElementById('activeStepExample').textContent = step.example;

    const altBox = document.getElementById('modernAltBox');
    if (lesson.modernAlt) {
      altBox.classList.remove('hidden');
      document.getElementById('modernAltText').textContent = lesson.modernAlt;
    } else {
      altBox.classList.add('hidden');
    }

    // Prev / Next lesson buttons
    const curIndex = LESSONS.findIndex((l) => l.id === lesson.id);
    document.getElementById('prevLessonBtn').disabled = curIndex <= 0;
    document.getElementById('nextLessonBtn').disabled = curIndex >= LESSONS.length - 1;

    // Bottom Flow Table
    const tbody = document.getElementById('flowTableBody');
    tbody.innerHTML = lesson.steps.map((s, i) => {
      const cls = i === stepIdx ? 'is-active' : i < stepIdx ? 'is-done' : '';
      return `<tr class="flow-row ${cls}" data-step="${i}">
        <td class="mono">${i + 1}</td>
        <td>${s.phase}</td>
        <td>${s.src}</td>
        <td>${s.dst}</td>
        <td class="mono" style="font-size:0.76rem">${s.channel}</td>
        <td><strong>${s.action}</strong></td>
        <td>${s.state}</td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('.flow-row').forEach((tr) => {
      tr.addEventListener('click', () => {
        stopPlayback();
        state.lastStepIndex = parseInt(tr.dataset.step, 10);
        saveState();
        renderExplorer();
      });
    });
  }

  // Playback Controls
  function startPlayback() {
    if (playTimer) return;
    document.getElementById('playPauseIcon').textContent = '⏸';
    document.getElementById('playPauseLabel').textContent = 'توقف';
    const interval = Math.round(2300 / playSpeed);
    playTimer = setInterval(() => {
      const lesson = getLesson(state.lastLessonId);
      if (state.lastStepIndex < lesson.steps.length - 1) {
        state.lastStepIndex += 1;
        saveState();
        renderExplorer();
      } else {
        // Auto-mark lesson completed when playback reaches final step
        if (!state.completed.includes(lesson.id)) {
          state.completed.push(lesson.id);
          saveState();
          renderSidebar();
          renderExplorer();
        }
        stopPlayback();
      }
    }, interval);
  }

  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const icon = document.getElementById('playPauseIcon');
    const lbl = document.getElementById('playPauseLabel');
    if (icon) icon.textContent = '▶';
    if (lbl) lbl.textContent = 'پخش';
  }

  function togglePlayback() {
    if (playTimer) stopPlayback();
    else {
      const lesson = getLesson(state.lastLessonId);
      if (state.lastStepIndex >= lesson.steps.length - 1) {
        state.lastStepIndex = 0;
        saveState();
        renderExplorer();
      }
      startPlayback();
    }
  }

  function stepNext() {
    stopPlayback();
    const lesson = getLesson(state.lastLessonId);
    if (state.lastStepIndex < lesson.steps.length - 1) {
      state.lastStepIndex += 1;
      saveState();
      renderExplorer();
      if (state.lastStepIndex === lesson.steps.length - 1 && !state.completed.includes(lesson.id)) {
        state.completed.push(lesson.id);
        saveState();
        renderSidebar();
        renderExplorer();
      }
    }
  }

  function stepPrev() {
    stopPlayback();
    if (state.lastStepIndex > 0) {
      state.lastStepIndex -= 1;
      saveState();
      renderExplorer();
    }
  }

  function switchView(viewName) {
    stopPlayback();
    document.querySelectorAll('.mode-tab').forEach((t) => t.classList.toggle('active', t.dataset.view === viewName));
    document.querySelectorAll('.view-section').forEach((s) => s.classList.toggle('active', s.id === `view-${viewName}`));
    if (viewName === 'labs') window.renderLab(activeLab, document.getElementById('labStage'));
    if (viewName === 'compare') renderCompare();
    if (viewName === 'quiz') renderQuizView();
    if (viewName === 'cheatsheet') renderCheatSheet();
  }

  function renderCompare() {
    const grid = document.getElementById('compareGrid');
    grid.innerHTML = COMPARE.map((c) => `
      <div class="compare-card">
        <div class="compare-head">
          <span>${c.title}</span>
          <span class="badge badge-accent">${c.left} vs ${c.right}</span>
        </div>
        <div class="compare-body">
          <div class="compare-row" style="font-weight:700;color:var(--accent)">
            <div>معیار</div><div>${c.left}</div><div>${c.right}</div>
          </div>
          ${c.rows.map((r) => `
            <div class="compare-row">
              <div class="compare-attr">${r.attr}</div>
              <div>${r.l}</div>
              <div>${r.r}</div>
            </div>`).join('')}
        </div>
      </div>`).join('');
  }

  function renderQuizView() {
    const chBox = document.getElementById('quizPanel');
    const questions = QUIZZES[activeQuizCh] || [];
    const chapCards = CHAPTERS.map((ch) => {
      const saved = state.quizScores[ch.id];
      const badge = saved ? `بهترین امتیاز: ${saved.best}/${saved.total}` : 'هنوز آزمون نداده‌اید';
      return `<button class="quiz-ch-card ${activeQuizCh === ch.id ? 'active' : ''}" data-qch="${ch.id}">
        <div style="font-weight:700;font-size:0.86rem;margin-bottom:4px">${ch.title}</div>
        <div style="font-size:0.75rem;color:var(--emerald)">${badge}</div>
      </button>`;
    }).join('');

    let bodyHtml = '';
    if (quizIndex >= questions.length) {
      const prevBest = (state.quizScores[activeQuizCh] && state.quizScores[activeQuizCh].best) || 0;
      const best = Math.max(prevBest, quizScore);
      state.quizScores[activeQuizCh] = { best, total: questions.length, last: quizScore };
      saveState();
      bodyHtml = `<div class="quiz-question-box" style="text-align:center">
        <h3>🎉 پایان آزمون فصل!</h3>
        <p style="font-size:1.15rem">امتیاز شما: <strong style="color:var(--emerald)">${quizScore} از ${questions.length}</strong></p>
        <button id="retryQuizBtn" class="t-btn t-btn-primary">تکرار آزمون</button>
      </div>`;
    } else {
      const q = questions[quizIndex];
      bodyHtml = `<div class="quiz-question-box">
        <div style="display:flex;justify-content:space-between;color:var(--text-dim);font-size:0.82rem;margin-bottom:8px">
          <span>سؤال ${quizIndex + 1} از ${questions.length}</span>
          <span>امتیاز فعلی: ${quizScore}</span>
        </div>
        <h3 style="margin:0 0 10px">${q.q}</h3>
        <div class="quiz-options">
          ${q.opts.map((opt, idx) => `<button class="quiz-opt" data-idx="${idx}">${opt}</button>`).join('')}
        </div>
        <div id="quizFeedback" class="hidden" style="margin-top:10px;padding:10px;border-radius:8px;background:var(--bg-soft);font-size:0.86rem"></div>
        <button id="quizNextBtn" class="t-btn t-btn-primary hidden" style="margin-top:12px">سؤال بعدی ←</button>
      </div>`;
    }

    chBox.innerHTML = `<div class="quiz-chapters">${chapCards}</div>${bodyHtml}`;

    chBox.querySelectorAll('.quiz-ch-card').forEach((b) => {
      b.addEventListener('click', () => {
        activeQuizCh = b.dataset.qch;
        quizIndex = 0; quizScore = 0; quizAnswered = false;
        renderQuizView();
      });
    });

    const retry = chBox.querySelector('#retryQuizBtn');
    if (retry) retry.addEventListener('click', () => { quizIndex = 0; quizScore = 0; quizAnswered = false; renderQuizView(); });

    chBox.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const picked = parseInt(btn.dataset.idx, 10);
        const q = questions[quizIndex];
        chBox.querySelectorAll('.quiz-opt').forEach((o, idx) => {
          o.disabled = true;
          if (idx === q.ans) o.classList.add('correct');
          else if (idx === picked) o.classList.add('wrong');
        });
        if (picked === q.ans) quizScore += 1;
        const fb = chBox.querySelector('#quizFeedback');
        fb.classList.remove('hidden');
        fb.innerHTML = `${picked === q.ans ? '✅ آفرین! درست است.' : '❌ پاسخ نادرست بود.'} <strong>توضیح:</strong> ${q.exp}`;
        chBox.querySelector('#quizNextBtn').classList.remove('hidden');
      });
    });

    const nextQ = chBox.querySelector('#quizNextBtn');
    if (nextQ) nextQ.addEventListener('click', () => { quizIndex += 1; quizAnswered = false; renderQuizView(); });

    renderFlashcards();
  }

  function renderFlashcards() {
    const fcPanel = document.getElementById('flashcardsPanel');
    const card = LESSONS[fcIndex] || LESSONS[0];
    const isMastered = state.masteredCards.includes(card.id);
    fcPanel.innerHTML = `
      <div class="flashcard-wrap">
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--text-muted)">
          <span>کارت ${fcIndex + 1} از ${LESSONS.length}</span>
          <span>مسلط‌شده: <strong style="color:var(--emerald)">${state.masteredCards.length}</strong> کارت</span>
        </div>
        <div id="fcBox" class="flashcard">
          ${!fcFlipped ? `
            <span class="badge badge-accent" style="margin-bottom:10px">روی کارت · کلیک کنید تا پاسخ را ببینید</span>
            <h2 style="margin:0 0 6px">${card.title}</h2>
            <div class="mono" style="color:var(--accent);font-size:0.9rem">${card.en}</div>
          ` : `
            <span class="badge badge-soft" style="margin-bottom:10px">پشت کارت · تعریف و مثال</span>
            <p style="margin:0 0 10px;font-size:0.95rem">${card.summary}</p>
            <div style="font-size:0.83rem;color:var(--emerald)">🎯 ${card.steps[0].example}</div>
          `}
        </div>
        <div class="flashcard-controls">
          <button id="fcPrevBtn" class="t-btn">قبلی</button>
          <button id="fcFlipBtn" class="t-btn t-btn-primary">چرخاندن کارت</button>
          <button id="fcMasterBtn" class="t-btn">${isMastered ? '✓ بلدم (ثبت‌شده)' : '✓ این مفهوم را بلدم'}</button>
          <button id="fcNextBtn" class="t-btn">بعدی</button>
        </div>
      </div>`;

    const flip = () => { fcFlipped = !fcFlipped; renderFlashcards(); };
    fcPanel.querySelector('#fcBox').addEventListener('click', flip);
    fcPanel.querySelector('#fcFlipBtn').addEventListener('click', flip);
    fcPanel.querySelector('#fcPrevBtn').addEventListener('click', () => { fcIndex = (fcIndex - 1 + LESSONS.length) % LESSONS.length; fcFlipped = false; renderFlashcards(); });
    fcPanel.querySelector('#fcNextBtn').addEventListener('click', () => { fcIndex = (fcIndex + 1) % LESSONS.length; fcFlipped = false; renderFlashcards(); });
    fcPanel.querySelector('#fcMasterBtn').addEventListener('click', () => {
      if (state.masteredCards.includes(card.id)) state.masteredCards = state.masteredCards.filter((x) => x !== card.id);
      else state.masteredCards.push(card.id);
      saveState();
      renderFlashcards();
    });
  }

  function renderCheatSheet() {
    const el = document.getElementById('cheatSheetContent');
    const mistakesHtml = `
      <div class="mistakes-box">
        <h3 style="margin:0 0 10px;color:var(--rose)">⚠️ ۶ اشتباه رایج کاربران (حتماً به خاطر بسپارید)</h3>
        <div class="cheat-list">
          ${MISTAKES.map((m) => `<div class="cheat-item">
            <div style="color:var(--rose);font-weight:700">✗ اشتباه: ${m.wrong}</div>
            <div style="margin-top:4px">✓ درست: ${m.right}</div>
          </div>`).join('')}
        </div>
      </div>`;

    const chaptersHtml = CHAPTERS.map((ch) => {
      const items = LESSONS.filter((l) => l.chapter === ch.id);
      return `<div class="cheat-chapter-card">
        <h3>${ch.title}</h3>
        <div class="cheat-list">
          ${items.map((l) => `<div class="cheat-item">
            <div><strong>${l.num}. ${l.title}</strong> <span class="en">(${l.en})</span></div>
            <div style="color:var(--text-muted);margin-top:3px">${l.summary}</div>
          </div>`).join('')}
        </div>
      </div>`;
    }).join('');

    el.innerHTML = mistakesHtml + chaptersHtml;
  }

  // Search Modal
  function openSearchModal() {
    const m = document.getElementById('searchModal');
    m.classList.remove('hidden');
    const inp = document.getElementById('globalSearchInput');
    inp.value = '';
    renderGlobalSearch('');
    setTimeout(() => inp.focus(), 20);
  }

  function renderGlobalSearch(query) {
    const q = query.trim().toLowerCase();
    const res = LESSONS.filter((l) => !q || (l.title + ' ' + l.en + ' ' + l.summary).toLowerCase().includes(q)).slice(0, 18);
    const box = document.getElementById('globalSearchResults');
    box.innerHTML = res.map((l) => `
      <button class="search-res-item" data-id="${l.id}">
        <span><strong>${l.num}. ${l.title}</strong></span>
        <span class="mono" style="font-size:0.75rem;color:var(--accent)">${l.en}</span>
      </button>`).join('') || `<div style="padding:14px;color:var(--text-dim);text-align:center">مفهومی پیدا نشد</div>`;
    box.querySelectorAll('.search-res-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('searchModal').classList.add('hidden');
        switchView('explorer');
        selectLesson(btn.dataset.id, 0);
      });
    });
  }

  function initEvents() {
    // Mode Tabs
    document.querySelectorAll('.mode-tab').forEach((t) => {
      t.addEventListener('click', () => switchView(t.dataset.view));
    });
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('explorer'));

    // Sidebar Drawer Toggle (closed by default)
    document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
      if (document.getElementById('lessonSidebar').classList.contains('open')) closeSidebar();
      else openSidebar();
    });
    document.getElementById('sidebarCloseBtn').addEventListener('click', closeSidebar);
    document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebar);
    document.getElementById('openDrawerInlineBtn').addEventListener('click', openSidebar);

    // Main-page Resume Code & Reset Progress
    const copyResumeBtn = document.getElementById('copyResumeCodeBtn');
    copyResumeBtn.addEventListener('click', () => {
      const code = document.getElementById('resumeCodeText').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code);
      }
      const prev = copyResumeBtn.textContent;
      copyResumeBtn.textContent = '✓ کپی شد';
      setTimeout(() => { copyResumeBtn.textContent = prev; }, 1600);
    });
    document.getElementById('loadResumeCodeBtn').addEventListener('click', () => {
      document.getElementById('resumeCodeError').textContent = '';
      document.getElementById('resumeCodeInput').value = '';
      document.getElementById('resumeCodeModal').classList.remove('hidden');
      setTimeout(() => document.getElementById('resumeCodeInput').focus(), 20);
    });
    document.getElementById('closeResumeCodeModalBtn').addEventListener('click', () => {
      document.getElementById('resumeCodeModal').classList.add('hidden');
    });
    document.getElementById('resumeCodeModal').addEventListener('click', (e) => {
      if (e.target.id === 'resumeCodeModal') e.target.classList.add('hidden');
    });
    document.getElementById('applyResumeCodeBtn').addEventListener('click', () => {
      const raw = document.getElementById('resumeCodeInput').value.trim().toUpperCase();
      const m = raw.match(/^CE-(\d+)-(\d+)$/);
      if (!m) {
        document.getElementById('resumeCodeError').textContent = 'فرمت کد صحیح نیست؛ مثال معتبر: CE-05-2';
        return;
      }
      const num = parseInt(m[1], 10);
      const stepNum = parseInt(m[2], 10);
      const target = LESSONS.find((l) => l.num === num);
      if (!target) {
        document.getElementById('resumeCodeError').textContent = `درس شماره ${num} پیدا نشد (باید بین ۱ تا ${LESSONS.length} باشد).`;
        return;
      }
      document.getElementById('resumeCodeModal').classList.add('hidden');
      switchView('explorer');
      selectLesson(target.id, Math.max(0, stepNum - 1));
    });
    document.getElementById('homeResetProgressBtn').addEventListener('click', () => {
      if (confirm('آیا مطمئن هستید تمام پیشرفت، نشان‌ها و امتیازهای ذخیره‌شده پاک شوند؟')) {
        state = { ...defaultState, theme: state.theme };
        collapsedChapters = new Set(CHAPTERS.map((c) => c.id));
        saveState();
        selectLesson(LESSONS[0].id, 0);
      }
    });

    // Filters & Sidebar Search
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        currentFilter = chip.dataset.filter;
        renderSidebar();
      });
    });
    document.getElementById('sidebarSearchInput').addEventListener('input', (e) => {
      sidebarQuery = e.target.value;
      renderSidebar();
    });

    // Canvas mode toggle
    document.querySelectorAll('.cv-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.canvasMode = btn.dataset.canvasMode;
        saveState();
        renderExplorer();
      });
    });

    // Transport controls
    document.getElementById('playPauseBtn').addEventListener('click', togglePlayback);
    document.getElementById('nextStepBtn').addEventListener('click', stepNext);
    document.getElementById('prevStepBtn').addEventListener('click', stepPrev);
    document.getElementById('resetStepBtn').addEventListener('click', () => {
      stopPlayback();
      state.lastStepIndex = 0;
      saveState();
      renderExplorer();
    });

    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        playSpeed = parseFloat(btn.dataset.speed);
        document.querySelectorAll('.speed-btn').forEach((b) => b.classList.toggle('active', b === btn));
        if (playTimer) { stopPlayback(); startPlayback(); }
      });
    });

    // Bookmark & Complete
    document.getElementById('bookmarkBtn').addEventListener('click', () => {
      const id = state.lastLessonId;
      if (state.bookmarks.includes(id)) state.bookmarks = state.bookmarks.filter((x) => x !== id);
      else state.bookmarks.push(id);
      saveState();
      renderSidebar();
      renderExplorer();
    });

    document.getElementById('completeBtn').addEventListener('click', () => {
      const id = state.lastLessonId;
      if (state.completed.includes(id)) state.completed = state.completed.filter((x) => x !== id);
      else state.completed.push(id);
      saveState();
      renderSidebar();
      renderExplorer();
    });

    // Prev / Next Lesson
    document.getElementById('prevLessonBtn').addEventListener('click', () => {
      const idx = LESSONS.findIndex((l) => l.id === state.lastLessonId);
      if (idx > 0) selectLesson(LESSONS[idx - 1].id, 0);
    });
    document.getElementById('nextLessonBtn').addEventListener('click', () => {
      const idx = LESSONS.findIndex((l) => l.id === state.lastLessonId);
      if (idx < LESSONS.length - 1) selectLesson(LESSONS[idx + 1].id, 0);
    });

    // Resume Banner
    document.getElementById('resumeBannerBtn').addEventListener('click', () => {
      switchView('explorer');
      selectLesson(state.lastLessonId, state.lastStepIndex);
    });

    // Labs tabs
    document.querySelectorAll('.lab-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeLab = tab.dataset.lab;
        document.querySelectorAll('.lab-tab').forEach((t) => t.classList.toggle('active', t === tab));
        window.renderLab(activeLab, document.getElementById('labStage'));
      });
    });

    // Quiz/Flashcard switcher
    document.querySelectorAll('.qf-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.qf-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const mode = btn.dataset.qf;
        document.getElementById('quizPanel').classList.toggle('hidden', mode !== 'quiz');
        document.getElementById('flashcardsPanel').classList.toggle('hidden', mode !== 'flashcards');
      });
    });

    // Cheat Sheet actions
    document.getElementById('printCheatBtn').addEventListener('click', () => window.print());
    document.getElementById('exportProgressBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'computer-explorer-progress.json';
      a.click();
    });
    document.getElementById('resetProgressBtn').addEventListener('click', () => {
      if (confirm('آیا مطمئن هستید تمام پیشرفت، نشان‌ها و امتیازهای ذخیره‌شده پاک شوند؟')) {
        state = { ...defaultState, theme: state.theme };
        saveState();
        selectLesson(LESSONS[0].id, 0);
        renderCheatSheet();
      }
    });

    // Theme & Modals
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      saveState();
    });
    document.getElementById('searchTriggerBtn').addEventListener('click', openSearchModal);
    document.getElementById('globalSearchInput').addEventListener('input', (e) => renderGlobalSearch(e.target.value));
    document.getElementById('searchModal').addEventListener('click', (e) => {
      if (e.target.id === 'searchModal') e.target.classList.add('hidden');
    });
    document.getElementById('shortcutsBtn').addEventListener('click', () => document.getElementById('shortcutsModal').classList.remove('hidden'));
    document.getElementById('closeShortcutsBtn').addEventListener('click', () => document.getElementById('shortcutsModal').classList.add('hidden'));
    document.getElementById('shortcutsModal').addEventListener('click', (e) => {
      if (e.target.id === 'shortcutsModal') e.target.classList.add('hidden');
    });

    // Links Copy Modal
    const authorLinks = [
      { label: 'کانال هوش مصنوعی برای همه (ایتا)', url: 'https://eitaa.com/ai4you_ir' },
      { label: 'کانال هوش مصنوعی برای همه (تلگرام)', url: 'https://t.me/AI4You_IR' },
      { label: 'گیت‌هاب (najibian)', url: 'https://github.com/najibian' },
      { label: 'تلگرام (@A_Najibian)', url: 'https://T.me/A_Najibian' },
      { label: 'ایتا (@A_Najibian)', url: 'https://eitaa.com/A_Najibian' },
      { label: 'لینکدین (asef-najibian)', url: 'https://ir.linkedin.com/in/asef-najibian' }
    ];
    const copyText = (text, msgEl) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          msgEl.textContent = '✓ در کلیپ‌بورد کپی شد!';
          setTimeout(() => { msgEl.textContent = ''; }, 2000);
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        msgEl.textContent = '✓ کپی شد!';
        setTimeout(() => { msgEl.textContent = ''; }, 2000);
      }
    };
    document.getElementById('showLinksModalBtn').addEventListener('click', () => {
      const modal = document.getElementById('linksModal');
      const listEl = document.getElementById('linksCopyList');
      const fb = document.getElementById('copyFeedbackMsg');
      fb.textContent = '';
      listEl.innerHTML = authorLinks.map((item, idx) => `
        <div class="link-copy-row">
          <div class="link-copy-meta">
            <strong>${item.label}</strong>
            <span class="link-copy-url">${item.url}</span>
          </div>
          <button type="button" class="t-btn copy-one-btn" data-idx="${idx}">کپی</button>
        </div>`).join('');
      listEl.querySelectorAll('.copy-one-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          copyText(authorLinks[parseInt(btn.dataset.idx, 10)].url, fb);
        });
      });
      modal.classList.remove('hidden');
    });
    document.getElementById('copyAllLinksBtn').addEventListener('click', () => {
      const fb = document.getElementById('copyFeedbackMsg');
      const all = 'طراحی و توسعه: آصف نجیبیان | کانال هوش مصنوعی برای همه\n' +
        authorLinks.map((i) => `${i.label}: ${i.url}`).join('\n');
      copyText(all, fb);
    });
    document.getElementById('closeLinksModalBtn').addEventListener('click', () => document.getElementById('linksModal').classList.add('hidden'));
    document.getElementById('linksModal').addEventListener('click', (e) => {
      if (e.target.id === 'linksModal') e.target.classList.add('hidden');
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
        return;
      }
      if (e.key === 'Escape') {
        document.getElementById('searchModal').classList.add('hidden');
        document.getElementById('shortcutsModal').classList.add('hidden');
        document.getElementById('linksModal').classList.add('hidden');
        document.getElementById('resumeCodeModal').classList.add('hidden');
        closeSidebar();
        return;
      }
      if (inInput) return;

      if (e.key === '/') { e.preventDefault(); openSearchModal(); }
      else if (e.key === '?') { document.getElementById('shortcutsModal').classList.toggle('hidden'); }
      else if (e.key === ' ') { e.preventDefault(); togglePlayback(); }
      else if (e.key === 'ArrowLeft') { stepNext(); }
      else if (e.key === 'ArrowRight') { stepPrev(); }
      else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = LESSONS.findIndex((l) => l.id === state.lastLessonId);
        if (idx > 0) selectLesson(LESSONS[idx - 1].id, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const idx = LESSONS.findIndex((l) => l.id === state.lastLessonId);
        if (idx < LESSONS.length - 1) selectLesson(LESSONS[idx + 1].id, 0);
      } else if (e.key.toLowerCase() === 'm') { document.getElementById('completeBtn').click(); }
      else if (e.key.toLowerCase() === 'b') { document.getElementById('bookmarkBtn').click(); }
      else if (e.key.toLowerCase() === 't') { document.getElementById('themeToggleBtn').click(); }
    });
  }

  // Bootstrap
  applyTheme();
  initEvents();
  updateGlobalProgress();
  renderSidebar();
  renderExplorer();
})();
