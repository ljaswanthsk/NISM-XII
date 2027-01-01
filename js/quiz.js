/* =====================================================================
   Brick 10: Practice Quiz Engine (500 Unique MCQs),
             Timed 100-Q Full Mock Exam (2 hrs, 60% pass, NO -ve),
             and Progress & Weak-Area Dashboard (localStorage persisted).
   - Tooltips intentionally hidden (.no-tooltip) during active attempts!
   - Instant Right / Wrong + full reason + main distractor + page ref.
   ===================================================================== */

window.NISM_CHAPTERS = window.NISM_CHAPTERS || {};

(function () {
  const LETTERS = ["A", "B", "C", "D"];
  const CH_META = {
    1: { name: "Ch 1 · Markets & Perf.", color: "#1e3a5f", wt: "10%", mockCnt: 10 },
    2: { name: "Ch 2 · Securities & Inv.", color: "#0f766e", wt: "20%", mockCnt: 20 },
    3: { name: "Ch 3 · Primary Markets", color: "#6d28d9", wt: "20%", mockCnt: 20 },
    4: { name: "Ch 4 · Secondary Markets", color: "#b45309", wt: "20%", mockCnt: 20 },
    5: { name: "Ch 5 · Mutual Funds", color: "#15803d", wt: "20%", mockCnt: 20 },
    6: { name: "Ch 6 · Derivatives", color: "#9f1239", wt: "10%", mockCnt: 10 },
  };

  function getMCQs() { return window.NISM_MCQS || []; }
  function loadJSON(k, fb) { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } }
  function saveJSON(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  // Attempt store: { [qid]: { correct: bool, picked: int, ts: number } }
  function getAttempts() { return loadJSON("nism_mcq_attempts", {}); }
  function getBookmarks() { return new Set(loadJSON("nism_mcq_bookmarks", [])); }
  function saveBookmarks(s) { saveJSON("nism_mcq_bookmarks", [...s]); }
  function getMockHistory() { return loadJSON("nism_mock_history", []); }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------------- PRACTICE QUIZ STATE ----------------
  let qCh = "All";
  let qType = "All";
  let qMode = "all"; // all | unanswered | wrong | bookmarked
  let qOrder = [];
  let qIdx = 0;
  let qSessionPicked = {}; // { [qid]: optIdx } for immediate review in this session

  function buildQuizList() {
    const all = getMCQs();
    const att = getAttempts();
    const bm = getBookmarks();
    let list = all.filter((x) =>
      (qCh === "All" || x.ch === +qCh) &&
      (qType === "All" || x.type === qType)
    );
    if (qMode === "unanswered") list = list.filter((x) => !att[x.id]);
    else if (qMode === "wrong") list = list.filter((x) => att[x.id] && !att[x.id].correct);
    else if (qMode === "bookmarked") list = list.filter((x) => bm.has(x.id));
    qOrder = list.map((x) => x.id);
    qIdx = 0;
  }

  function renderQuiz(root) {
    const all = getMCQs();
    if (!all.length) {
      root.innerHTML = `<div class="card"><p>MCQ bank is loading or missing.</p></div>`;
      return;
    }
    if (!qOrder.length && qMode === "all" && qCh === "All" && qType === "All") buildQuizList();
    const byId = Object.fromEntries(all.map((x) => [x.id, x]));
    const att = getAttempts();
    const bm = getBookmarks();
    const types = ["All", ...new Set(all.map((x) => x.type))];
    const cur = qOrder.length ? byId[qOrder[qIdx]] : null;
    const picked = cur ? qSessionPicked[cur.id] : undefined;
    const answered = picked !== undefined;
    const totalAttempted = Object.keys(att).length;
    const totalCorrect = Object.values(att).filter((a) => a.correct).length;
    const acc = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    root.innerHTML = `
      <div class="quiz-wrap no-tooltip">
        <div class="ch-banner" style="--accent:#0f766e; --accent-2:#1e3a5f">
          <div>
            <span class="ch-banner-badge">Practice Quiz Bank · Tooltips Hidden</span>
            <h1>500 Unique Workbook-Only MCQs</h1>
            <p>Instant Right/Wrong feedback with exact workbook explanation, distractor logic &amp; page reference. Exact 50/100/100/100/100/50 split.</p>
          </div>
          <div class="ch-banner-meta">
            <strong>${totalCorrect} / ${totalAttempted}</strong>
            <span>${acc}% Overall Accuracy</span>
            <span>${all.length} Unique Qs</span>
          </div>
        </div>

        <div class="card quiz-filter-card">
          <div class="qf-row">
            <div class="qf-group">
              <label>Chapter</label>
              <select id="qChSel">
                <option value="All" ${qCh === "All" ? "selected" : ""}>All Chapters (${all.length})</option>
                ${[1, 2, 3, 4, 5, 6].map((c) => {
                  const n = all.filter((x) => x.ch === c).length;
                  return `<option value="${c}" ${String(qCh) === String(c) ? "selected" : ""}>${CH_META[c].name} (${n})</option>`;
                }).join("")}
              </select>
            </div>
            <div class="qf-group">
              <label>Question Type</label>
              <select id="qTypeSel">
                ${types.map((t) => `<option value="${esc(t)}" ${qType === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
              </select>
            </div>
            <div class="qf-group">
              <label>Filter Set</label>
              <select id="qModeSel">
                <option value="all" ${qMode === "all" ? "selected" : ""}>All Matching</option>
                <option value="unanswered" ${qMode === "unanswered" ? "selected" : ""}>Unanswered Only</option>
                <option value="wrong" ${qMode === "wrong" ? "selected" : ""}>Weak / Wrong Only</option>
                <option value="bookmarked" ${qMode === "bookmarked" ? "selected" : ""}>Bookmarked (${bm.size})</option>
              </select>
            </div>
            <div class="qf-actions">
              <button class="btn-outline" id="qShuffleBtn" type="button">Shuffle</button>
              <button class="btn-outline" id="qResetSessBtn" type="button">Clear Session</button>
            </div>
          </div>
        </div>

        ${cur ? `
        <div class="card quiz-card">
          <div class="quiz-q-meta">
            <div class="quiz-badges">
              <span class="badge-cat" style="background:${CH_META[cur.ch].color}; color:#fff;">Ch ${cur.ch}</span>
              <span class="badge-cat">${esc(cur.type)}</span>
              <span class="badge-cat">${esc(cur.id)}</span>
              ${att[cur.id] ? `<span class="${att[cur.id].correct ? "badge-yes" : "badge-no"}">${att[cur.id].correct ? "Past: ✓" : "Past: ✗"}</span>` : ""}
            </div>
            <div class="quiz-pos">
              <span>Q ${qIdx + 1} of ${qOrder.length}</span>
              <button class="q-bm-btn ${bm.has(cur.id) ? "on" : ""}" id="qBmBtn" title="Bookmark question">${bm.has(cur.id) ? "★ Saved" : "☆ Save"}</button>
            </div>
          </div>

          <div class="quiz-stem">${esc(cur.q)}</div>

          <div class="quiz-opts">
            ${cur.opts.map((opt, oi) => {
              let cls = "quiz-opt";
              if (answered) {
                if (oi === cur.ans) cls += " is-correct";
                else if (oi === picked && oi !== cur.ans) cls += " is-wrong";
                else cls += " is-dim";
              }
              return `
                <button class="${cls}" type="button" data-oi="${oi}" ${answered ? "disabled" : ""}>
                  <span class="opt-key">${LETTERS[oi]}</span>
                  <span class="opt-txt">${esc(opt)}</span>
                  ${answered && oi === cur.ans ? '<span class="opt-mark">✓</span>' : ""}
                  ${answered && oi === picked && oi !== cur.ans ? '<span class="opt-mark">✗</span>' : ""}
                </button>`;
            }).join("")}
          </div>

          ${answered ? `
            <div class="quiz-feedback ${picked === cur.ans ? "ok" : "bad"}">
              <div class="qf-head">
                <strong>${picked === cur.ans ? "✓ Correct!" : `✗ Incorrect — Correct answer is ${LETTERS[cur.ans]}`}</strong>
                <span class="qf-pg">Workbook ${esc(cur.pg)}</span>
              </div>
              <p>${esc(cur.exp)}</p>
            </div>
          ` : `<div class="quiz-hint">Select an option (or press <kbd>A</kbd>–<kbd>D</kbd>). Tooltips are paused so answers aren't spoiled.</div>`}

          <div class="quiz-nav">
            <button class="btn-outline" id="qPrevBtn" ${qIdx === 0 ? "disabled" : ""}>← Previous</button>
            <div class="quiz-jump-wrap">
              <span>Jump:</span>
              <input type="number" id="qJumpIn" min="1" max="${qOrder.length}" value="${qIdx + 1}" aria-label="Jump to question number" />
              <button class="btn-outline" id="qJumpGo">Go</button>
            </div>
            <button class="btn-primary" id="qNextBtn" ${qIdx >= qOrder.length - 1 ? "disabled" : ""}>Next →</button>
          </div>
        </div>` : `
        <div class="card" style="text-align:center; padding:34px;">
          <h3 style="margin:0 0 6px;">No questions match this filter.</h3>
          <p style="color:var(--ink-muted); margin:0 0 14px;">Try switching Filter Set back to "All Matching" or choosing another chapter.</p>
          <button class="btn-primary" id="qShowAllBtn">Show All 500 MCQs</button>
        </div>`}
      </div>
    `;

    const selCh = root.querySelector("#qChSel");
    const selTy = root.querySelector("#qTypeSel");
    const selMo = root.querySelector("#qModeSel");
    [selCh, selTy, selMo].forEach((el) => el && el.addEventListener("change", () => {
      qCh = selCh.value; qType = selTy.value; qMode = selMo.value;
      buildQuizList(); renderQuiz(root);
    }));

    const sh = root.querySelector("#qShuffleBtn");
    if (sh) sh.addEventListener("click", () => { qOrder = shuffle(qOrder); qIdx = 0; renderQuiz(root); });
    const rs = root.querySelector("#qResetSessBtn");
    if (rs) rs.addEventListener("click", () => { qSessionPicked = {}; renderQuiz(root); });
    const sa = root.querySelector("#qShowAllBtn");
    if (sa) sa.addEventListener("click", () => { qCh = "All"; qType = "All"; qMode = "all"; buildQuizList(); renderQuiz(root); });

    if (cur) {
      root.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          const oi = +btn.getAttribute("data-oi");
          qSessionPicked[cur.id] = oi;
          const a = getAttempts();
          a[cur.id] = { correct: oi === cur.ans, picked: oi, ts: Date.now() };
          saveJSON("nism_mcq_attempts", a);
          renderQuiz(root);
        });
      });
      root.querySelector("#qBmBtn").addEventListener("click", () => {
        const s = getBookmarks();
        if (s.has(cur.id)) s.delete(cur.id); else s.add(cur.id);
        saveBookmarks(s);
        renderQuiz(root);
      });
      const pv = root.querySelector("#qPrevBtn");
      if (pv) pv.addEventListener("click", () => { if (qIdx > 0) { qIdx--; renderQuiz(root); } });
      const nx = root.querySelector("#qNextBtn");
      if (nx) nx.addEventListener("click", () => { if (qIdx < qOrder.length - 1) { qIdx++; renderQuiz(root); } });
      const jg = root.querySelector("#qJumpGo");
      const ji = root.querySelector("#qJumpIn");
      if (jg && ji) jg.addEventListener("click", () => {
        const v = Math.max(1, Math.min(qOrder.length, parseInt(ji.value, 10) || 1));
        qIdx = v - 1; renderQuiz(root);
      });
    }
  }

  // ---------------- TIMED 100-Q FULL EXAM SIMULATION ----------------
  let mock = null; // { qids, answers, flags, idx, remainingSec, submitted, startedAt }
  let mockTimer = null;

  function stopMockTimer() {
    if (mockTimer) { clearInterval(mockTimer); mockTimer = null; }
  }

  function startMock() {
    stopMockTimer();
    const all = getMCQs();
    let pickedIds = [];
    for (let c = 1; c <= 6; c++) {
      const pool = shuffle(all.filter((x) => x.ch === c));
      pickedIds.push(...pool.slice(0, CH_META[c].mockCnt).map((x) => x.id));
    }
    mock = {
      qids: pickedIds,
      answers: {},
      flags: {},
      idx: 0,
      remainingSec: 120 * 60,
      submitted: false,
      startedAt: Date.now(),
    };
    mockTimer = setInterval(() => {
      if (!mock || mock.submitted) return stopMockTimer();
      mock.remainingSec--;
      const el = document.getElementById("mockClock");
      if (el) el.textContent = fmtClock(mock.remainingSec);
      if (mock.remainingSec <= 0) submitMock(document.getElementById("view"));
    }, 1000);
  }

  function fmtClock(sec) {
    const s = Math.max(0, sec);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function submitMock(root) {
    if (!mock || mock.submitted) return;
    mock.submitted = true;
    stopMockTimer();
    const byId = Object.fromEntries(getMCQs().map((x) => [x.id, x]));
    const att = getAttempts();
    let score = 0;
    const chScore = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0], 5: [0, 0], 6: [0, 0] };
    mock.qids.forEach((id) => {
      const q = byId[id];
      const p = mock.answers[id];
      chScore[q.ch][1]++;
      if (p !== undefined) {
        const ok = p === q.ans;
        if (ok) { score++; chScore[q.ch][0]++; }
        att[id] = { correct: ok, picked: p, ts: Date.now() };
      }
    });
    saveJSON("nism_mcq_attempts", att);
    const hist = getMockHistory();
    hist.unshift({
      ts: Date.now(),
      score,
      total: mock.qids.length,
      timeUsedSec: 120 * 60 - Math.max(0, mock.remainingSec),
      chScore,
    });
    saveJSON("nism_mock_history", hist.slice(0, 20));
    if (root) renderMock(root);
  }

  function renderMock(root) {
    const all = getMCQs();
    const byId = Object.fromEntries(all.map((x) => [x.id, x]));

    if (!mock) {
      const hist = getMockHistory();
      root.innerHTML = `
        <div class="quiz-wrap no-tooltip">
          <div class="ch-banner" style="--accent:#9f1239; --accent-2:#1e3a5f">
            <div>
              <span class="ch-banner-badge">Full Exam Simulation · Real NISM Pattern</span>
              <h1>Timed 100-Question Mock Test</h1>
              <p>Exact weightage split: Ch 1 (10) · Ch 2 (20) · Ch 3 (20) · Ch 4 (20) · Ch 5 (20) · Ch 6 (10). Drawn fresh from all 500 unique workbook MCQs.</p>
            </div>
            <div class="ch-banner-meta">
              <strong>100 / 2h</strong>
              <span>Pass Mark: 60%</span>
              <span>No −ve Marking</span>
            </div>
          </div>

          <div class="card">
            <div class="two-col">
              <div>
                <h3 style="margin:0 0 8px;">Exam Rules (Workbook p. 8)</h3>
                <ul class="info-list">
                  <li><strong>100 MCQs × 1 mark</strong> = 100 marks total.</li>
                  <li><strong>Duration:</strong> 120 minutes countdown timer (auto-submits at 00:00:00).</li>
                  <li><strong>Passing score:</strong> <strong>60%</strong> (60 / 100).</li>
                  <li><strong>Negative marking:</strong> NONE — attempt every question!</li>
                  <li><strong>Hover tooltips paused</strong> during the mock so it mirrors the real exam.</li>
                </ul>
                <button class="btn-primary" id="mockStartBtn" style="margin-top:14px;">Start 100-Q Timed Mock →</button>
              </div>
              <div class="mini-card">
                <strong>Recent Mock Attempts (${hist.length})</strong>
                ${hist.length ? hist.slice(0, 6).map((h) => `
                  <div class="mock-hist-row">
                    <span>${new Date(h.ts).toLocaleDateString()}</span>
                    <strong style="color:${h.score >= 60 ? "var(--take-fg)" : "var(--trap-fg)"}">${h.score}/${h.total} (${h.score >= 60 ? "PASS" : "FAIL"})</strong>
                    <span>${Math.round(h.timeUsedSec / 60)}m</span>
                  </div>`).join("") : `<p style="color:var(--ink-muted); margin:8px 0 0;">No completed mocks yet. Take your first simulation when ready!</p>`}
              </div>
            </div>
          </div>
        </div>
      `;
      root.querySelector("#mockStartBtn").addEventListener("click", () => { startMock(); renderMock(root); });
      return;
    }

    if (mock.submitted) {
      const score = mock.qids.reduce((s, id) => s + (mock.answers[id] === byId[id].ans ? 1 : 0), 0);
      const answeredCnt = Object.keys(mock.answers).length;
      const passed = score >= 60;
      const timeUsed = Math.round((120 * 60 - Math.max(0, mock.remainingSec)) / 60);

      root.innerHTML = `
        <div class="quiz-wrap no-tooltip">
          <div class="ch-banner" style="--accent:${passed ? "#15803d" : "#991b1b"}; --accent-2:#1e3a5f">
            <div>
              <span class="ch-banner-badge">${passed ? "PASSED · ≥ 60%" : "BELOW PASS · < 60%"}</span>
              <h1>Mock Score: ${score} / 100 (${score}%)</h1>
              <p>Attempted ${answeredCnt}/100 · Time used: ~${timeUsed} min · All answers saved to Progress Dashboard.</p>
            </div>
            <div class="ch-banner-meta">
              <strong>${passed ? "PASS ✓" : "RETRY"}</strong>
              <span>Target: 60 / 100</span>
              <span>No −ve Marking</span>
            </div>
          </div>

          <div class="card">
            <h3 style="margin:0 0 10px;">Chapter-Wise Breakdown</h3>
            <div class="dash-ch-grid">
              ${[1, 2, 3, 4, 5, 6].map((c) => {
                const tot = mock.qids.filter((id) => byId[id].ch === c).length;
                const ok = mock.qids.filter((id) => byId[id].ch === c && mock.answers[id] === byId[id].ans).length;
                const pct = tot ? Math.round((ok / tot) * 100) : 0;
                return `
                  <div class="dash-ch-card" style="border-top:3px solid ${CH_META[c].color}">
                    <strong>${CH_META[c].name}</strong>
                    <div class="dash-bar"><div style="width:${pct}%; background:${CH_META[c].color}"></div></div>
                    <span>${ok} / ${tot} (${pct}%)</span>
                  </div>`;
              }).join("")}
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
              <button class="btn-primary" id="mockNewBtn">Start New Random 100-Q Mock</button>
              <button class="btn-outline" onclick="location.hash='#progress'">View Progress Dashboard →</button>
            </div>
          </div>

          <div class="card">
            <h3 style="margin:0 0 10px;">Full Answer Review (${mock.qids.length} Questions)</h3>
            ${mock.qids.map((id, i) => {
              const q = byId[id];
              const p = mock.answers[id];
              const ok = p === q.ans;
              return `
                <div class="mock-rev-item ${ok ? "ok" : "bad"}">
                  <div class="mock-rev-top">
                    <span><b>Q${i + 1}.</b> [Ch ${q.ch} · ${esc(q.type)}] ${esc(q.q)}</span>
                    <span class="${ok ? "badge-yes" : "badge-no"}">${p === undefined ? "Skipped" : (ok ? "✓ Right" : "✗ Wrong")}</span>
                  </div>
                  <div class="mock-rev-ans">
                    Your pick: <b>${p === undefined ? "—" : `${LETTERS[p]}. ${esc(q.opts[p])}`}</b> &nbsp;|&nbsp;
                    Correct: <b style="color:var(--take-fg)">${LETTERS[q.ans]}. ${esc(q.opts[q.ans])}</b> <span class="pdf-pref">(${esc(q.pg)})</span>
                  </div>
                  <div class="mock-rev-exp">${esc(q.exp)}</div>
                </div>`;
            }).join("")}
          </div>
        </div>
      `;
      root.querySelector("#mockNewBtn").addEventListener("click", () => { startMock(); renderMock(root); });
      return;
    }

    const q = byId[mock.qids[mock.idx]];
    const picked = mock.answers[q.id];
    const flagged = !!mock.flags[q.id];
    const ansCnt = Object.keys(mock.answers).length;
    const flgCnt = Object.values(mock.flags).filter(Boolean).length;

    root.innerHTML = `
      <div class="quiz-wrap no-tooltip">
        <div class="mock-topbar">
          <div>
            <strong>100-Q Timed Mock</strong>
            <span class="mock-stat">${ansCnt}/100 answered · ${flgCnt} flagged</span>
          </div>
          <div class="mock-top-right">
            <span class="mock-clock" id="mockClock">${fmtClock(mock.remainingSec)}</span>
            <button class="btn-primary" id="mockSubmitBtn">Submit Test</button>
          </div>
        </div>

        <div class="mock-grid">
          <div class="card quiz-card">
            <div class="quiz-q-meta">
              <div class="quiz-badges">
                <span class="badge-cat" style="background:${CH_META[q.ch].color}; color:#fff;">Ch ${q.ch}</span>
                <span class="badge-cat">${esc(q.type)}</span>
              </div>
              <div class="quiz-pos">
                <span>Q ${mock.idx + 1} / 100</span>
                <button class="q-bm-btn ${flagged ? "on" : ""}" id="mockFlagBtn">${flagged ? "⚑ Flagged" : "⚐ Flag"}</button>
              </div>
            </div>
            <div class="quiz-stem">${esc(q.q)}</div>
            <div class="quiz-opts">
              ${q.opts.map((opt, oi) => `
                <button class="quiz-opt ${picked === oi ? "is-selected" : ""}" type="button" data-oi="${oi}">
                  <span class="opt-key">${LETTERS[oi]}</span>
                  <span class="opt-txt">${esc(opt)}</span>
                </button>`).join("")}
            </div>
            <div class="quiz-nav">
              <button class="btn-outline" id="mockPrev" ${mock.idx === 0 ? "disabled" : ""}>← Prev</button>
              <button class="btn-outline" id="mockClear">Clear Pick</button>
              <button class="btn-primary" id="mockNext" ${mock.idx >= 99 ? "disabled" : ""}>Next →</button>
            </div>
          </div>

          <div class="card mock-palette">
            <strong style="font-size:12px;">Question Palette</strong>
            <div class="pal-legend">
              <span><i class="pal-dot cur"></i>Current</span>
              <span><i class="pal-dot ans"></i>Answered</span>
              <span><i class="pal-dot flg"></i>Flagged</span>
            </div>
            <div class="pal-grid">
              ${mock.qids.map((id, i) => {
                const cls = ["pal-cell"];
                if (i === mock.idx) cls.push("cur");
                if (mock.flags[id]) cls.push("flg");
                else if (mock.answers[id] !== undefined) cls.push("ans");
                return `<button class="${cls.join(" ")}" data-pi="${i}" type="button">${i + 1}</button>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll(".quiz-opt").forEach((b) => {
      b.addEventListener("click", () => { mock.answers[q.id] = +b.getAttribute("data-oi"); renderMock(root); });
    });
    root.querySelector("#mockClear").addEventListener("click", () => { delete mock.answers[q.id]; renderMock(root); });
    root.querySelector("#mockFlagBtn").addEventListener("click", () => { mock.flags[q.id] = !mock.flags[q.id]; renderMock(root); });
    root.querySelector("#mockPrev").addEventListener("click", () => { if (mock.idx > 0) { mock.idx--; renderMock(root); } });
    root.querySelector("#mockNext").addEventListener("click", () => { if (mock.idx < 99) { mock.idx++; renderMock(root); } });
    root.querySelectorAll(".pal-cell").forEach((b) => {
      b.addEventListener("click", () => { mock.idx = +b.getAttribute("data-pi"); renderMock(root); });
    });
    root.querySelector("#mockSubmitBtn").addEventListener("click", () => {
      if (confirm(`Submit mock test now? (${ansCnt}/100 answered; no negative marking!)`)) submitMock(root);
    });
  }

  // ---------------- PROGRESS & WEAK-AREA DASHBOARD ----------------
  function renderProgress(root) {
    const all = getMCQs();
    const att = getAttempts();
    const bm = getBookmarks();
    const hist = getMockHistory();
    const doneCh = loadJSON("nism_done_ch", {});
    const fcKnown = loadJSON("nism_fc_known", []).length;
    const t25Done = Object.values(loadJSON("nism_top25_done", {})).filter(Boolean).length;

    const totalAtt = Object.keys(att).length;
    const totalOk = Object.values(att).filter((a) => a.correct).length;
    const totalWrong = totalAtt - totalOk;
    const acc = totalAtt ? Math.round((totalOk / totalAtt) * 100) : 0;
    const chRead = [1, 2, 3, 4, 5, 6].filter((c) => doneCh[`ch${c}`]).length;

    const chStats = [1, 2, 3, 4, 5, 6].map((c) => {
      const pool = all.filter((x) => x.ch === c);
      const a = pool.filter((x) => att[x.id]);
      const ok = a.filter((x) => att[x.id].correct).length;
      const pct = a.length ? Math.round((ok / a.length) * 100) : null;
      return { c, total: pool.length, att: a.length, ok, wrong: a.length - ok, pct };
    });
    const weak = [...chStats].filter((s) => s.att > 0).sort((a, b) => a.pct - b.pct);

    root.innerHTML = `
      <div class="quiz-wrap no-tooltip">
        <div class="ch-banner" style="--accent:#6d28d9; --accent-2:#1e3a5f">
          <div>
            <span class="ch-banner-badge">Saved Locally · Zero Login Required</span>
            <h1>Progress &amp; Weak-Area Dashboard</h1>
            <p>All reading checkmarks, MCQ attempts, mock scores, flashcards &amp; Top 25 progress persist in your browser's localStorage.</p>
          </div>
          <div class="ch-banner-meta">
            <strong>${acc}%</strong>
            <span>${totalOk}/${totalAtt} Correct</span>
            <span>${totalWrong} Weak Qs</span>
          </div>
        </div>

        <div class="dash-kpi-grid">
          <div class="card dash-kpi"><strong>${chRead} / 6</strong><span>Chapters Marked Complete</span></div>
          <div class="card dash-kpi"><strong>${totalAtt} / ${all.length}</strong><span>Unique MCQs Attempted</span></div>
          <div class="card dash-kpi"><strong>${fcKnown} / 277</strong><span>Flashcards Mastered</span></div>
          <div class="card dash-kpi"><strong>${t25Done} / 25</strong><span>Top 25 Checklist Done</span></div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px;">Chapter Accuracy &amp; Coverage</h3>
          <div class="dash-ch-grid">
            ${chStats.map((s) => `
              <div class="dash-ch-card" style="border-top:3px solid ${CH_META[s.c].color}">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>${CH_META[s.c].name}</strong>
                  <span style="font-size:10.5px; color:var(--ink-muted)">${CH_META[s.c].wt}</span>
                </div>
                <div class="dash-bar"><div style="width:${s.pct ?? 0}%; background:${CH_META[s.c].color}"></div></div>
                <span style="font-size:11.6px;">${s.att}/${s.total} tried · <b>${s.pct === null ? "—" : `${s.pct}%`}</b> accuracy · ${s.wrong} wrong</span>
                <button class="btn-outline" style="margin-top:6px; padding:4px 10px; font-size:11.2px;" data-prac="${s.c}">Practice Ch ${s.c}</button>
              </div>`).join("")}
          </div>
        </div>

        <div class="two-col">
          <div class="card">
            <h3 style="margin:0 0 8px;">Weakest Chapters to Revise Next</h3>
            ${weak.length ? weak.slice(0, 3).map((s, i) => `
              <div class="mock-hist-row">
                <span><b>#${i + 1}</b> ${CH_META[s.c].name}</span>
                <strong style="color:${s.pct < 60 ? "var(--trap-fg)" : "var(--take-fg)"}">${s.pct}% (${s.wrong} wrong)</strong>
                <button class="pdf-tb-btn" data-rev="${s.c}">Revise Ch ${s.c}</button>
              </div>`).join("") : `<p style="color:var(--ink-muted); margin:0;">Attempt some MCQs in the Practice Quiz Bank to spot weak areas automatically.</p>`}
            ${totalWrong > 0 ? `<button class="btn-primary" id="dashWrongBtn" style="margin-top:12px;">Retry All ${totalWrong} Wrong Questions →</button>` : ""}
          </div>
          <div class="card">
            <h3 style="margin:0 0 8px;">Mock History (${hist.length}) &amp; Data</h3>
            ${hist.length ? hist.slice(0, 5).map((h) => `
              <div class="mock-hist-row">
                <span>${new Date(h.ts).toLocaleDateString()}</span>
                <strong style="color:${h.score >= 60 ? "var(--take-fg)" : "var(--trap-fg)"}">${h.score}/${h.total} (${h.score >= 60 ? "PASS" : "FAIL"})</strong>
                <span>${Math.round(h.timeUsedSec / 60)}m</span>
              </div>`).join("") : `<p style="color:var(--ink-muted); margin:0 0 10px;">No timed mocks completed yet.</p>`}
            <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn-outline" id="dashBmBtn">Bookmarked (${bm.size})</button>
              <button class="btn-outline" id="dashResetBtn" style="color:var(--trap-fg); border-color:var(--trap-bdr);">Reset All Progress</button>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-prac]").forEach((b) => {
      b.addEventListener("click", () => { qCh = b.getAttribute("data-prac"); qType = "All"; qMode = "all"; buildQuizList(); location.hash = "#quiz"; });
    });
    root.querySelectorAll("[data-rev]").forEach((b) => {
      b.addEventListener("click", () => { location.hash = "#ch" + b.getAttribute("data-rev"); });
    });
    const wb = root.querySelector("#dashWrongBtn");
    if (wb) wb.addEventListener("click", () => { qCh = "All"; qType = "All"; qMode = "wrong"; buildQuizList(); location.hash = "#quiz"; });
    const bb = root.querySelector("#dashBmBtn");
    if (bb) bb.addEventListener("click", () => { qCh = "All"; qType = "All"; qMode = "bookmarked"; buildQuizList(); location.hash = "#quiz"; });
    root.querySelector("#dashResetBtn").addEventListener("click", () => {
      if (confirm("Clear all saved MCQ attempts, mock history, bookmarks, flashcards, Top 25 & chapter checkmarks?")) {
        ["nism_mcq_attempts", "nism_mcq_bookmarks", "nism_mock_history", "nism_done_ch", "nism_fc_known", "nism_top25_done"].forEach((k) => localStorage.removeItem(k));
        qSessionPicked = {};
        mock = null;
        stopMockTimer();
        renderProgress(root);
      }
    });
  }

  // Keyboard shortcuts for Practice Quiz (A-D answer, ArrowRight next)
  document.addEventListener("keydown", (e) => {
    if ((location.hash || "") !== "#quiz") return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) return;
    const view = document.getElementById("view");
    if (!view || !qOrder.length) return;
    const k = e.key.toLowerCase();
    if (["a", "b", "c", "d"].includes(k)) {
      const idx = "abcd".indexOf(k);
      const btn = view.querySelector(`.quiz-opt[data-oi="${idx}"]:not([disabled])`);
      if (btn) btn.click();
    } else if (e.key === "ArrowRight") {
      const nx = view.querySelector("#qNextBtn:not([disabled])");
      if (nx) nx.click();
    } else if (e.key === "ArrowLeft") {
      const pv = view.querySelector("#qPrevBtn:not([disabled])");
      if (pv) pv.click();
    }
  });

  window.NISM_CHAPTERS.quiz = { render: renderQuiz };
  window.NISM_CHAPTERS.mock = { render: renderMock };
  window.NISM_CHAPTERS.progress = { render: renderProgress };
})();
