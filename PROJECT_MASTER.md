# Idle Apocalypse - Endgame Planner (Project Master Document)

This master document describes the scope, design philosophy, technical architecture, mathematical models, cross-module synchronization, PWA & dual-URL hosting architecture, UI standards, versioning conventions, and developer guidelines for **Idle Apocalypse - Endgame Planner** (evolved from the *Idle Apocalypse Nether Costs Calculator*).

It is designed to give any human developer, new LLM assistant, or contributor an immediate and complete understanding of the project's intent and codebase.

---

## 📌 1. Project Scope & Intent

### Core Purpose
**Idle Apocalypse - Endgame Planner** (`v2.0.1`) is a standalone, browser-based Progressive Web App (PWA) companion for the mobile game *Idle Apocalypse*. It unifies two complementary endgame planning modules inside a single self-contained HTML file (`endgame_planner.html`):

1. **Nether Costs Calculator**: Automates cascading summon math for Nether creatures (**Netherlings**, **Nether Demons**, and **Nether Mountains**) and resources (**Nether Orbs**, **Nether Flames**, **Nether Crystals**, and **Nether Stars**), factoring in on-hand inventory, modifiers (Nether Pie, Bounty, Shiny Skins, Creature Levels), standard goals (Creatures, Scrolls, DDD, Lesley Trades), Quick Target, and Saved Custom Goals.
2. **Lesley's Place Planner** *(Spoiler-Gated)*: Plans post-DDD Tear income and spending across **7 Tear Trade chains** (with automatic DDD multiplier), **21 Pies & Casseroles** (with `# Shinies` requirement checks), and **27 Shiny Skins**, with bidirectional synchronization of shared upgrades and trades back to the Nether Calculator.

### Hosted URLs
- **Primary Canonical URL**: `https://idleplanner.turbofool.com`
- **Legacy URL (Active Indefinitely)**: `https://idle-apocalypse-nether-calculator.pages.dev`

Both domains are attached to the same single CloudFlare Pages project and serve the identical application and full PWA functionality. Because `localStorage` and Service Workers are origin-scoped, the legacy domain displays a dismissible notice banner recommending the new primary URL while reassuring users the legacy address remains active indefinitely.

### Primary Goals & Constraints
1. **Self-Contained & 100% Offline**: The entire application lives inside a single file (`endgame_planner.html`). It has **zero build tools** and **zero external runtime script or CSS framework dependencies** (Google Fonts is progressive enhancement with local fallbacks).
2. **Instant & Fast**: Loads instantaneously on mobile or desktop browsers, whether installed as a PWA or opened directly from disk via `file://`.
3. **Data Security & Privacy**: User data stays 100% client-side in browser `localStorage`. Unified JSON Import/Export enables effortless backups and cross-device/cross-domain transfer.
4. **Rich Aesthetic Experience**: Dark fantasy UI with glowing accent colors, custom typography, micro-animations, spoiler-safe onboarding, and mobile-hardened responsive layouts.

---

## 🏗️ 2. Architecture & Technical Design

### File & Directory Structure
```text
Idle-Apocalypse-Nether-Calculator/
├── GEMINI.md                 # Antigravity agent & project guidelines configuration
├── PROJECT_MASTER.md         # Master technical specification & developer guide (this document)
├── README.md                 # Public repository documentation
├── endgame_planner.html      # Unified single-file application (Nether + Lesley's Place + Base64 Assets)
├── _redirects                # CloudFlare Pages 200 rewrites (/, /endgame, /nether_costs, /lesleys_place)
├── manifest.json             # PWA web app manifest (start_url: "/", scope: "/")
├── sw.js                     # PWA Service Worker (Network-First navigation, Cache-First assets)
├── assets/                   # Source WebP game icons & PWA PNG app icons
│   ├── Nether_Orb_Icon.webp
│   ├── Nether_Flame_Icon.webp
│   ├── Nether_Crystal_Icon.webp
│   ├── Nether_Star_Icon.webp
│   ├── Netherling_Icon.webp
│   ├── Nether_Demon_Icon.webp
│   ├── Nether_Mountain_Icon.webp
│   ├── icon-192.png
│   └── icon-512.png
├── reference/                # Game spreadsheets & template code samples
│   ├── Idle Apocalypse Nether Raw Data.xlsx
│   └── code_sample.html
└── scratch/                  # Maintenance & developer verification scripts
    ├── inject_base64.ps1     # Encodes assets/ WebP icons to Base64 in endgame_planner.html
    ├── verify_base64.ps1     # Validates Base64 strings against assets/ binary hashes
    ├── diff_base64.ps1       # Inspects Base64 mismatches in endgame_planner.html
    ├── test_math.js          # Standalone cascade math test runner
    └── find_scrolls.ps1      # Wiki document parser
```

