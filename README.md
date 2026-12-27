# KhetSaaf — Clear every field before sowing day

**HLT-WM-10 · Sustainability · Team Divas · HyperLearningTech Winter Hackathon '26**

**Live app:** https://khetsaaf.vercel.app

After paddy is harvested, farmers often have 10–25 days to clear straw and sow wheat. KhetSaaf provides one shared plan for balers, 10 t trucks, and buyer space—prioritising farms with the earliest sowing deadline, showing clear reasons when a field cannot be served, and replanning when a baler breaks.

---

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure Supabase:**
   - Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor (creates tables, Row Level Security policies, and PRD sample seed data).
   - Copy `.env.example` to `.env` (never commit `.env`) and set:
     ```env
     VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
     VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
     ```
   - Without `.env`, the app falls back to PRD sample data in session memory.
3. **Run locally:**
   ```bash
   npm run dev
   ```
4. **Run tests and production build:**
   ```bash
   npm test
   npm run build
   ```

---

## Planner rules (`src/planner/scheduler.ts`)

1. For each date starting from today (`4 Nov 2026`), take farms that are harvested, unbaled, and have `deadline >= date`.
2. **Our plan:** sort by earliest sowing deadline, then booking order.
3. **Booking order:** sort by `bookedOrder` only, skipping farms whose deadline has passed.
4. Each working baler takes one farm per day in that order; when two balers are free, the nearer baler is assigned.
5. Any farm whose deadline passes without baling is marked `Missed` with reason `"No baler free before the sowing deadline"`.
6. **Breakdown replanning:** keep completed (`Baled` / `Delivered`) jobs and replan remaining farms across working balers.
7. **Truck loads & depot:** split each day's baled straw into truck loads of up to `10 t`, grouping nearby farms where capacity allows, and route loads to the buyer. Anything above the buyer's daily capacity goes to the village depot. All distances are straight-line Euclidean distances between sample coordinates.

---

## Sample data note

All screens carry a **"Sample data"** badge and use the same PRD sample dataset (`2 t/acre` editable sample straw rate; Balers `A` and `B` starting at `(0, 0)`; Buyer at `(10, 5)` with `30 t/day` capacity; Village depot at `(3, 3)`). Sample money rates (`₹1,800/t` buyer, `₹1,000/t` baling, `₹500/t` transport) are labelled **"Demo only"**.

---

## Limits

- Uses sample data and straight-line coordinates; not field tested.
- Scheduling software cannot add machines or raise straw prices.
- Operator and live tracking require a phone and internet connection.
- No login, real payments, SMS/calls, offline mode, or government integrations (out of scope for this hackathon prototype).

---

## AI tools and libraries used

- **Libraries:** React 18, Vite 6, TypeScript, Tailwind CSS 3, `@supabase/supabase-js`, `@formkit/auto-animate`, `lucide-react`, Vitest, Testing Library.
- **Fonts:** Alegreya (headings) and PT Sans (body) via Google Fonts.
- **AI / Design tools:** Google Stitch (initial UI reference in `design-reference/`), Antigravity coding assistant.

---

## Image credit & licence

- **Landing hero (`public/hero.jpg`):** Photo by **Mazhar Arslanoglu**, https://www.pexels.com/photo/tractor-baling-hay-in-open-field-38389251/ (Pexels licence). Compressed from the original 4080 × 3060 JPEG to 1920 × 1440 (473 KB).
