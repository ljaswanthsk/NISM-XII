/* =====================================================================
   NISM Series XII — Core Web App Shell & Router (Polished)
   - Collapsible desktop sidebar + mobile drawer (localStorage persisted)
   - Crisp inline SVG icons (zero emoji UI clutter)
   - Scroll reading-progress bar
   ===================================================================== */

(function () {
  const ICO_SUN = '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const ICO_MOON = '<svg class="ico" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const ICO_TT_ON = '<svg class="ico" style="width:13px;height:13px" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.6-2.5 2-2.5 3.5"/><circle cx="12" cy="17" r="0.6" fill="currentColor"/></svg>';

  const CHAPTERS = [
    { id: "ch1", num: 1, title: "Understanding Securities Markets", short: "Markets & Structure", wb: "pp. 14–34", wt: "10%", color: "#1e3a5f", bg: "var(--ch1-bg)", brick: "LIVE", mcqs: 50, desc: "SCRA Sec. 2(h), participants, 17 SEBI intermediaries + PDs, regulators, CSCRF & Sandboxes." },
    { id: "ch2", num: 2, title: "Securities, Features & Investing", short: "Securities & Valuation", wb: "pp. 35–75", wt: "20%", color: "#0f766e", bg: "var(--ch2-bg)", brick: "LIVE", mcqs: 100, desc: "Equity, Debt, Hybrids (FCCB/ADR/GDR/IDR), Commodities, Asset Allocation, Ratios & Bond Pricing." },
    { id: "ch3", num: 3, title: "Primary Markets", short: "IPO, Rights & Debt", wb: "pp. 76–110", wt: "20%", color: "#6d28d9", bg: "var(--ch3-bg)", brick: "LIVE", mcqs: 100, desc: "IPO eligibility, Book Building, ASBA/UPI, Green Shoe, Rights, Debt Public Issue, QIP & EBP." },
    { id: "ch4", num: 4, title: "Secondary Markets", short: "Trading & Settlement", wb: "pp. 111–160", wt: "20%", color: "#b45309", bg: "var(--ch4-bg)", brick: "LIVE", mcqs: 100, desc: "IFSC, DDPI, Orders, Bulk/Block, Circuit Breakers, STT/Costs, T+1/T+0, SLBM, SCORES & ODR." },
    { id: "ch5", num: 5, title: "Mutual Funds", short: "NAV, Schemes & SIP", wb: "pp. 161–194", wt: "20%", color: "#15803d", bg: "var(--ch5-bg)", brick: "LIVE", mcqs: 100, desc: "NAV/Parity, Mar 2026 Categories, Debt 17, Life Cycle, Active/Passive, Riskometer, SIP/SWP/STP & SIF." },
    { id: "ch6", num: 6, title: "Derivatives Markets", short: "F&O, Payoffs & OI", wb: "pp. 195–213", wt: "10%", color: "#9f1239", bg: "var(--ch6-bg)", brick: "LIVE", mcqs: 50, desc: "Forwards/Futures/Options/Swaps, 6 Payoff Graphs, Specs, MTM, Margins, OI & PCR." },
  ];

  const EXTRA_ROUTES = {
    reference: { title: "Reference Hub (Formulas · Glossary · Traps · Top 25)", brick: "Brick 9", color: "#334155", bg: "var(--slate-bg)", desc: "All 34 formulas, verbatim SEBI circulars, searchable full forms & glossary, flip-card flashcards, Top 18 Traps, 23 ⚠ VERIFY items & Top 25 last-day checklist." },
    quiz:      { title: "Practice Quiz Engine (500 Unique MCQs)", brick: "Brick 10", color: "#0f766e", bg: "var(--ch2-bg)", desc: "50/100/100/100/100/50 split matching exam weightage, filtered by chapter/type/weak-only, with instant Right/Wrong feedback, full reason + distractor explanation & page refs." },
    mock:      { title: "Timed 100-Q Full Exam Simulation", brick: "Brick 10", color: "#9f1239", bg: "var(--ch6-bg)", desc: "2-hour countdown timer, 60% pass target, no negative marking, flag-for-review & full post-test breakdown." },
    progress:  { title: "Progress & Weak-Area Dashboard", brick: "Brick 10", color: "#6d28d9", bg: "var(--ch3-bg)", desc: "Saved permanently in browser localStorage — zero login, zero cloud sleep, works offline." },
  };

  let activeCatFilter = "All";
  let pageZoom = 100;
  let pageWidthMode = "full"; // "full" | "a4"
  const SHEET_ROUTES = new Set(["ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "reference"]);

  function applyZoom(pct) {
    pageZoom = Math.max(80, Math.min(170, Math.round(pct / 10) * 10));
    document.documentElement.style.setProperty("--pdf-zoom", (pageZoom / 100).toFixed(2));
    const lbl = document.getElementById("zoomResetBtn");
    if (lbl) lbl.textContent = pageZoom + "%";
    const outB = document.getElementById("zoomOutBtn");
    const inB = document.getElementById("zoomInBtn");
    if (outB) outB.disabled = pageZoom <= 80;
    if (inB) inB.disabled = pageZoom >= 170;
    try { localStorage.setItem("nism_page_zoom", String(pageZoom)); } catch {}
  }

  function applyWidthMode(mode) {
    pageWidthMode = mode === "a4" ? "a4" : "full";
    document.body.classList.toggle("sheet-a4", pageWidthMode === "a4");
    const btn = document.getElementById("widthToggleBtn");
    if (btn) {
      btn.textContent = pageWidthMode === "a4" ? "A4" : "Full";
      btn.title = pageWidthMode === "a4" ? "Switch to Full screen width" : "Switch to compact A4 width";
    }
    try { localStorage.setItem("nism_page_width", pageWidthMode); } catch {}
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    localStorage.setItem("nism_theme", dark ? "dark" : "light");
    const btn = document.getElementById("themeBtn");
    if (btn) {
      btn.innerHTML = dark ? ICO_SUN : ICO_MOON;
      btn.title = dark ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
  }

  function applySidebarCollapsed(collapsed) {
    document.body.classList.toggle("sidebar-collapsed", collapsed);
    localStorage.setItem("nism_sb_collapsed", collapsed ? "1" : "0");
  }

  function updateTooltipButton() {
    const on = window.NISMTooltip.isEnabled();
    const btn = document.getElementById("ttToggleBtn");
    if (!btn) return;
    btn.classList.toggle("on", on);
    btn.innerHTML = `${ICO_TT_ON} <span class="pill-lbl">Tooltips ${on ? "ON" : "OFF"}</span>`;
    btn.title = on ? "Turn hover tooltips OFF" : "Turn hover tooltips ON";
  }

  function setAccent(color, bg) {
    document.documentElement.style.setProperty("--accent", color);
    document.documentElement.style.setProperty("--accent-bg", bg);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    document.documentElement.style.setProperty("--accent-text", isDark ? "#7dd3fc" : color);
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function updateReadProgress() {
    const bar = document.getElementById("readProgress");
    if (!bar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 20 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    bar.style.width = pct.toFixed(1) + "%";
  }

  function renderHome() {
    setAccent("#1e3a5f", "var(--ch1-bg)");
    const terms = window.NISMTooltip.getAllTerms();
    const cats = ["All", ...new Set(terms.map((t) => t.category))];
    const doneMap = JSON.parse(localStorage.getItem("nism_done_ch") || "{}");

    const chCards = CHAPTERS.map((ch) => {
      const isDone = !!doneMap[ch.id];
      const badge = isDone ? "Completed" : (ch.brick === "LIVE" ? "Open Chapter" : ch.brick);
      return `
      <button class="ch-card" style="--c:${ch.color}; --cbg:${ch.bg}" onclick="location.hash='#${ch.id}'">
        <div class="ch-card-top">
          <span class="ch-pill">CHAPTER ${ch.num}</span>
          <span class="ch-wt">${ch.wt} · ${ch.mcqs} Qs</span>
        </div>
        <h3>${esc(ch.title)}</h3>
        <p>${esc(ch.desc)}</p>
        <div class="ch-status">
          <span>Workbook ${ch.wb}</span>
          <span style="color:${isDone ? "var(--take-fg)" : (ch.brick === "LIVE" ? ch.color : "inherit")}; font-weight:${ch.brick === "LIVE" || isDone ? "700" : "500"}">${badge} →</span>
        </div>
      </button>`;
    }).join("");

    const filtered = activeCatFilter === "All"
      ? terms.slice(0, 8)
      : terms.filter((t) => t.category === activeCatFilter).slice(0, 8);

    const view = document.getElementById("view");
    view.innerHTML = `
      <div class="hero">
        <span class="hero-tag">NISM Series XII · March 2026 Workbook · Offline &amp; GitHub Pages Ready</span>
        <h1>Securities Markets Foundation<br>Interactive Visual Revision Guide</h1>
        <p>Minimal, exam-complete chapter summaries built strictly from printed workbook pp. 14–224. Hover or tap any underlined term for a plain-English explanation inside a compact scrollable card.</p>
        <div class="hero-stats">
          <div class="hero-stat"><strong>${terms.length}</strong><span>Beginner Hover Terms</span></div>
          <div class="hero-stat"><strong>500</strong><span>Target Unique MCQs</span></div>
          <div class="hero-stat"><strong>100 / 2h</strong><span>Exam · 60% Pass · <span style="white-space:nowrap">No −ve</span></span></div>
          <div class="hero-stat"><strong>6 / 6</strong><span>All 6 Chapters Live</span></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Live Hover Tooltip Playground</span>
          <span class="ch-wt">${terms.length} terms · scrollable 340×240 px box</span>
        </div>
        <p class="card-sub">Hover over any dotted term to preview its meaning, move your cursor inside longer cards to scroll, or click/tap to <strong>pin</strong> it open (<kbd>Esc</kbd> closes). Press <kbd>/</kbd> or <kbd>Ctrl+K</kbd> anytime to search all terms.</p>
        <div class="demo-box" id="demoBox">
          <p>Under SCRA Section 2(h), SEBI regulates stocks, corporate bonds, mutual funds and derivatives, while RBI oversees T-Bills, G-Secs and money markets, and IFSCA supervises GIFT City IFSC (NSE IX, IndiaINX and IIBX). Cybersecurity is governed by CSCRF across 5 MIIs, while FinTech ideas are tested in the Innovation Sandbox or Regulatory Sandbox.</p>
          <p>In Primary Markets, companies raise funds via IPO, FPO or Rights Issue (using DRHP, RHP, LOO and ASBA via SCSB or UPI), while big private bond sales run on EBP. In Secondary Markets, brokers on BOLT, NEAT and TWS use DDPI (replacing PoA), follow T+1 settlement, watch Circuit Breaker limits and VWAP, pay STT and GST, and resolve disputes via SCORES, ODR, IPF and IPEF.</p>
          <p>In Mutual Funds, SEBI rules cover NAV, TER, IDCW (renamed from dividend), ELSS, ESG, FoF, FMP, IDF, SIP, SWP, STP and SIF — backed by free SRDs (SAI, SID, KIM) and the Riskometer. In Derivatives, OTC contracts (Forwards, IRS) contrast with exchange-traded CE, PE, IRF and IRO — tracked via DSP, OI, PCR, ITM/OTM/ATM and Basis.</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Chapters &amp; Exam Weightage</span>
          <span class="ch-wt">Exact 10 / 20 / 20 / 20 / 20 / 10 Split</span>
        </div>
        <div class="ch-grid">${chCards}</div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>Tooltip Dictionary Explorer</span>
          <span class="ch-wt">${activeCatFilter === "All" ? terms.length : terms.filter((t) => t.category === activeCatFilter).length} entries (showing 8)</span>
        </div>
        <div class="chip-row" id="catChips">
          ${cats.map((c) => `<button class="chip ${c === activeCatFilter ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
        </div>
        <div class="terms-preview-grid">
          ${filtered.map((t) => `
            <div class="tp-card no-tooltip">
              <strong>${esc(t.term)}</strong> <span style="font-size:10px; color:var(--ink-muted)">(${esc(t.page)})</span>
              <span class="tp-full">${esc(t.full_form)}</span>
              <div class="tp-mean">${esc(t.meaning)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    const demo = document.getElementById("demoBox");
    if (demo) {
      const paras = demo.querySelectorAll("p");
      if (paras[2]) paras[2].setAttribute("data-term-context", "derivatives");
      window.NISMTooltip.annotate(demo);
    }

    document.querySelectorAll("#catChips .chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCatFilter = btn.getAttribute("data-cat");
        renderHome();
      });
    });
  }

  function renderPlaceholder(route) {
    const ch = CHAPTERS.find((c) => c.id === route);
    const meta = ch || EXTRA_ROUTES[route];
    if (!meta) return renderHome();
    setAccent(meta.color, meta.bg);
    document.getElementById("view").innerHTML = `
      <div class="card">
        <div class="placeholder-banner">
          <h2>${ch ? `Chapter ${ch.num}: ${esc(ch.title)}` : esc(meta.title)}</h2>
          <p>${esc(meta.desc)}</p>
          <p style="font-size:12px; color:var(--ink-muted)">Scheduled for <strong>${esc(meta.brick)}</strong> — built with full workbook coverage, interactive mind maps, calculators &amp; hover tooltips.</p>
          <button class="btn-primary" onclick="location.hash='#home'">← Back to Home</button>
        </div>
      </div>
    `;
  }

  function navigate() {
    const raw = (location.hash || "#home").slice(1) || "home";
    const route = raw === "home" || CHAPTERS.some((c) => c.id === raw) || EXTRA_ROUTES[raw] ? raw : "home";
    window.NISMTooltip.hide();

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-route") === route);
    });

    const crumb = document.getElementById("topbarCrumb");
    if (route === "home") crumb.textContent = "Home · Overview & Tooltip Playground";
    else if (EXTRA_ROUTES[route]) crumb.textContent = EXTRA_ROUTES[route].title;
    else {
      const ch = CHAPTERS.find((c) => c.id === route);
      crumb.textContent = `Ch ${ch.num} · ${ch.short}`;
    }

    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("show");
    document.body.classList.toggle("is-sheet-view", SHEET_ROUTES.has(route));

    if (route === "home") renderHome();
    else if (window.NISM_CHAPTERS && window.NISM_CHAPTERS[route]) {
      const ch = CHAPTERS.find((c) => c.id === route);
      if (ch) setAccent(ch.color, ch.bg);
      window.NISM_CHAPTERS[route].render(document.getElementById("view"));
    } else renderPlaceholder(route);

    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadProgress();
  }

  function setupSearch() {
    const input = document.getElementById("globalSearch");
    const box = document.getElementById("searchResults");
    let srIdx = -1;
    function render(q) {
      const hits = window.NISMTooltip.search(q);
      srIdx = -1;
      box.innerHTML = hits.length
        ? hits.map((t, i) => `
            <button class="sr-item" type="button" data-tid="${esc(t.id)}" data-sri="${i}">
              <div class="sr-item-top"><strong>${esc(t.term)}</strong><span class="sr-item-cat">${esc(t.category)} · ${esc(t.page)}</span></div>
              <div class="sr-item-full">${esc(t.full_form)}</div>
            </button>`).join("")
        : `<div class="sr-empty">No matching term for "${esc(q)}".</div>`;
      box.classList.add("open");
    }
    function selectResult(item) {
      if (!item) return;
      const tid = item.getAttribute("data-tid");
      box.classList.remove("open");
      input.blur();
      window.NISMTooltip.showForTermId(tid, input);
    }
    input.addEventListener("input", () => render(input.value));
    input.addEventListener("focus", () => render(input.value));
    input.addEventListener("keydown", (e) => {
      const items = [...box.querySelectorAll(".sr-item")];
      if (!items.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        srIdx = (srIdx + 1) % items.length;
        items.forEach((it, i) => it.classList.toggle("active", i === srIdx));
        items[srIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        srIdx = (srIdx - 1 + items.length) % items.length;
        items.forEach((it, i) => it.classList.toggle("active", i === srIdx));
        items[srIdx].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        selectResult(items[srIdx >= 0 ? srIdx : 0]);
      }
    });
    box.addEventListener("click", (e) => {
      const item = e.target.closest(".sr-item");
      if (!item) return;
      e.stopPropagation();
      selectResult(item);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) box.classList.remove("open");
    });
    document.addEventListener("keydown", (e) => {
      if ((e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) ||
          ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        input.focus();
        input.select();
      } else if (e.key === "Escape") {
        box.classList.remove("open");
        document.getElementById("sidebar").classList.remove("open");
        document.getElementById("sidebarBackdrop").classList.remove("show");
      }
    });
  }

  function boot() {
    applyTheme(localStorage.getItem("nism_theme") === "dark");
    applySidebarCollapsed(localStorage.getItem("nism_sb_collapsed") === "1");
    let savedZoom = 100;
    let savedWidth = "full";
    try {
      const z = parseInt(localStorage.getItem("nism_page_zoom") || "100", 10);
      if (!Number.isNaN(z)) savedZoom = z;
      savedWidth = localStorage.getItem("nism_page_width") || "full";
    } catch {}
    applyZoom(savedZoom);
    applyWidthMode(savedWidth);

    document.getElementById("zoomOutBtn").addEventListener("click", () => applyZoom(pageZoom - 10));
    document.getElementById("zoomInBtn").addEventListener("click", () => applyZoom(pageZoom + 10));
    document.getElementById("zoomResetBtn").addEventListener("click", () => applyZoom(100));
    document.getElementById("widthToggleBtn").addEventListener("click", () => {
      applyWidthMode(pageWidthMode === "full" ? "a4" : "full");
    });
    document.addEventListener("keydown", (e) => {
      if (!e.altKey || !document.body.classList.contains("is-sheet-view")) return;
      const code = e.code || "";
      if (code === "Equal" || code === "NumpadAdd" || e.key === "=" || e.key === "+") {
        e.preventDefault(); applyZoom(pageZoom + 10);
      } else if (code === "Minus" || code === "NumpadSubtract" || e.key === "-" || e.key === "_") {
        e.preventDefault(); applyZoom(pageZoom - 10);
      } else if (code === "Digit0" || code === "Numpad0" || e.key === "0") {
        e.preventDefault(); applyZoom(100);
      }
    });
    window.NISMTooltip.init();
    updateTooltipButton();

    document.getElementById("themeBtn").addEventListener("click", () => {
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
      navigate();
    });
    document.getElementById("ttToggleBtn").addEventListener("click", () => {
      window.NISMTooltip.setEnabled(!window.NISMTooltip.isEnabled());
      updateTooltipButton();
    });
    // Unified sidebar toggle: desktop collapses/expands, mobile slides drawer!
    document.getElementById("menuBtn").addEventListener("click", () => {
      if (window.innerWidth <= 960) {
        document.getElementById("sidebar").classList.toggle("open");
        document.getElementById("sidebarBackdrop").classList.toggle("show");
      } else {
        applySidebarCollapsed(!document.body.classList.contains("sidebar-collapsed"));
      }
    });
    document.getElementById("sbCollapseBtn").addEventListener("click", () => {
      applySidebarCollapsed(true);
    });
    const sbCloseBtn = document.getElementById("sbCloseBtn");
    if (sbCloseBtn) {
      sbCloseBtn.addEventListener("click", () => {
        document.getElementById("sidebar").classList.remove("open");
        document.getElementById("sidebarBackdrop").classList.remove("show");
      });
    }
    document.getElementById("sidebarBackdrop").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("show");
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        location.hash = "#" + btn.getAttribute("data-route");
      });
    });

    window.addEventListener("scroll", updateReadProgress, { passive: true });
    setupSearch();
    window.addEventListener("hashchange", navigate);
    navigate();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
