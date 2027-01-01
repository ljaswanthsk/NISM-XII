# NISM Series XII — Interactive Visual Revision Guide

100% offline-ready, single-file-per-module web app built strictly from the official **NISM-Series-XII Securities Markets Foundation Workbook (March 2026 edition, printed pp. 14–224)**. Zero external CDN calls, zero `fetch()` calls (works both by double-clicking `index.html` locally and hosted on GitHub Pages).

## What's Inside
- **6 Continuous Single-Page Chapters (`#ch1`–`#ch6`):** Exact visual replicas of the Revision Guide PDFs with **39 inline vector SVGs**, **7 high-resolution charts**, no page breaks, no running headers/footers, quick-jump section bars, and `@media print` A4 support.
- **277 Beginner-Friendly Hover Tooltips (`data/terms.json` + `js/data_bundle.js`):** Single merged plain-English `meaning` inside a bounded scrollable popover card (`max 340×240 px`), case-sensitive & context-aware (`PE` = Put European in Ch 6/derivatives vs P/E elsewhere; `RE` = Rights Entitlement in Ch 3; `MD` = Macaulay Duration in Ch 5; `PM` skipped on clock times like `3:30 PM`; `DPS` vs `DPs` cleanly separated). Click/tap or press `Enter`/`Space` to pin, `Esc` to close, global `Tooltips ON/OFF` toggle, plus `/` or `Ctrl+K` global search.
- **Reference Hub (`#reference`):** 7 tabs — **Formulas (34)**, **Numbers & Timelines**, **Circulars (18)**, **Full Forms (100+) & Glossary (74)**, **Flip-Card Flashcards (277)**, **Traps (18) & ⚠ VERIFY Log (23)**, and **Interactive Top 25 Checklist**.
- **Practice Quiz Bank (`#quiz`):** **500 unique workbook-only MCQs** (`50 / 100 / 100 / 100 / 100 / 50` exact exam weightage, `0` duplicates, balanced A–D key, `87` worked calculations). Tooltips stay hidden during attempts; instant Right/Wrong feedback + full explanation + distractor logic + page reference; keyboard `A–D` / `←` / `→`; filter by chapter, type, unanswered, wrong/weak, or bookmarked.
- **Timed 100-Q Full Mock Test (`#mock`):** Real NISM exam pattern (2-hour countdown, 60% pass target, no negative marking, 100-button question palette, flag-for-review, chapter breakdown, full 100-Q answer review).
- **Progress & Weak-Area Dashboard (`#progress`):** Everything saves locally in browser `localStorage` (zero login, zero backend).
- **Themes & Layout:** Light mode default + Dark mode toggle, **Full-width default** chapter layout with **`Full`/`A4` width toggle**, **Zoom In/Out controls (`80%–170%`, `10%` steps, `Alt + +/-/0`)** with crisp vector reflow and pixel-accurate tooltips, collapsible desktop sidebar, and responsive tablet/mobile drawer (`×` button & `Esc`).

## Running Offline
Double-click `index.html` in any modern browser — no Python, Node, or internet needed.

## Publishing Free on GitHub Pages
1. Create a new **public** repository on GitHub named **`NISM-XII`** under account **`ljaswanthsk`** (`https://github.com/ljaswanthsk/NISM-XII`).
2. Upload the **contents** of this `04 Web App/` folder (`index.html`, `.nojekyll`, `README.md`, `css/`, `js/`, `data/`, `scripts/`) directly to the root of the `main` branch (via GitHub web upload or `git push`):
   ```bash
   cd "04 Web App"
   git init && git add . && git commit -m "NISM Series XII Revision Guide"
   git branch -M main
   git remote add origin https://github.com/ljaswanthsk/NISM-XII.git
   git push -u origin main
   ```
3. In the repository on GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Wait ~1–2 minutes. Your live HTTPS URL will appear at:
   https://ljaswanthsk.github.io/NISM-XII/
6. Open it on laptop, tablet, or phone (bookmark / "Add to Home Screen").

## Rebuilding Data Bundles (Optional)
- Rebuild tooltips bundle: `python3 scripts/build_terms.py`
- Rebuild MCQs bundle: handled from source Python modules via `build_mcqs_bundle.py` (outputs `data/mcqs.json` & `js/mcqs_bundle.js`).
