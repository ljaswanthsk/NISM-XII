/* =====================================================================
   NISM Series XII — Viewport-Smart Scrollable Hover Tooltip Engine
   - Uses window.NISM_DATA.terms (277 terms + 106+ aliases, single 'meaning')
   - Compact bounded box: max-width 340px, max-height 240px, internal scroll
   - Case-sensitive triggerMap (fixes DPS vs DPs collision!)
   - Context-aware disambiguation (PE=Put in Ch 6/derivs, RE=Rights in Ch 3,
     MD=Macaulay Duration in Ch 5, PM skipped after clock digits like 3:30 PM)
   - SVG-safe SKIP_TAGS + ancestor closest() shield + try/catch localStorage
   ===================================================================== */

(function () {
  const LS_KEY = "nism_tooltips_on";
  const SKIP_TAGS = new Set(["CODE", "PRE", "SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "BUTTON", "SVG", "PATH", "TEXT", "TSPAN"]);

  let termsById = new Map();
  let triggerMap = new Map(); // case-sensitive trigger -> default term object
  let regex = null;
  let tooltipEl = null;
  let hideTimer = null;
  let activeEl = null;
  let isPinned = false;
  let enabled = true;
  try { enabled = localStorage.getItem(LS_KEY) !== "false"; } catch {}

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function initData() {
    const terms = (window.NISM_DATA && window.NISM_DATA.terms) || [];
    const triggers = [];
    termsById.clear();
    triggerMap.clear();

    for (const t of terms) {
      termsById.set(t.id, t);
      const names = [t.term, ...(t.aliases || [])];
      for (const raw of names) {
        const clean = raw.trim();
        if (!clean || clean.length < 2) continue;
        // Strip parenthetical note like "PE (Option)" from auto-trigger list
        if (clean.includes("(Option)")) continue;
        if (!triggerMap.has(clean)) {
          triggerMap.set(clean, t);
          triggers.push(clean);
        }
      }
    }
    // Longest triggers first so "Basis of Allotment" matches before "Basis", "Zero Coupon Zero Principal" before "Zero Coupon"
    triggers.sort((a, b) => b.length - a.length);
    const pattern = triggers.map(escapeRegExp).join("|");
    // Word-boundary safe match (case-sensitive!)
    regex = pattern ? new RegExp(`(?<![A-Za-z0-9])(${pattern})(?![A-Za-z0-9])`, "g") : null;
  }

  function createTooltipDOM() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement("div");
    tooltipEl.className = "nism-tooltip";
    tooltipEl.setAttribute("role", "tooltip");
    tooltipEl.innerHTML = `
      <div class="tt-head">
        <div style="min-width:0">
          <div class="tt-title-row">
            <span class="tt-abbr"></span>
            <span class="tt-cat"></span>
          </div>
          <div class="tt-full"></div>
        </div>
        <button class="tt-close" type="button" title="Close (Esc)" aria-label="Close tooltip">×</button>
      </div>
      <div class="tt-body"></div>
      <div class="tt-foot">
        <span class="tt-page"></span>
        <span class="tt-hint">Scroll inside · Click term to pin</span>
      </div>
    `;
    document.body.appendChild(tooltipEl);

    tooltipEl.addEventListener("mouseenter", () => clearTimeout(hideTimer));
    tooltipEl.addEventListener("mouseleave", () => {
      if (!isPinned) scheduleHide();
    });
    tooltipEl.querySelector(".tt-close").addEventListener("click", (e) => {
      e.stopPropagation();
      hide(true);
    });
    return tooltipEl;
  }

  function resolveTerm(el) {
    const id = el.getAttribute("data-term-id");
    if (id && termsById.has(id)) return termsById.get(id);
    const txt = (el.textContent || "").trim();
    if (txt === "PE" && el.closest('[data-term-context="derivatives"]')) {
      return termsById.get("pe_option") || triggerMap.get(txt);
    }
    return triggerMap.get(txt) || null;
  }

  function position(anchor) {
    const tt = tooltipEl;
    const rect = anchor.getBoundingClientRect();
    const pad = 12;
    const gap = 8;

    const ttW = Math.min(340, window.innerWidth - pad * 2);
    tt.style.width = ttW + "px";
    const ttH = Math.min(240, tt.scrollHeight || 190);

    const spaceBelow = window.innerHeight - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    let top;
    if (spaceBelow >= Math.min(ttH, 160) || spaceBelow >= spaceAbove) {
      top = Math.min(rect.bottom + gap, window.innerHeight - ttH - pad);
    } else {
      top = Math.max(pad, rect.top - ttH - gap);
    }

    let left = rect.left;
    if (left + ttW > window.innerWidth - pad) {
      left = window.innerWidth - ttW - pad;
    }
    if (left < pad) left = pad;

    tt.style.top = Math.round(top) + "px";
    tt.style.left = Math.round(left) + "px";
  }

  function show(anchor, pinned = false) {
    if (!enabled) return;
    const term = resolveTerm(anchor);
    if (!term) return;
    clearTimeout(hideTimer);

    const tt = createTooltipDOM();
    if (activeEl && activeEl !== anchor) activeEl.classList.remove("is-active");
    activeEl = anchor;
    isPinned = pinned;
    anchor.classList.add("is-active");

    tt.querySelector(".tt-abbr").textContent = term.term;
    tt.querySelector(".tt-cat").textContent = term.category;
    tt.querySelector(".tt-full").textContent = term.full_form;
    const body = tt.querySelector(".tt-body");
    body.textContent = term.meaning;
    body.scrollTop = 0;
    tt.querySelector(".tt-page").innerHTML = `Workbook: <strong>${escapeHtml(term.page)}</strong>`;
    tt.querySelector(".tt-hint").textContent = pinned ? "Pinned · Esc or × to close" : "Scroll inside · Click to pin";

    tt.classList.toggle("pinned", pinned);
    tt.classList.add("visible");
    position(anchor);
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!isPinned) hide(false);
    }, 190);
  }

  function hide(force = false) {
    clearTimeout(hideTimer);
    if (isPinned && !force) return;
    isPinned = false;
    if (activeEl) {
      activeEl.classList.remove("is-active");
      if (activeEl.id === "globalSearch") {
        activeEl.removeAttribute("data-term-id");
      }
      activeEl = null;
    }
    if (tooltipEl) {
      tooltipEl.classList.remove("visible", "pinned");
    }
  }

  const SHORT_CAPS = new Set(["CD", "CP", "DP", "PD", "AP", "TM", "CM", "IA", "PM", "MB", "PE", "CE", "RE", "OI", "SR", "FV", "MP", "MD", "CC", "CB", "MF", "XR"]);

  function annotateNode(root) {
    if (!regex || !root) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has((p.tagName || "").toUpperCase())) return NodeFilter.FILTER_REJECT;
        if (p.closest("svg, code, pre, button, select, textarea, .nism-term, .no-tooltip, .nism-tooltip, .search-wrap, .sidebar")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    for (const node of nodes) {
      const text = node.nodeValue;
      const parentEl = node.parentElement;
      const isDeriv = !!parentEl?.closest?.('[data-term-context="derivatives"]');
      const isPrimary = !!parentEl?.closest?.('[data-term-context="primary"]');
      const isMF = !!parentEl?.closest?.('[data-term-context="mutual-funds"]');

      regex.lastIndex = 0;
      let frag = null;
      let lastIdx = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        const matched = match[0];
        const start = match.index;
        const before = text.slice(0, start);
        const after = text.slice(start + matched.length);

        // Guard short caps words
        if (SHORT_CAPS.has(matched.toUpperCase()) && matched !== matched.toUpperCase()) {
          continue;
        }
        // Skip "PM" when it means clock time (e.g., "3:30 PM", "2:00 PM")
        if (matched === "PM" && /\d\s*$/.test(before)) {
          continue;
        }
        // Restrict bare "RE" to Primary Markets context (avoids CSCRF Regulated Entity & Real Estate!)
        if (matched === "RE" && !isPrimary) {
          continue;
        }
        // Restrict bare "MD" to Mutual Funds context (avoids Managing Director!)
        if (matched === "MD" && !isMF) {
          continue;
        }
        // Skip "PE" when it means Private Equity in PE/VC, VC/PE, or "Promoters, PE"
        if (matched === "PE" && !isDeriv) {
          if (/^\s*\/\s*VC\b/i.test(after) || /\bVC\s*\/\s*$/i.test(before) || /Promoters,\s*$/i.test(before)) {
            continue;
          }
        }

        const term = (matched === "PE" && isDeriv) ? termsById.get("pe_option") : triggerMap.get(matched);
        if (!term) continue;

        if (!frag) frag = document.createDocumentFragment();
        if (start > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, start)));
        }
        const span = document.createElement("span");
        span.className = "nism-term";
        span.setAttribute("tabindex", "0");
        span.setAttribute("data-term-id", term.id);
        span.textContent = matched;
        frag.appendChild(span);
        lastIdx = start + matched.length;
      }

      if (frag) {
        if (lastIdx < text.length) frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        node.parentNode.replaceChild(frag, node);
      }
    }
  }

  function applyEnabledState() {
    document.body.classList.toggle("tooltips-on", enabled);
    document.body.classList.toggle("tooltips-off", !enabled);
    if (!enabled) hide(true);
  }

  function bindGlobalEvents() {
    document.addEventListener("mouseover", (e) => {
      if (!enabled || isPinned) return;
      const t = e.target.closest(".nism-term");
      if (t) show(t, false);
    });
    document.addEventListener("mouseout", (e) => {
      if (!enabled || isPinned) return;
      const t = e.target.closest(".nism-term");
      if (t) {
        const rel = e.relatedTarget;
        if (rel && (rel.closest(".nism-tooltip") || rel === t)) return;
        scheduleHide();
      }
    });
    document.addEventListener("focusin", (e) => {
      if (!enabled || isPinned) return;
      const t = e.target.closest(".nism-term");
      if (t) show(t, false);
    });
    document.addEventListener("focusout", (e) => {
      if (!enabled || isPinned) return;
      if (e.target.closest(".nism-term")) scheduleHide();
    });
    document.addEventListener("click", (e) => {
      if (!enabled) return;
      if (e.target.closest(".sr-item")) return; // handled by global search!
      const t = e.target.closest(".nism-term");
      if (t) {
        e.preventDefault();
        e.stopPropagation();
        if (isPinned && activeEl === t) {
          hide(true);
        } else {
          show(t, true);
        }
        return;
      }
      if (tooltipEl && !e.target.closest(".nism-tooltip")) {
        hide(true);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hide(true);
        return;
      }
      if ((e.key === "Enter" || e.key === " ") && document.activeElement?.classList?.contains("nism-term")) {
        e.preventDefault();
        const t = document.activeElement;
        if (isPinned && activeEl === t) hide(true);
        else show(t, true);
      }
    });
    window.addEventListener("resize", () => {
      if (activeEl && tooltipEl && tooltipEl.classList.contains("visible")) position(activeEl);
    });
    window.addEventListener("scroll", () => {
      if (activeEl && tooltipEl && tooltipEl.classList.contains("visible")) {
        if (isPinned) {
          position(activeEl);
        } else {
          hide(false);
        }
      }
    }, { passive: true });
  }

  function searchTerms(q) {
    const terms = (window.NISM_DATA && window.NISM_DATA.terms) || [];
    const s = (q || "").trim().toLowerCase();
    if (!s) return terms.slice(0, 20);
    return terms.filter((t) => {
      return (
        t.term.toLowerCase().includes(s) ||
        t.full_form.toLowerCase().includes(s) ||
        t.category.toLowerCase().includes(s) ||
        (t.aliases || []).some((a) => a.toLowerCase().includes(s)) ||
        t.meaning.toLowerCase().includes(s)
      );
    }).slice(0, 25);
  }

  function setEnabled(val) {
    enabled = !!val;
    try { localStorage.setItem(LS_KEY, enabled ? "true" : "false"); } catch {}
    applyEnabledState();
    return enabled;
  }

  function init() {
    initData();
    createTooltipDOM();
    applyEnabledState();
    bindGlobalEvents();
  }

  window.NISMTooltip = {
    init,
    annotate: annotateNode,
    search: searchTerms,
    isEnabled: () => enabled,
    setEnabled,
    showForTermId(id, anchor) {
      const term = termsById.get(id);
      if (!term || !anchor) return;
      anchor.setAttribute("data-term-id", id);
      show(anchor, true);
    },
    getAllTerms: () => (window.NISM_DATA && window.NISM_DATA.terms) || [],
    hide: () => hide(true),
  };
})();
