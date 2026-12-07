# Antigravity Project Rules & Guidelines: Idle Apocalypse Endgame Planner

This configuration file defines mandatory developer and agent guidelines for working on the **Idle Apocalypse - Endgame Planner** repository (formerly *Idle Apocalypse - Nether Costs Calculator*).

---

## 🏛️ 1. Core Architecture & Constraints

1. **Single-File Architecture**:
   - The primary application logic, styles, markup, and embedded icons must live in `endgame_planner.html`.
   - **Zero External Dependencies**: Do not introduce npm runtime dependencies, external script tags (e.g. CDNs, remote polyfills), or external CSS frameworks. (Google Fonts `<link>` is progressive enhancement with system fallbacks.)
   - **100% Offline Capability**: The application must run completely self-contained in any browser via hosted PWA or direct `file://` without an internet connection or web server.
2. **Asset Handling**:
   - WebP image assets stored in `assets/` must be embedded into `endgame_planner.html` as Base64 Data URIs (`data:image/webp;base64,...`) within the `ICONS` object.
   - When assets are updated, run `scratch/inject_base64.ps1` and verify with `scratch/verify_base64.ps1`.
3. **State Persistence**:
   - Unified user state is stored in browser `localStorage` under `idle_apoc_endgame_state_v1` (with automatic one-time migration from legacy `idle_apoc_nether_costs_state_v2` and `idle_apoc_lesleys_place_state_v1`).
   - Always sanitize loaded or imported state via `sanitizeAndMergeState()` and `sanitizeAndMergeLpState()` to guarantee backward compatibility and clean schema migration.
4. **Dual-URL & PWA Compatibility**:
   - Both `https://idleplanner.turbofool.com` (primary) and `https://idle-apocalypse-nether-calculator.pages.dev` (legacy, active indefinitely) are served from this single repository via CloudFlare Pages.
   - Preserve same-origin `200` rewrites in `_redirects` (`/`, `/endgame`, `/nether_costs`, `/lesleys_place`) and keep `manifest.json` (`start_url: "/"`, `scope: "/"`) and `sw.js` (`CACHE_NAME`, root + legacy route caching) synchronized across all releases.

---

## 🌿 2. Git Branching, Versioning & Push Policy

1. **Multi-Machine & Multi-IDE Synchronization Policy**:
   - Because this project may be developed across multiple workstations and IDEs, agents must maintain awareness of potential remote commits.
   - **Check at the Start of New Conversations**: Always run `git fetch origin` and check `git status` at the beginning of a conversation or when newly activated in a workspace to ensure the local repository reflects updates made from other machines.
   - **Time-Elapsed Liveness Checks**: Within an ongoing conversation, check `git fetch origin` before starting a major modification batch if significant time (e.g. >1–2 hours or resumption after inactivity) has elapsed since the last interaction. Avoid excessive polling during active, back-and-forth turns.
   - **Reconciliation Protocol**: If remote commits exist (`git status` reports local is behind `origin/dev`), fast-forward or reconcile with user awareness before applying local edits.
2. **Branch & Push Rules**:
   - **Strict `dev` Branch Target**: All feature work, bug fixes, and experiments must be performed on and pushed to the `dev` branch.
   - **Do NOT push to `main`** unless the user explicitly instructs you to perform a release merge or push to `main`.
   - Before pushing or committing, verify active branch (`git branch --show-current`).
3. **Version Promotion & Tags**:
   - Pre-release versions on `dev` must follow the format `vX.Y.Z-beta.N` (e.g. `v2.0.1-beta.1`).
   - Official production releases on `main` use clean Semantic Versioning `vX.Y.Z`.
   - Always synchronize `const APP_VERSION = "vX.Y.Z";` in `endgame_planner.html` (updates `<span id="app-version">`) and `const CACHE_NAME = 'endgame-planner-cache-vX.Y.Z';` in `sw.js`.
4. **Commit Message Standards**:
   - Follow Conventional Commits format:
     - `feat: ...` for new user-facing features or calculations
     - `fix: ...` for bug fixes
     - `docs: ...` for documentation updates
     - `style: ...` for layout, styling, and aesthetic adjustments
     - `refactor: ...` for code reorganization without behavior changes
     - `test: ...` for test scripts and verification routines
     - `chore: ...` for asset injection, release promotion, maintenance, or configuration

---

## 📚 3. Documentation Synchronization Protocol

1. **Mandatory Specification Updates**:
   - Whenever any functional change, UI modification, math formula adjustment, or architectural refactor is made, **always update `PROJECT_MASTER.md`** immediately to keep documentation in sync.
   - `PROJECT_MASTER.md` is the single source of truth for calculations, algorithms, UI palettes, PWA/URL architecture, and developer workflows.
2. **Public Documentation Updates**:
   - Update `README.md` whenever public instructions, features, URLs, or user guides change.

---

## 🌐 4. Modern Web Guidance Standard

1. **Mandatory Pre-Implementation Check**:
   - Before implementing or modifying HTML, CSS, DOM interactions, or client-side JavaScript APIs, consult the `modern-web-guidance` skill:
     ```sh
     npx -y modern-web-guidance@latest search "<query>"
     npx -y modern-web-guidance@latest retrieve "<id>"
     ```
2. **Native Web & Baseline Standards**:
   - Prefer modern, native Web Platform features that are **Baseline Widely Available** (e.g., native `<dialog>`, HTML Popover API, CSS `:has()`, Container Queries, native CSS nesting, CSS custom properties, dynamic viewport units).
   - Never compromise the **zero-dependency single-file offline constraint**—adapt Modern Web Guidance recommendations to pure vanilla HTML/CSS/JS without external CDN script imports.

---

## 🧪 5. Testing & Verification Procedures

1. **Math Logic Verification**:
   - Before committing changes affecting cascading summon logic, deficits, or creature drop yields, run the standalone math test runner (`node` on Linux/macOS or `cscript //nologo scratch/test_math.js` on Windows).
2. **Asset Integrity Verification**:
   - If asset icons or Base64 strings are modified, verify matching binary hashes (`powershell -File scratch/verify_base64.ps1` or equivalent hash check against `assets/`).
3. **Browser & PWA Testing**:
   - Verify layout responsiveness on both desktop and mobile viewports across both Nether Calculator and Lesley's Place modes.
   - Verify toast notifications, `localStorage` save/load and migration, unified JSON Import/Export, legacy domain banner (`?legacy_preview=1`), and Service Worker / Manifest registration.
