# Design Reference — KhetSaaf (Stitch Export)

Extracted unchanged from `stitch_khetsaaf_residue_planner.zip` (copied from `C:\Users\SAMSUNG\Downloads\stitch_khetsaaf_residue_planner.zip` into the project root; original files and ZIP were left untouched and unedited).

> **Source of truth:** `PRD.md` wins in any conflict with these design files.

---

## Folder Contents

**Design system file (top level):**
- `khetsaaf_design_system.md`

**Screens (6 of 6 present — none missing):**

| Subfolder | Files | Matches PRD Screen |
|---|---|---|
| `landing/` | `code.html`, `screen.png`, `images/image_1.png` | Landing |
| `officer-dashboard/` | `code.html`, `screen.png` | Officer dashboard |
| `replan-result/` | `code.html`, `screen.png` | Replan result |
| `farmer-booking/` | `code.html`, `screen.png` | Farmer booking |
| `operator-jobs/` | `code.html`, `screen.png` | Operator |
| `buyer-receiving/` | `code.html`, `screen.png` | Buyer |

---

## Conflicts with `PRD.md` (PRD Wins)

### Global / Cross-Screen Conflicts

1. **`"Sample data"` badge missing on most app screens** — PRD §5 requires a `"Sample data"` badge visible on app screens. It is present only in `farmer-booking/code.html` and missing in `officer-dashboard`, `replan-result`, `operator-jobs`, and `buyer-receiving`.
2. **Design system motion rules vs. PRD §11** — `khetsaaf_design_system.md` restricts transitions to `120ms`/`200ms` of color, background, and opacity only. PRD §11 specifies AutoAnimate card reordering, counting big numbers, status fades, button press feedback, slow hero zoom, and text fade-up (under `600ms` except the hero zoom), respecting `prefers-reduced-motion`.
3. **Design system `"No stock photos"` note vs. PRD §5** — `khetsaaf_design_system.md` line 191 says `"No stock photos"`. PRD §5 explicitly requires a full-screen paddy field hero image (licensed or own, no watermark) on the landing screen.
4. **Missing referenced assets in design system** — `khetsaaf_design_system.md` references `@components/*.html` files that are not included in the export ZIP, and lists `PT Mono` (not requested in PRD §11, which specifies `Alegreya` and `PT Sans`).
5. **Font fallback mismatch** — All exported `code.html` files configure `Alegreya` with fallback `'sans-serif'` instead of `'serif'` (PRD §11 specifies serif headings).
6. **Hardcoded relative links** — Internal links in the exported HTML point to `../officer-dashboard/OfficerDashboard.html`, etc., while the actual files are named `code.html`. (The built React app will use its role switcher / client-side navigation instead.)
7. **Status labels diverge from PRD §6** — Several screens use labels like `"On track"`, `"Confirmed"`, `"Current job"`, `"Up next"`, `"In progress"`, and `"Completed"` instead of the PRD status model: `Booked → Scheduled → Baling → Baled → Delivered; or Missed`, with `"At risk"` as a flag when the assigned date is the deadline or one day before it.
8. **Single-column fixed max-width (`max-w-md`)** — Useful as a mobile-first `360px` reference; desktop layout can remain clean and responsive without horizontal scroll.
9. **Inline CDN scripts / mock JS** — Exported HTML uses Tailwind Play CDN and static mock JS for demonstration only; the real app will separate planner logic from UI (`src/planner/`).

---

### Per-Screen Conflicts

#### 1. `landing/`
- **Files:** `code.html`, `screen.png`, `images/image_1.png`
- **Matches PRD:** Chip (`"HLT-WM-10 · Sustainability"`), headline (`"Clear every field before sowing day"`), line (`"One plan for balers, trucks and buyers, so straw gets collected instead of burnt."`), buttons (`"Open planner"`, `"Book pickup"`), and three steps (`Book`, `Plan`, `Collect`).
- **Conflicts / Notes:**
  - `images/image_1.png` is a portrait harvested paddy field photo with a tractor and straw bales and **no visible watermark**. Verify license/ownership before final submission, and handle crop/framing carefully on wide desktop viewports (PRD §5: *"licensed or own image, no watermark"*).
  - Static export lacks the slow hero zoom and text fade-up animation (PRD §11).

