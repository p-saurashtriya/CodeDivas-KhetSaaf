KhetSaaf: Product Requirements Document (PRD)

HLT-WM-10 · Sustainability · Team Divas · HyperLearningTech Winter Hackathon '26

0. Instructions for the AI agent
This PRD is the source of truth. If a design (Stitch export) conflicts with it, follow the PRD and tell the user.
Build one milestone at a time (section 12). Run and test it, commit, push, then stop and report.
Do not add features, statistics or claims that are not written here.
Keep the planner logic separate from the UI.
1. Problem

After paddy is harvested, farmers often have 10–25 days to clear straw and sow wheat. If the baler or truck is late, burning becomes the fastest way out. Booking a machine does not ensure that the field is cleared before its sowing deadline, that bales are lifted, or that a buyer has space.

2. Solution

One shared plan for baling, trucks and buyer space. The farm with the earliest sowing deadline goes first, farms that cannot be served are shown with a reason, and the plan changes when a baler breaks.

Tagline: "Clear every field before sowing day".

3. Users and flows

No login. A role switcher changes the view.

Role	Flow
Nodal officer (primary)	Views dashboard → books for a farmer without a phone → runs plan → approves or changes it → breaks a baler → applies new plan
Farmer	Fills booking form → sees pickup date, status, cost and earnings
Operator	Sees today's jobs → taps Start → taps Done
Buyer	Sets daily capacity and price → sees incoming bales → confirms weight
4. Scope

Must: landing screen, sample data, planner, officer dashboard, booking order vs our plan, break a baler, farmer booking, operator status.
Should: buyer screen, truck trips, village depot, farmer cost screen.
Later (only if all else works): route map, Hindi and Punjabi, phone location.
Out of scope: real payments, SMS or calls, login, offline mode, government integrations.

5. Screens
Landing: full-screen paddy field hero (licensed or own image, no watermark), dark green gradient, chip "HLT-WM-10 · Sustainability", headline, line "One plan for balers, trucks and buyers, so straw gets collected instead of burnt.", buttons "Open planner" and "Book pickup", then three steps: Book, Plan, Collect.
Officer dashboard: big numbers for Missed farms, To collect (t), Truck km (calculated, never hardcoded); toggle "Booking order / Our plan"; farm cards (name, village, acres, deadline, assigned day and baler, status, reason); buttons "Run plan", "Approve", "Break a baler", "Book for farmer". The officer can change a farm's assigned day or baler; warn if it misses the deadline.
Replan result: what broke, counts of moved, unchanged and missed farms, every farm with old and new day, button "Apply new plan".
Farmer booking: name, village, acres, harvest date, sowing deadline; then confirmation with date, status and bill.
Operator: baler selector, all jobs for today, Start and Done. Only the next job has an active Start.
Buyer: daily capacity, price per tonne, incoming loads (each 10 t or less), confirm measured weight.

A "Sample data" badge is visible on app screens. Payments are labelled "Demo only".

States: no farms yet; invalid input (blank, zero or negative acres; deadline before harvest); plan not run; all balers broken (every pending farm Missed); buyer full (send to depot); success after booking.

6. Data model
Farm: id, name, village, x, y (km), acres, harvestDate, deadline, bookedOrder, status
Baler: id, name, x, y, working
Truck: capacity 10 t
Buyer: x, y, dailyCapacityT, pricePerT
Depot: x, y, storedT
Job: farmId, balerId, date, status, reason

Status: Booked → Scheduled → Baling → Baled → Delivered; or Missed. "At risk" is a flag when the assigned date is the deadline or one day before it.

7. Planner rules
For each date from today, take farms that are harvested, unbaled and have deadline >= that date.
"Our plan": sort by deadline, then booking order.
"Booking order": sort by bookedOrder only, skipping farms whose deadline has passed.
Each working baler takes one farm per day, in that order. If two balers are free, give the farm to the nearer one.
A farm whose deadline passes without baling is Missed, with the reason "No baler free before the sowing deadline".
On breakdown, keep completed jobs and replan the rest.
After baling, split bales into truck loads of up to 10 t, group nearby farms where capacity allows, and send them to the buyer. Anything above the buyer's daily capacity goes to the depot.
Distances are straight lines between sample coordinates.
8. Sample data (use the same on every screen)

Today: 4 November 2026. Straw: 2 t per acre (editable sample value; add a cited source before presenting it as fact). Balers: A and B. Buyer: capacity 30 t per day.

Booked	Farmer	Village	x, y (km)	Acres	Tonnes	Harvested	Deadline
1	Sukhwinder Gill	Dyalpur	6, 4	10	20	3 Nov	8 Nov
2	Manjit Sandhu	Kishanpura	2, 3	5	10	3 Nov	9 Nov
3	Gurmeet Kaur	Kotli	4, 7	6	12	3 Nov	7 Nov
4	Harpreet Singh	Kishanpura	2, 2	8	16	3 Nov	4 Nov

Balers start at (0, 0), buyer at (10, 5), depot at (3, 3).

9. Acceptance tests
Booking order: 4 Nov Sukhwinder, Manjit; 5 Nov Gurmeet. Harpreet is Missed (1 missed).
Our plan: 4 Nov Harpreet, Gurmeet; 5 Nov Sukhwinder, Manjit (0 missed).
Break Baler B on 4 Nov before any job starts: Harpreet 4 Nov, Gurmeet 5, Sukhwinder 6, Manjit 7. Moved 3, unchanged 1, missed 0.
Break both balers: all four farms Missed, no crash.
Set buyer capacity to 20 t: on 4 Nov, 28 t is baled, 20 t goes to the buyer and 8 t to the depot.
New booking: Balwinder Singh, 7 acres, harvested 4 Nov, deadline 7 Nov, gets a date on or before 7 Nov.
10. Money (sample rates)

Per tonne: buyer pays ₹1,800, baling ₹1,000, transport ₹500. Example, 7 acres (14 t): ₹25,200 − ₹14,000 − ₹7,000 = ₹4,200 to the farmer. Show negative results too.

11. Design and animation
Colours: deep green #12351F, lime #D3E9A0, off-white #F6F4EC; amber for at risk, red for missed.
Serif headings (Alegreya), sans-serif body (PT Sans).
Mobile first at 360px; no horizontal scrolling; text at least 14px; buttons at least 48px.
Status uses icon and words, not colour alone.
Animations: farm cards reorder smoothly (AutoAnimate), big numbers count, status fades, buttons press, slow hero zoom and text fade-up. Under 600ms except the hero zoom. Respect prefers-reduced-motion.
12. Tech and milestones (one commit each)

Stack: React, Vite, Tailwind, localStorage, Vitest; deploy on Vercel or Netlify.

App setup, theme, role switcher, landing screen
Sample data, planner and tests 1–4
Officer dashboard
Break a baler and replan screen
Booking order vs our plan comparison
Farmer booking and officer booking
Operator status tracking
Buyer screen, truck loads, depot, cost screen
Animations and phone testing
README: setup, planner rules, sample-data note, limits, AI tools and libraries used
13. Success measures and limits

Measures: farms cleared on time, missed farms, planning time, truck km, tonnes received against buyer space. Limits: sample data, not field tested. The app cannot add machines or raise straw prices. Tracking needs a phone and internet.
