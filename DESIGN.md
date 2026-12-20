---
name: "EDUCORE UZ Design System"
description: "Authoritative, modern educational technology design system for Uzbekistan's next-generation learning and examination ecosystem."
---

## Overview

**EDUCORE UZ** — *"Bilimni egalla. Imtihondan o't. Kelajagingni qur."* — is Uzbekistan's premier digital education and examination preparation ecosystem serving abituriyentlar, university students, school students, teachers, and national certificate candidates.

The design language blends **Corporate / Modern** institutional trust with **Minimalist** clarity and precision data visualization. Surfaces remain crisp and daylight-bright (`#F8FAFC` and `#FFFFFF`) to sustain long study sessions, anchored by authoritative Deep Navy (`#0A192F`), Electric Blue (`#004AD1`) for primary interactive actions, and subtle Cyan (`#008399` / `#06B6D4`) for analytical highlights and AI-tutor accents. Childish illustrations and excessive gradients are strictly avoided in favor of structured grids, clean cards, tabular metrics, and calm focus.

## Colors

The palette pairs Deep Navy institutional authority with high-clarity Electric Blue actions and subtle Cyan analytical accents, supported by neutral slate surfaces and semantic state indicators.

- **Primary (Deep Navy):** Anchors headers, brand authority, and high-trust educational surfaces.
- **Secondary (Electric Blue):** Drives primary calls to action, active navigation states, and key interactive controls.
- **Tertiary (Cyan Accent):** Highlights AI tutoring, progress milestones, and data visualization accents.
- **Surface Hierarchy:** Pure white cards (`surface-container-lowest`) sit atop cool off-white backgrounds (`surface`), using tonal stepping and hairline borders (`outline-variant`) rather than heavy drop shadows.

```yaml
colors:
  electric-blue: "#1D63FF"
  cyan-accent: "#06B6D4"
  success: "#0D7A4E"
  on-success: "#FFFFFF"
  success-container: "#D8F5E5"
  on-success-container: "#064E31"
  warning: "#A15C07"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#0A192F"
    on-primary: "#FFFFFF"
    primary-container: "#162B4D"
    on-primary-container: "#D6E3FF"
    secondary: "#004AD1"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCE5FF"
    on-secondary-container: "#00297B"
    tertiary: "#00687A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#D8F6FF"
    on-tertiary-container: "#003640"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    surface-dim: "#E2E8F0"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#E8EEF5"
    surface-container-high: "#DCE4EE"
    surface-container-highest: "#CBD5E1"
    on-surface: "#0F172A"
    surface-variant: "#E1E2EA"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#CBD5E1"
    inverse-surface: "#0A192F"
    inverse-on-surface: "#F8FAFC"
    inverse-primary: "#B9C7E4"
  dark:
    primary: "#B9C7E4"
    on-primary: "#0A192F"
    primary-container: "#162B4D"
    on-primary-container: "#D6E3FF"
    secondary: "#8EA7FF"
    on-secondary: "#00297B"
    secondary-container: "#003CAC"
    on-secondary-container: "#DCE1FF"
    tertiary: "#4CD7F6"
    on-tertiary: "#003640"
    tertiary-container: "#004E5C"
    on-tertiary-container: "#D8F6FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1120"
    on-background: "#F1F5F9"
    surface: "#0B1120"
    surface-dim: "#080D1A"
    surface-bright: "#1E293B"
    surface-container-lowest: "#0F172A"
    surface-container-low: "#162033"
    surface-container: "#1E293B"
    surface-container-high: "#283548"
    surface-container-highest: "#334155"
    on-surface: "#F1F5F9"
    surface-variant: "#334155"
    on-surface-variant: "#9FACBF"
    outline: "#64748B"
    outline-variant: "#334155"
    inverse-surface: "#F1F5F9"
    inverse-on-surface: "#0F172A"
    inverse-primary: "#0A192F"
```

## Typography

**Wix Madefor Display** delivers geometric precision and editorial authority for Uzbek Latin headlines, while **Instrument Sans** provides exceptional legibility for dense course descriptions, test questions, and navigation labels. **Red Hat Mono** handles exam timers, test scores, and tabular statistics.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Marketing and catalog pages use a **Fixed-Max-Width Grid** (`1280px` container) with 12 columns and `24px` gutters. Dashboard and examination simulator views use a persistent `260px` left sidebar paired with a fluid main workspace (`32px` page padding). A strict `4px`/`8px` spacing scale ensures vertical and horizontal alignment across all cards, tables, and filters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 32px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface layering** and crisp `1px` borders (`outline-variant`), reserving subtle ambient shadows (`0 4px 20px -2px rgba(10, 25, 47, 0.06)`) for elevated interactive cards and floating navigation bars. Heavy shadows and glassmorphic blur are avoided to maintain crisp readability.

## Shapes

Structured, approachable geometry with `12px` (`md`) corners on course and metric cards, `8px` (`DEFAULT`) on buttons and form inputs, `16px` (`lg`) on major dashboard panels and exam category containers, and `9999px` (`full`) on status pills and filter chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and purposeful. Button hovers and tab switches respond in `150ms` with `ease-out`, while panel transitions and progress indicators settle in `250ms`. Only `transform`, `opacity`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All interface copy is written in natural, grammatically accurate **Uzbek Latin script** (`o'`, `g'`, `sh`, `ch` used consistently with standard apostrophes).

- **Tone of voice:** Encouraging, authoritative, and clear—speaking as a trusted academic mentor rather than a casual game.
- **Capitalisation:** Sentence case for headings, navigation items, and button labels (`"Ta'limni boshlash"`, `"Kursni ko'rish"`).
- **Button and action labels:** Action-oriented Uzbek verb phrases (`"Kursga yozilish"`, `"Testni boshlash"`, `"Xatolarni tahlil qilish"`).
- **Numbers & Currency:** Space-separated thousands for Uzbek som (`290 000 so'm`), decimal dot for exam scores (`184.5 / 189.0 ball`), and `tabular-nums` on all metrics and timers.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