### Single-File Application Architecture
- **HTML Document**:
  - **Legacy Domain Banner (`#legacyMigrationBanner`)**: Shown only when `ENABLE_LEGACY_MIGRATION_BANNER === true` and hosted on legacy domains (`LEGACY_HOSTNAMES` / `host.includes("nether")` / `?legacy_preview=1`), permanently dismissible via `localStorage` key `idle_apoc_legacy_banner_dismissed`.
  - **Sticky Header (`.header`)**: Brand identity, version pill (`#app-version`), 2-tab mode switcher (`Nether Calculator` | `Lesley's Place`), action toolbar (`Instructions`, `Export`, `Import`, `Reset`, and `Lock Spoiler` when Lesley's Place is unlocked), plus mobile collapsible budget bar (`#lp-mobile-header-ext`) when in Lesley's Place mode.
  - **Nether View (`#nether-view`)**: Left panel (Modifiers, On-Hand Inventory, Nether Requirements / Action Roadmap / Creature Summons & Yields) and Right panel (Quick Target & Goals Checklist Grid).
  - **Lesley's Place View (`#lesley-view`)**: Left panel / mobile collapsible drawer (DDD Count & Tear Multiplier, Tears On Hand, Budget Summary, Run Controls) and Right panel (Earn/Spend segmented navigation for Tear Trades, Pies & Casseroles, and Shiny Skins).
  - **Native Modals (`<dialog>`) & Notifications**: `#instructionsModal` (spoiler-aware dual-tab guide), `#customGoalModal`, `#goalCompleteConfirmModal`, `#spoilerGateModal`, `#dddNewRunModal`, floating `#scrollToTopBtn`, and `#toastNotification`.
- **Embedded CSS**: Defined inside `<style>` tags in `<head>`. Uses CSS custom properties for dark fantasy color palettes, resource glows, and dynamically measured `--app-header-h` / `--mobile-header-h` offsets (`ResizeObserver`).
- **Embedded Base64 Assets**: Stored in JavaScript object `ICONS` as WebP Data URIs (`data:image/webp;base64,...`).

### Unified State Store & Persistence Engine
- **Primary `localStorage` Key**: `idle_apoc_endgame_state_v1` (Schema Version `3`).
- **Unified Payload Structure**:
  ```javascript
  {
      schemaVersion: 3,
      activeModule: "nether",     // "nether" | "lesley" (forced to "nether" if !lesleysUnlocked)
      lesleysUnlocked: false,     // Spoiler gate status
      nether: {
          onHand: { orbs: 0, flames: 0, crystals: 0, stars: 0 },
          completedGoals: {},
          selectedGoals: {},
          pieLevel: 0,            // 0-3 (synced with lesleysPlace.pies.nether_pie.owned)
          bountyEnabled: false,
          shinySkins: {           // Synced with lesleysPlace.skins (netherling, nether_demon, nether_mountain)
              netherling: false,
              demon: false,
              mountain: false
          },
          hideCompleted: false,
          autoDeductOnAchieve: false,
          activeCategory: "All",
          searchQuery: "",
          modifiersExpanded: true,
          showMathDetails: false,
          transientGoal: {
              active: false,
              collapsed: true,
              trackProgress: true,
              isComplementary: false,
              cost: { orbs: 0, flames: 0, crystals: 0, stars: 0 },
              creatures: { netherling: 0, demon: 0, mountain: 0 },
              progress: { netherling: 0, demon: 0, mountain: 0 }
          },
          customGoals: []
      },
      lesleysPlace: {
          dddCount: 1,
          tearsOnHand: 0,
          autoDeductOnPurchase: false,
          trades: { /* chainId -> { planned, completed } */ },
          pies: { /* pieId -> { owned, planned } */ },
          skins: { /* skinId -> { owned, planned } */ },
          ui: {
              activeTab: "trades",
              tradeCategory: "All",
              pieCategory: "All",
              skinFilter: "All",
              skinSearch: "",
              hideCompletedTrades: false,
              hideMaxedPies: false
          }
      }
  }
  ```
- **Sanitization & Automatic Migration**:
  - `sanitizeAndMergeState(parsed)` and `sanitizeAndMergeLpState(parsed)` guarantee clean defaults and schema forward/backward compatibility.
  - On first load without `idle_apoc_endgame_state_v1`, `loadStateFromLocalStorage()` automatically migrates same-origin legacy data from `idle_apoc_nether_costs_state_v2` and/or standalone beta `idle_apoc_lesleys_place_state_v1` (auto-unlocking Lesley's Place if legacy Lesley data exists, and preserving Lesley-only state without clobbering it).
- **Unified JSON Backups**:
  - **Export**: Downloads `endgame_planner_backup.json` containing the full `schemaVersion: 3` payload.
  - **Import**: Auto-detects unified `schemaVersion: 3` backups as well as legacy `nether_costs_backup.json` (`v2`) backups.

### Bidirectional Cross-Module Synchronization
Three shared progression elements stay synchronized in real time via `syncNetherToLesley(sourceType, payload)` and `syncLesleyToNether(sourceType, options)`:
1. **Nether Tear Trades (12 tiers)**: `lesley_flames_100`..`lesley_stars_50` in Nether Calculator ↔ `lpState.trades.nether.completed` in Lesley's Place.
   - Interactive Achieve/Unachieve toggles from the Nether Calculator credit or subtract `sum(tier.tears * getMultiplier())` in `lpState.tearsOnHand` across all newly changed sequential tiers (quietly when Lesley's Place is spoiler-locked, keeping toast notifications spoiler-free).
   - `state.autoDeductOnAchieve` applies symmetrically and cascade-aware across both Nether Calculator and Lesley's Place interactive trade toggles (deducting/refunding Flames, Crystals, and Stars only for newly changed tiers). Non-interactive bulk syncs (startup migration, import, reset, DDD activation, and Reset Trades) never credit/subtract Tears or deduct/refund Nether resources.
   - Nether Calculator `Target` (`state.selectedGoals`) and Lesley's Place `Plan` (`lpState.trades.nether.planned`) remain intentionally independent so players can plan a full DDD run in Lesley's Place while targeting individual next trades in Nether Calculator.
2. **Nether Pie (`0–3`)**: `state.pieLevel` ↔ `lpState.pies.nether_pie.owned` (modifying Nether Pie from Nether Calculator Modifiers does not deduct/refund Tears).
3. **Nether Shiny Skins**: `state.shinySkins` (`netherling`, `demon`, `mountain`) ↔ `lpState.skins` (`netherling`, `nether_demon`, `nether_mountain`). Toggling a Shiny Skin from Nether Calculator Modifiers updates `owned` (and clears `planned = false` when owned) in Lesley's Place without deducting/refunding Tears.

### Dual-URL CloudFlare Pages & PWA Architecture (`_redirects`, `manifest.json`, `sw.js`)
- **Single Repo / Dual Domain**: Both `https://idleplanner.turbofool.com` (primary) and `https://idle-apocalypse-nether-calculator.pages.dev` (legacy, active indefinitely) point to the same CloudFlare Pages deployment.
- **Same-Origin `200` Rewrites (`_redirects`)**:
  - `/`, `/endgame`, `/endgame/`, `/nether_costs`, `/nether_costs/`, `/nether_costs.html`, `/lesleys_place`, `/lesleys_place/`, and `/lesleys_place.html` all rewrite with HTTP `200` to `/endgame_planner.html`.
  - Avoiding cross-origin `301`/`302` redirects preserves existing users' `localStorage` and installed PWAs on the legacy domain.
- **Web App Manifest (`manifest.json`)**:
  - Uses `"start_url": "/"` and `"scope": "/"` with root-relative icon paths (`/assets/icon-192.png`, `/assets/icon-512.png`), functioning identically on both domains and across trailing-slash routes.
- **Service Worker (`sw.js`)**:
  - Registered at root scope (`navigator.serviceWorker.register('/sw.js', { scope: '/' })`) only over `http:`/`https:` so standalone `file://` usage never throws registration errors.
  - **Pre-cache (`CACHE_NAME = 'endgame-planner-cache-v2.0.1'`)**: Pre-caches `/`, `/endgame_planner.html`, `/endgame`, `/nether_costs`, `/manifest.json`, and PWA icons, normalizing any redirected responses (`normalizeResponse`) so CloudFlare Pages Pretty URLs redirects never fail `cache.put()`.
  - **Navigation / HTML (`Network-First`)**: Fetches fresh HTML over network on launch/refresh, updates cache safely, and falls back offline across `/`, `/endgame_planner.html`, `/endgame`, `/nether_costs`, and `/lesleys_place` (with `{ ignoreSearch: true }` matching).
  - **Static Assets (`Cache-First`)**: Serves icons, manifest, and cached fonts instantaneously with network fallback.
  - **Auto-Update**: Calls `reg.update()` on page load; activates immediately via `skipWaiting()` + `clients.claim()` and reloads cleanly on `controllerchange`.

---

## 🧮 3. Mathematical Models

### A. Nether Cascading Summon Engine (`calculateCosts()`)

#### 1. Dynamic Drop Rates
For each creature type $c$:
$$\text{Drop Yield}(c) = \text{BaseDrop}(c, \text{Level}) + \text{PieLevel} + (\text{BountyEnabled} ? 1 : 0) + (\text{ShinySkin}(c) ? 3 : 0)$$

- **Netherling Base Drops**: Lvl 1: 3, Lvl 2: 5, Lvl 3: 7 (Drops: Flames)
- **Nether Demon Base Drops**: Lvl 1: 2, Lvl 2: 3, Lvl 3: 4 (Drops: Crystals)
- **Nether Mountain Base Drops**: Lvl 1: 1, Lvl 2: 2 (Drops: Stars)
- **Shiny Skin Bonus**: +3 drop yield per creature with shiny skin enabled.

*Note: Creature levels automatically upgrade when the user marks their respective level goals as "Achieved" in the checklist.*

#### 2. Top-Down Deficit & Summon Cascade
1. **Target Goal & Creature Aggregation**:
   - Sum `orbs`, `flames`, `crystals`, `stars` across all selected standard goals, saved custom goals, and active Quick Target.
   - Sum remaining target creature requirements across active targets:
     $$\text{Remaining Target}(c) = \max(0, \text{Target}(c) - (\text{TrackProgress} ? \text{Progress}(c) : 0))$$
2. **Stars Deficit $\rightarrow$ Mountain Summons**:
   $$\text{Star Deficit} = \max(0, \text{Target Stars} - \text{OnHand Stars})$$
   $$\text{Mountains For Stars} = \lceil \text{Star Deficit} / \text{Mountain Yield} \rceil$$
   $$\text{Mountains To Summon} = \max(\text{Target Mountains}, \text{Mountains For Stars})$$
   $$\text{Additional Crystals Required} = \text{Mountains To Summon} \times 12$$
3. **Crystals Deficit $\rightarrow$ Demon Summons**:
   $$\text{Total Crystals Needed} = \text{Target Crystals} + \text{Additional Crystals Required}$$
   $$\text{Crystal Deficit} = \max(0, \text{Total Crystals Needed} - \text{OnHand Crystals})$$
   $$\text{Demons For Crystals} = \lceil \text{Crystal Deficit} / \text{Demon Yield} \rceil$$
   $$\text{Demons To Summon} = \max(\text{Target Demons}, \text{Demons For Crystals})$$
   $$\text{Additional Flames Required} = \text{Demons To Summon} \times 10$$
   $$\text{Additional Orbs Required (Demons)} = \text{Demons To Summon} \times 3$$
4. **Flames Deficit $\rightarrow$ Netherling Summons**:
   $$\text{Total Flames Needed} = \text{Target Flames} + \text{Additional Flames Required}$$
   $$\text{Flame Deficit} = \max(0, \text{Total Flames Needed} - \text{OnHand Flames})$$
   $$\text{Netherlings For Flames} = \lceil \text{Flame Deficit} / \text{Netherling Yield} \rceil$$
   $$\text{Netherlings To Summon} = \max(\text{Target Netherlings}, \text{Netherlings For Flames})$$
   $$\text{Additional Orbs Required (Netherlings)} = \text{Netherlings To Summon} \times 1$$
5. **Orbs Deficit**:
   $$\text{Total Orbs Needed} = \text{Target Orbs} + \text{Demon Orbs Cost} + \text{Netherling Orbs Cost}$$
   $$\text{Orb Deficit} = \max(0, \text{Total Orbs Needed} - \text{OnHand Orbs})$$

### B. Lesley's Place Tear Economy
- **Tear Trade Multiplier**:
  $$\text{Multiplier} = \min(\max(1, \text{DDD Count}), 10)$$
- **Sequential Trade Chains**: 7 chains (Soul, Time, Nether, Champion, Dark Energy, Apocalypse Damage, Gem; 167 base Tears total). Marking tier $k$ as Planned or Completed cascades sequentially through tiers $1..k$.
- **Pies & Casseroles**: 21 Pies across 5 categories (18,277 total Tears) with sequential level unlocking, `# Shinies` requirement indicators, and optional `Auto-deduct Tears on Purchase`.
- **Shiny Skins**: 27 Skins (2,055 total Tears) with Planned / Owned tracking and optional auto-deduct.
- **Projected Tear Budget**:
  $$\text{Projected Tears} = \text{Tears On Hand} + \text{Planned Uncompleted Trade Tears}$$
  $$\text{Surplus / Deficit} = \text{Projected Tears} - (\text{Planned Pie Tears} + \text{Planned Skin Tears})$$

---

## 🎨 4. UI & Design System Standards

### Palette & Themes
- **Background**: `#0d0a12` (Deep Void Dark)
- **Panel Background**: `#14101e` with border `rgba(168, 85, 247, 0.2)`
- **Accent Color**: `#8b5cf6` (Vibrant Nether Purple)
- **Resource Colors**:
  - **Orbs**: `#d8b4fe` (Glow: `rgba(168, 85, 247, 0.4)`)
  - **Flames**: `#ea580c` (Glow: `rgba(234, 88, 12, 0.4)`)
  - **Crystals**: `#06b6d4` (Glow: `rgba(6, 182, 212, 0.4)`)
  - **Stars**: `#eab308` (Glow: `rgba(234, 179, 8, 0.4)`)

### Typography
- **Headings / Titles**: `'Cinzel', serif` (Fantasy aesthetic)
- **Body Text**: `'Plus Jakarta Sans', sans-serif` (Modern sans-serif)
- **Numbers / Digits**: `'Space Mono', monospace` (Clean, aligned numbers)

### Key UX & Modern Web Architecture Highlights
1. **Header Mode Switcher & Spoiler Gate**:
   - Persistent `[Nether Calculator | Lesley's Place]` mode switcher in `.header`.
   - Clicking **Lesley's Place** before unlocking opens `<dialog id="spoilerGateModal">`; confirming persists `lesleysUnlocked: true` and reveals the Lesley's Place tab inside `#instructionsModal` plus a `Lock Spoiler` button.
2. **Nether Calculator Controls**:
   - Interactive `+` / `-` summon buttons with live progress tracking across Quick Target and Saved Custom Goals (`#goalCompleteConfirmModal` on completion).
   - Complementary / Surplus goal toggle, seamless re-targeting of achieved custom goals, and global `Auto-deduct on achieve` toggle.
   - Bidirectional creature upgrade level pills (`[1][2][3]`), Nether Pie (`0–3`), Bounty (`+1`), and Shiny Skins (`+3`).
   - Action Plan status banners, chronological summoning roadmap, and collapsible natural-language math breakdown.
   - Full-width `.card-input-row` above balanced `[-10] [-1] [+1] [+10]` steppers preventing multi-digit truncation on all viewports.
3. **Lesley's Place Mobile & Desktop UX**:
   - Full-width 2-group **Earn** (`Tear Trades`) / **Spend** (`Pies & Casseroles`, `Shiny Skins`) segmented navigation at the top of the scrolling panel.
   - Mobile (`<= 980px`) sticky budget strip (`#lp-mobile-header-ext`) with scroll-hide hysteresis and transition lockout, collapsible DDD & Plan drawer synced dynamically via `ResizeObserver` (`--app-header-h`, `--mobile-header-h`), and floating **Top** scroll-to-top button across both modes.
   - **Activate DDD (New Run)** modal (`#dddNewRunModal`) increments DDD count, resets Lesley's Place run trades, and optionally resets Nether Calculator run-specific state while preserving permanent upgrades.
4. **Legacy Domain Notice Banner**:
   - Shown on legacy `pages.dev` hosts when `ENABLE_LEGACY_MIGRATION_BANNER = true`, recommending `idleplanner.turbofool.com` while reassuring users the legacy URL stays active indefinitely, with quick **Export Now** and permanent `×` dismiss buttons.
5. **Accessibility & Modern CSS**:
   - `color-scheme: dark`, standard `scrollbar-color` / `scrollbar-width` with WebKit fallback, `text-wrap: balance` / `pretty`, `@media (prefers-reduced-motion: reduce)`, `:focus-visible` glow rings, native `<dialog>` modals with backdrop click & `Esc` handling, `role="status"` / `aria-live="polite"` toasts, and numeric mobile input attributes.

---

## 🔖 5. Versioning & Git Conventions

### Versioning Format & Lifecycle
Follow Semantic Versioning (`MAJOR.MINOR.PATCH`):
- **Pre-Releases**: `vX.Y.Z-beta.N` (e.g., `v2.0.0-beta.2`) used on `dev` during testing.
- **Production Releases**: Clean `vX.Y.Z` (e.g., `v2.0.0`) used for official releases merged to `main`.

### Embedded Version Single Source of Truth
The version string is declared at the top of the `<script>` tag in `endgame_planner.html` and mirrored in `sw.js`:
```javascript
// endgame_planner.html
const APP_VERSION = "v2.0.1";

// sw.js
const CACHE_NAME = 'endgame-planner-cache-v2.0.1';
```
On page load (`DOMContentLoaded`), `APP_VERSION` populates `<span id="app-version">`.

### Git Branching Model
- **`main`**: Stable production release branch (deployed to both `idleplanner.turbofool.com` and `idle-apocalypse-nether-calculator.pages.dev`). Tagged with clean annotated SemVer tags (e.g., `v2.0.0`).
- **`dev`**: Active feature development and pre-release testing branch (`-beta.N` versions).

### Multi-Workstation & Multi-IDE Synchronization Policy
1. **New Conversation Check**: Always run `git fetch origin` and check `git status` when starting a session.
2. **Inactivity / Resumption Check**: Run `git fetch origin` before starting a major modification batch after inactivity (>1–2 hours).
3. **Reconciliation**: Fast-forward or reconcile with user awareness if remote commits exist on `origin/dev`.

### Release Workflow
1. **Version Promotion**: Update `APP_VERSION` in `endgame_planner.html` and `CACHE_NAME` in `sw.js` to `vX.Y.Z`.
2. **Verify & Commit on `dev`**:
   - Run math verification, Base64 verification, and browser/PWA checks.
   - Commit finalized code + documentation (`README.md`, `PROJECT_MASTER.md`, `GEMINI.md`) to `dev` and push `origin dev`.
3. **Merge to `main`**:
   ```bash
   git checkout main
   git merge dev
   git push origin main
   ```
4. **Tag & Publish GitHub Release**:
   ```bash
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin vX.Y.Z
   ```
   Publish a GitHub Release for `vX.Y.Z` with release notes and `endgame_planner.html` attached as a direct standalone download.

---

## 🛠️ 6. Developer Guidelines & Asset Management

### Modifying Image Assets
If game icon WebP images in `assets/` are replaced or updated:
1. Run the Base64 injection script from the repository root:
   ```powershell
   powershell -File scratch/inject_base64.ps1
   ```
2. Verify binary hash integrity against `endgame_planner.html`:
   ```powershell
   powershell -File scratch/verify_base64.ps1
   ```

### Key Functions Reference (`endgame_planner.html`)
| Function | Description |
| :--- | :--- |
| `calculateCosts()` | Solves cascading Nether creature summons and resource deficits. |
| `getCreatureStats(key)` | Computes creature level and current drop yield including modifiers. |
| `summonCreature(key, multiplier)` | Executes summon (`+1`) or undo (`-1`) inventory & tracked custom-goal progress math. |
| `renderInventory()` / `renderUpgradesPanel()` / `renderCalculatorSummary()` / `renderGoalsList()` | Re-renders Nether Calculator panels. |
| `renderLpAll()` / `renderTrades()` / `renderPies()` / `renderSkins()` | Re-renders Lesley's Place budget, trades, pies, and skins panels. |
| `syncNetherToLesley(sourceType, payload)` / `syncLesleyToNether(sourceType, options)` | Keeps shared Nether Trades (with Tear credits & symmetric auto-deduct), Nether Pie, and Nether Shiny Skins synchronized across modules. |
| `applyModuleVisibility()` / `switchModule(mod)` | Controls header mode switcher and `#spoilerGateModal` unlock gate. |
| `checkLegacyDomainBanner()` / `dismissLegacyBanner()` | Controls primary URL notice banner on legacy `pages.dev` hosts. |
| `loadStateFromLocalStorage()` / `saveStateToLocalStorage()` | Manages unified `idle_apoc_endgame_state_v1` persistence and one-time legacy state migration. |
| `exportData()` / `importData(event)` | Handles unified JSON backup export and backward-compatible import. |
| `openInstructions()` / `closeInstructions()` | Controls spoiler-aware `#instructionsModal`. |
| `showToast(msg)` | Displays accessible status toast notification. |

---

## 📜 7. Version History

- **`v2.0.1`** *(Production Release)*:
  - Fixed Nether Tear Trades achieved/unachieved in Nether Calculator not crediting or subtracting multiplied Tears in `lpState.tearsOnHand` (with spoiler-free toast behavior when Lesley's Place is locked).
  - Made `state.autoDeductOnAchieve` symmetric and cascade-aware across both Nether Calculator and Lesley's Place interactive Nether trade toggles without affecting non-interactive bulk resets/imports/DDD runs.
  - Fixed `toggleShinySkin()` in Nether Calculator to sync `owned` (and clear `planned` when owned) to Lesley's Place without deducting Tears from Nether Modifiers.
- **`v2.0.0`** *(Production Release)*:
  - Unified **Nether Costs Calculator** and **Lesley's Place Planner** into a single self-contained app: **Idle Apocalypse - Endgame Planner** (`endgame_planner.html`).
  - Added header mode switcher, `<dialog>` spoiler gate, spoiler-aware dual-tab instructions, and bidirectional sync for Nether Trades, Nether Pie, and Nether Shiny Skins.
  - Added DDD Activate New Run workflow with optional Nether run reset.
  - Migrated to unified `localStorage` (`idle_apoc_endgame_state_v1`) with automatic one-time migration from legacy Nether v2 and beta Lesley v1 keys, plus backward-compatible unified JSON backups (`endgame_planner_backup.json`).
  - Established `https://idleplanner.turbofool.com` as the primary URL while keeping `https://idle-apocalypse-nether-calculator.pages.dev` active indefinitely with CloudFlare `_redirects` `200` rewrites (`/`, `/endgame`, `/nether_costs`, `/lesleys_place`), root-scoped dual-URL PWA support (`manifest.json` + `sw.js`), and a reassuring dismissible primary URL banner on legacy hosts.
  - Removed standalone `lesleys_place.html` beta preview file in favor of seamless `_redirects` rewrite into `endgame_planner.html`.
- **`v1.3.1`**: Fixed desktop 3-digit On-Hand Resources truncation via dedicated `.card-input-row` layout.
- **`v1.3.0`**: Added Quick Target progress tracking, complementary goal toggle, mobile checklist toolbar responsiveness, and seamless custom goal re-targeting.
- **`v1.0.0` – `v1.2.0`**: Initial Nether Costs Calculator, PWA support, Shiny Skins, Custom Goals, Auto-Deduct, and Action Plan roadmap.

---

*This document serves as the permanent specification for the Idle Apocalypse - Endgame Planner project.*