#### 2. `officer-dashboard/`
- **Files:** `code.html`, `screen.png`
- **Conflicts:**
  - **Wrong baler count & naming:** Header says `"3 Balers active"` and cards mention `"Baler #1"` / `"Baler #2"`. PRD §8 defines **2 balers: `A` and `B`**.
  - **Wrong / hardcoded metrics:**
    - `"Our plan"` shows `42 t` instead of `58 t` (20 + 10 + 12 + 16 t across the 4 sample farms).
    - `"Booking order"` shows `58 t` while marking 1 farm missed (16 t), making the two tab totals inconsistent.
    - `"84 km"` and `"118 km"` are hardcoded. PRD §5 requires *"Truck km (calculated, never hardcoded)"*.
  - **Wrong deadline for Harpreet Singh:** Shows `"Sowing: 5 Nov"` in both tabs; PRD §8 specifies **4 Nov**.
  - **Wrong `"Booking order"` schedule & missing farm:** Omits **Sukhwinder Gill** entirely (only 3 farms shown) and orders Manjit first (`4 Nov`), Harpreet (`6 Nov`), Gurmeet (`7 Nov`). PRD §8 & Test 1 require: booked order 1 Sukhwinder, 2 Manjit, 3 Gurmeet, 4 Harpreet → `4 Nov` Sukhwinder & Manjit; `5 Nov` Gurmeet; **Harpreet is `Missed`** (`1 missed`) with reason `"No baler free before the sowing deadline"`.
  - **Incorrect `"At risk"` flag on Gurmeet (`Booking order`) / missing baler assignments:** Assigned baler name is missing on several cards. Under PRD §6, `"At risk"` applies when assigned date is the deadline or 1 day before it (e.g., Harpreet on 4 Nov with deadline 4 Nov).
  - **Ungrounded claim / invented labels:** `"Next to Harpreet's field; saves 18 km truck travel"` (not derived from PRD rules) and `"Kishanpura Cluster"` header label.
  - **Missing required actions:** Only `"Break a baler"` and `"Run plan"` exist. PRD §5 requires **`"Run plan"`**, **`"Approve"`**, **`"Break a baler"`**, and **`"Book for farmer"`**, plus the ability to **change a farm's assigned day or baler** with a deadline-miss warning.
  - **Missing `"Sample data"` badge** and missing PRD states (no farms yet, plan not run, all balers broken).
  - **`"Run plan"` button** only toggles back to the static `"Our plan"` tab instead of running the planner.

#### 3. `replan-result/`
- **Files:** `code.html`, `screen.png`
- **Conflicts:**
  - **Wrong baler count & naming:** Says `"Baler #2 breakdown · 2 balers active"` and uses `Baler #1`, `Baler #2`, `Baler #3`. PRD §8 & Test 3 have **2 balers (`A` and `B`)**; breaking Baler `B` leaves **1 active baler (`A`)**.
  - **Wrong replan output & counts:** Shows `Moved: 2`, `Unchanged: 2`, `Missed: 0` (Sukhwinder 5→6, Gurmeet 4→5, Harpreet 4 kept, Manjit 5 kept). PRD Test 3 (break Baler `B` on `4 Nov` before any job starts) requires: **Harpreet `4 Nov` (unchanged), Gurmeet `5 Nov` (moved), Sukhwinder `6 Nov` (moved), Manjit `7 Nov` (moved)** → **`Moved: 3, Unchanged: 1, Missed: 0`**.
  - **Summary metric mismatch:** Shows `Moved`, `Missed`, `Truck km` instead of `Moved`, `Unchanged`, `Missed` (PRD §5).
  - **Hardcoded / invented metrics:** `"96 km"` and `"+12 km truck travel"` instead of calculated distance.
  - **Wrong deadline for Harpreet Singh:** Shows `"Sowing: 5 Nov"` instead of **4 Nov** (PRD §8).
  - **Missing `"Sample data"` badge**, `"Missed"` status card/list section, and all-balers-broken state (PRD §5 & Test 4).

