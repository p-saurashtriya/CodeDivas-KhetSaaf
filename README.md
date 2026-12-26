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
- **Landing hero (`src/assets/hero-paddy.png`, from `design-reference/landing/images/image_1.png`):** Exported from Google Stitch. Its embedded C2PA Content Credentials manifest (`caBX` chunk) is signed by **Google LLC — Google Media Processing Services** (`Google C2PA Core Generator Library`) and records: `"Created by Google Generative AI."` (`http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia`). No watermark or stock-photo agency metadata is present.
- **Licence note:** Because this image is AI-generated rather than a CC0/CC BY stock photograph, review Google's Generative AI / Stitch terms before redistributing outside the hackathon demo (or replace it with your own photograph).
