# KHETSAAF🌾

Crop residue collection scheduler for village coordinators (HLT-WM-10, Sustainability).

## Problem
Farmers have about 10 to 25 days after the paddy harvest to clear fields before sowing wheat. Late balers or trucks often lead to stubble burning.

## Solution
1. **Clear the field:** balers go to the earliest sowing deadlines first.
2. **Collect the bales:** 10-tonne trucks pool neighbouring loads for buyers, with an optional village depot.

## Features
- Farm intake with residue tonnage estimates
- Deadline-first planning with a reason for missed farms
- Baler breakdown replanning
- Comparison with first-come-first-served
- Village route map
- Animated, mobile-friendly interface

## Preview
The interface presents a field-first planning experience: a large agricultural hero introduces the goal of clearing fields before the sowing day, with "Plan my village" and "See the comparison" actions. A pale-green workflow strip below highlights breakdown plans, farm intake, deadline-first balers, truck milk runs, buyer capacity, and a buffer depot.

![ParaliPlan landing-page preview](assets/paraliplan-preview.png)

## Tech stack
HTML, CSS and JavaScript in a single file. Entries are saved in the browser.

## Run
Download `index.html` and open it in a browser.

## Limitations
- Sample data and straight-line distances
- No backend; the contact form only copies the message
- Scheduling software cannot by itself solve machine shortages or low straw prices

## Image credit & licence
- **Landing hero (`public/hero.jpg`):** Hero photo by **Mazhar Arslanoglu**, https://www.pexels.com/photo/tractor-baling-hay-in-open-field-38389251/ (Pexels licence). Compressed from the original 4080 × 3060 JPEG to 1920 × 1440 (473 KB).