#### 4. `farmer-booking/`
- **Files:** `code.html`, `screen.png`
- **Matches PRD:** `"Sample data"` badge is present; money math matches PRD §10 (7 acres / 14 t → ₹25,200 − ₹14,000 − ₹7,000 = ₹4,200); `"Demo only"` label is present.
- **Conflicts:**
  - **Default harvest date mismatch:** Pre-fills `"2 Nov"` instead of `"4 Nov"` (PRD Test 6: Balwinder Singh, 7 acres, harvested `4 Nov`, deadline `7 Nov`).
  - **Text inputs instead of date inputs:** Harvest day and sowing deadline use `type="text"`, with no validation error state for blank/zero/negative acres or deadline before harvest (PRD §5).
  - **Confirmation always visible & hardcoded:** Shown before form submission with hardcoded `"Pickup date: 5 Nov"` and `"Baler #1 arrives 2 days before your wheat sowing deadline"` (should come from the planner and use baler `A`/`B`).
  - **Status wording:** Badge says `"Confirmed"` instead of PRD status (`Booked` / `Scheduled`).
  - **Negative-earning display:** Mock script does not handle invalid inputs or display negative results (PRD §10 requires showing negative results if costs exceed buyer payment).

#### 5. `operator-jobs/`
- **Files:** `code.html`, `screen.png`
- **Conflicts:**
  - **Missing baler selector:** PRD §5 explicitly requires a **baler selector** (to switch between Baler `A` and Baler `B`). Header hardcodes `"Baler #1 · Today, 4 Nov"`.
  - **Wrong jobs for `4 Nov`:** Shows **3 jobs** on one baler (Harpreet 16 t, Gurmeet 12 t, Manjit 10 t = 38 t). PRD §7 & Test 2 specify **each working baler takes one farm per day**: on `4 Nov`, Harpreet and Gurmeet are baled across Balers `A` and `B`, and Manjit is scheduled for `5 Nov`.
  - **Invented times and landmarks:** `08:30 AM`, `11:30 AM`, `02:00 PM`, `"North Canal Rd"`, `"Near Tube Well #4"`, and `"East Bund Rd"` are not in `PRD.md`.
  - **Wrong status labels:** Uses `"Current job"`, `"Up next"`, `"In progress"`, `"Completed"` instead of PRD §6 (`Scheduled → Baling → Baled`).
  - **Button gating bug:** Job 1 enables both `Start` and `Done` simultaneously, and marking `Done` never activates `Start` on the next job (PRD §5: *"Only the next job has an active Start."*).
  - **Missing `"Sample data"` badge.**

#### 6. `buyer-receiving/`
- **Files:** `code.html`, `screen.png`
- **Conflicts:**
  - **Wrong / non-editable capacity:** Shows read-only `"120 / 160 t"`. PRD §8 sets buyer capacity to **30 t per day** (Test 5 tests changing it to **20 t**), and PRD §3 & §5 require the buyer to **set** daily capacity and price per tonne.
  - **Non-editable price:** `"₹1,800"` matches PRD §10, but is display-only rather than editable.
  - **Invented plant name, truck IDs, and weights:** `"Satluj Biomass Plant"`, `"Truck PB-03-4812"` (9.8 t), and `"Truck PB-03-1190"` (8.2 t, ₹14,760) are not derived from PRD sample data/planner rules (on `4 Nov` with 28 t baled across Harpreet 16 t and Gurmeet 12 t, loads split into ≤ 10 t trucks).
  - **Missing village depot overflow & buyer-full state:** PRD §5, §7 & Test 5 require sending tonnes above daily capacity to the **depot** (e.g., capacity `20 t` on `4 Nov` → `20 t` to buyer, `8 t` to depot). No depot UI appears here.
  - **Missing `"Sample data"` badge** and missing **`"Demo only"`** label on the payment figure (`₹14,760`).
  - **Mock confirm action** does not recalculate payment from the edited measured weight input or validate invalid weights.

---

## Visual Elements Worth Keeping as Reference
- Color palette (`#12351F` deep green, `#D3E9A0` lime, `#F6F4EC` off-white, high-contrast amber and red containers).
- Typography pairing (`Alegreya` headings + `PT Sans` body + `tabular-nums` for figures).
- Clean `1px` bordered white cards on off-white canvas, `16px` card radius, `12px` button/input radius, `min-h-12` (`48px`) tap targets, pill status badges with icon + text.
- Mobile-first hierarchy and sticky bottom action bars on officer/replan views.
