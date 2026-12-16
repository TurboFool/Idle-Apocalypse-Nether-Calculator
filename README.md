# Idle Apocalypse - Endgame Planner

A self-contained, offline-ready Progressive Web App (PWA) companion for the mobile game *Idle Apocalypse*.

**Idle Apocalypse - Endgame Planner** (`v2.0.1`) unifies the **Nether Costs Calculator** and the **Lesley's Place Planner** into a single zero-dependency HTML application—helping you plan cascading Nether Creature summons, Doomsday Device (DDD) runs, Tear Trades, Pies & Casseroles, and Shiny Skins.

- **Primary URL**: https://idleplanner.turbofool.com
- **Legacy URL** *(remains active indefinitely)*: https://idle-apocalypse-nether-calculator.pages.dev

---

## 🚀 Features

### Nether Costs Calculator
- **Cascading Summon Engine**: Automatically computes how many Netherlings, Demons, and Mountains you need to summon to cover target costs, accounting for downstream resource chains (Flames for Demons, Crystals for Mountains, and total Orbs).
- **Action Plan & Sequential Roadmap**: Context-aware status banners (*Goal Achievable!* vs *Goal Not Yet Reachable*) paired with a step-by-step roadmap detailing the exact summoning order, drop yields, and collapsible natural-language math breakdown.
- **Two-Way Creature Upgrade Levels & Shiny Skins**: Select creature levels (`[1][2][3]`) directly in the Upgrades & Modifiers panel with bidirectional sync to checklist goals, plus toggleable **Shiny Skins** (`+3` drop yield each), **Nether Pie** (`0–3`), and **Bounty** (`+1`).
- **Custom Goals Engine**:
  - **Live Summon Progress Tracking**: Summoning creatures via `+` / `-` automatically updates remaining progress on tracked goals with visual progress bars, manual steppers, and completion confirmation prompts.
  - **Complementary / Surplus Goals**: Designate goals where creature drops remain as inventory surplus rather than being consumed.
  - **Quick Target & Saved Custom Goals**: Plan ad-hoc combinations or save reusable custom targets under the **Custom** tab.
- **Auto-Deduct on Goal Achievement**: Optional toolbar toggle that deducts resource costs from on-hand inventory when marking goals achieved (and refunds them if undone).

### Lesley's Place Planner *(Spoiler-Gated Endgame Module)*
- **Spoiler Gate**: Protected behind an opt-in confirmation modal so players who haven't reached Lesley's Place yet aren't spoiled. Can be re-locked anytime from the header.
- **DDD Counter & Tear Multiplier**: Tracks Doomsday Device activations with automatic $\min(\max(1, \text{DDD}), 10)$ Tear Trade multiplier and an **Activate DDD (New Run)** reset workflow (optionally resetting Nether Calculator run-specific state while preserving permanent Pies and Shiny Skins).
- **Earn vs. Spend Planning**:
  - **Tear Trades (Earn)**: All 7 sequential trade chains (Soul, Time, Nether, Champion, Dark Energy, Apocalypse Damage, Gem; 167 base Tears) with cascading Planned / Completed tracking.
  - **Pies & Casseroles (Spend)**: All 21 Pies across 5 categories (18,277 total Tears) with sequential level unlocking, `# Shinies` requirement indicators, and `Auto-deduct Tears on Purchase`.
  - **Shiny Skins (Spend)**: All 27 Shiny Skins (2,055 total Tears) with Planned / Owned tracking, search/filter pills, and auto-deduct support.
- **Bidirectional Cross-Module Sync**: Changes to the **12 Nether Tear Trades** (including automatic DDD-multiplied Tear crediting/reversal and symmetric `Auto-deduct on achieve`), **Nether Pie (`0–3`)**, and **Nether Creature Shiny Skins** automatically stay synchronized between the Nether Calculator and Lesley's Place.

