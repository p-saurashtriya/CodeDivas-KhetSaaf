---
name: "KhetSaaf — Village Crop Residue Planning"
description: "Calm, earthy, high-contrast mobile-first design system built for outdoor legibility on basic phones across Indian villages."
---

## Overview

KhetSaaf coordinates crop residue baling and pickup across village officers, farmers, machine operators, and straw buyers. Designed for outdoor use on basic Android phones under bright sunlight, the interface pairs calm, earthy warmth with unmistakable contrast and generous touch targets. Every screen prioritizes scannable hierarchy, plain language, and zero visual clutter.

## Colors

The palette anchors on deep forest green (`#12351F`) for primary actions and high-contrast headings, light lime (`#D3E9A0`) for active highlights and on-track states, and warm off-white (`#F6F4EC`) as the primary canvas ground. Semantic status colors use deep amber for at-risk farms and crisp red for missed deadlines, always paired with an icon and text label.

- **Primary (`#12351F`):** Deep forest green for primary buttons, active tabs, and key emphasis.
- **Secondary (`#D3E9A0`):** Light lime for highlighted selections, on-track badges, and moved-farm callouts.
- **Surface (`#F6F4EC`):** Warm off-white ground that reduces harsh glare outdoors, paired with `#FFFFFF` cards for clear separation.
- **Warning (`#9A3412` / `#FEF3C7`):** High-contrast amber for at-risk sowing deadlines.
- **Error (`#BA1A1A` / `#FFDAD6`):** High-contrast red for missed pickups and broken baler alerts.

```yaml
colors:
  primary: "#12351F"
  on-primary: "#FFFFFF"
  primary-container: "#D3E9A0"
  on-primary-container: "#12351F"
  secondary: "#3C4C14"
  on-secondary: "#FFFFFF"
  secondary-container: "#D3E9A0"
  on-secondary-container: "#12351F"
  surface: "#F6F4EC"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F0EEE6"
  surface-container: "#EAE8E0"
  surface-container-high: "#E4E3DB"
  on-surface: "#1B1C17"
  on-surface-variant: "#424842"
  outline: "#727972"
  outline-variant: "#C2C8C0"
  warning: "#9A3412"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  success: "#12351F"
  on-success: "#FFFFFF"
  success-container: "#D3E9A0"
  on-success-container: "#12351F"
```

## Typography

**Alegreya** brings warm, trustworthy authority to serif headings and big dashboard numbers. **PT Sans** handles all body copy, form labels, and buttons with open counters and high legibility at small sizes on basic phone screens. **PT Mono** supports tabular IDs and weights where needed.

```yaml
typography:
  display-lg:
    fontFamily: "Alegreya"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alegreya"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alegreya"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alegreya"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Alegreya"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "PT Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
```

## Layout & Spacing

A single-column mobile-first fluid layout (`max-w-md mx-auto`) prevents sideways scrolling on 360px–390px screens. All spacing follows a strict 8px base grid (with a 4px micro step for icon-to-label gaps). Cards use `16px` internal padding and `16px` vertical gaps between cards.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
```

## Elevation & Depth

Tonal layering replaces heavy drop shadows. Primary cards sit on `surface-container-lowest` (`#FFFFFF`) over the `surface` (`#F6F4EC`) canvas with a subtle `1px` `outline-variant` border for crisp outdoor edge definition. Sticky bottom action bars use a clean top border and solid `surface` background—never glassmorphism or backdrop blur.

## Shapes

Cards use generous `16px` rounded corners (`rounded-lg`) for a calm, approachable feel. Buttons and form inputs use `12px` (`rounded-md`) and always maintain a minimum `48px` touch target height. Role switchers and status badges use `full` (`9999px`) pill corners.

```yaml
rounded:
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and brief (`120ms`) so basic phones remain responsive with zero lag. Only color, background, and opacity transition on interactive states.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, calm, and practical. Write in plain English suitable for rural field officers, farmers, and operators.
- **Status Badges:** Never rely on color alone. Every status badge pairs a Material Symbols icon with a short text label (e.g., `check_circle` + "On track", `warning` + "At risk", `error` + "Missed", `swap_horiz` + "Moved").
- **Buttons:** Minimum `48px` height (`min-h-[48px]`). Action labels start with verbs ("Run plan", "Break a baler", "Book pickup", "Start", "Done", "Confirm weight").
- **No Clutter:** No stock photos, no decorative badges, no horizontal overflow.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