### Offline-First, Privacy & PWA Support
- **Installable PWA on Both Domains**: Install to home screen or desktop from either `idleplanner.turbofool.com` or `idle-apocalypse-nether-calculator.pages.dev` with full offline caching (`sw.js`) and automatic update detection.
- **100% Local Persistence**: All state stays in your browser's `localStorage` (`idle_apoc_endgame_state_v1`) with automatic one-time migration from legacy `nether_costs` v2 and standalone `lesleys_place` v1 beta data on the same origin.
- **Unified JSON Import / Export**: Export `endgame_planner_backup.json` to move data between devices or migrate from the legacy `pages.dev` domain to `idleplanner.turbofool.com`. Imports support both unified backups and legacy `nether_costs` v2 backups.
- **Single-File Portable Download**: Download `endgame_planner.html` and open it directly via `file://` in any browser with zero server setup.

---

## 🛠️ How to Use

1. **Open the App**:
   Visit https://idleplanner.turbofool.com (or open [endgame_planner.html](endgame_planner.html) locally in any modern desktop or mobile browser).
2. **Nether Calculator Mode**:
   - Enter your on-hand **Orbs**, **Flames**, **Crystals**, and **Stars**.
   - Configure **Nether Pie**, **Bounty**, creature levels, and **Shiny Skins** in *Upgrades & Modifiers*.
   - Click **Target** on standard goals, **Quick Target**, or **Saved Custom Goals** to see your summoning roadmap and orb deficit.
   - Use `+` / `-` summon buttons and click **Achieved** as you progress.
3. **Lesley's Place Mode**:
   - Click the **Lesley's Place** tab in the header and confirm the spoiler prompt.
   - Set your current **DDD** count and **Tears On Hand**, plan **Tear Trades** under *Earn*, and budget **Pies & Casseroles** or **Shiny Skins** under *Spend*.
4. **Migrating from the Legacy URL**:
   Because browser `localStorage` is scoped per domain, users moving from `idle-apocalypse-nether-calculator.pages.dev` to `idleplanner.turbofool.com` can click **Export** on the legacy site, open `https://idleplanner.turbofool.com`, and click **Import** (and optionally reinstall the PWA on the new address). The legacy URL remains active indefinitely for anyone who prefers not to move.

---

## 🔒 Security & Offline Architecture (Base64 Images)

### Why is there Base64 data inside the HTML file?
`endgame_planner.html` is built as a **completely self-contained, single-file application**. To run 100% offline, load instantaneously, and avoid broken third-party image hosts, all in-app game icons (resources and creatures) are embedded directly inside the HTML as **Base64 Data URIs** (`data:image/webp;base64,...`).

### Is it safe?
**Yes.** These Base64 strings are purely the raw binary bytes of the WebP image assets in `assets/` encoded as text so browsers render them inline. They do not execute code or make network calls.

### How to verify the images yourself
The repository includes a PowerShell verification script in `scratch/`:

1. Open PowerShell in the repository root.
2. Run:
   ```powershell
   powershell -File scratch/verify_base64.ps1
   ```
3. The script hashes the raw WebP files in `assets/` and compares them directly against the embedded Base64 strings inside `endgame_planner.html`:
   ```text
   crystal matches expected base64 exactly.
   orb matches expected base64 exactly.
   mountain matches expected base64 exactly.
   ...
   ```

---

## 📂 Project Structure

```text
├── assets/                  # Source WebP game icons & PWA PNG icons (192/512)
├── reference/               # Source game data spreadsheet & code reference
│   ├── Idle Apocalypse Nether Raw Data.xlsx
│   └── code_sample.html
├── scratch/                 # Developer helper, asset verification & math test scripts
│   ├── find_scrolls.ps1     # Parses wiki documents for scroll text
│   ├── inject_base64.ps1    # Encodes assets/ and updates endgame_planner.html
│   ├── test_math.js         # Standalone cascade math verification runner
│   └── verify_base64.ps1    # Security verification script comparing assets/ vs HTML
├── endgame_planner.html     # Self-contained unified Endgame Planner application (v2.0.1)
├── _redirects               # CloudFlare Pages 200 rewrites (/, /endgame, /nether_costs, /lesleys_place)
├── manifest.json            # PWA Web App Manifest (start_url: "/", scope: "/")
├── sw.js                    # PWA Service Worker (Network-First HTML, Cache-First assets)
├── GEMINI.md                # Developer & AI agent standards
├── PROJECT_MASTER.md        # Master technical specification & architecture guide
└── README.md                # Public project documentation
```
