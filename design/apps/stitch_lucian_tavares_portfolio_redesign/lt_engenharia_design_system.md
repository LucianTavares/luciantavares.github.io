---
name: "LT / engenharia — Editorial Technical Portfolio"
description: "Clean, technical, and warm editorial design system for Lucian Tavares's personal portfolio, defaulting to dark mode with a light variant."
---

## Overview

**LT / engenharia** is a personal engineering portfolio for Lucian Tavares, a Backend Engineer from Santa Catarina, Brazil, who builds reliable distributed systems and ships mobile apps and open-source tools. The aesthetic blends **Editorial Minimalism** with **Technical Precision**: generous negative space, crisp monospace section numbering (`01`, `02`, `03`), high-legibility geometric body copy, and an expressive serif display voice with italic emphasis.

The system defaults to a warm, deep-neutral dark theme (`#1A120E` surface, never pure `#000000`) with a single terracotta-copper accent (`#D97745` / `#FFB694`), and includes a matching warm-paper light variant (`#FFF8F6`). No generic gradients, stock illustrations, or skill percentage bars are used.

## Colors

The palette pairs warm espresso-charcoal dark surfaces with soft parchment-cream text and a single terracotta-copper accent. A secondary warm sand tone supports editorial callouts, while a muted cyan-teal (`tertiary`) provides a calm, trustworthy accent for health-related app highlights (such as Glicemia Fácil). Each published app card uses a subtle, low-saturation tint within the same warm system.

```yaml
colors:
  accent: "#D97745"
  app-comdeus: "#E6B87D"
  app-movimentos: "#E8A0A6"
  app-glicemia: "#5FD7E5"
  light:
    primary: "#994618"
    on-primary: "#FFFFFF"
    primary-container: "#D97745"
    on-primary-container: "#4D1B00"
    secondary: "#81533E"
    on-secondary: "#FFFFFF"
    secondary-container: "#FEC1A6"
    on-secondary-container: "#794D38"
    tertiary: "#006972"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00A1AE"
    on-tertiary-container: "#003035"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F6"
    on-background: "#231A16"
    surface: "#FFF8F6"
    surface-dim: "#E8D6D0"
    surface-bright: "#FFF8F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF1EB"
    surface-container: "#FCEAE3"
    surface-container-high: "#F7E5DE"
    surface-container-highest: "#F1DFD8"
    on-surface: "#231A16"
    surface-variant: "#F9DDD1"
    on-surface-variant: "#55433B"
    outline: "#887269"
    outline-variant: "#DBC1B6"
    inverse-surface: "#382E2A"
    inverse-on-surface: "#FFEDE6"
    inverse-primary: "#FFB694"
  dark:
    primary: "#FFB694"
    on-primary: "#561F00"
    primary-container: "#D97745"
    on-primary-container: "#4D1B00"
    secondary: "#F5B99E"
    on-secondary: "#4B2714"
    secondary-container: "#663C28"
    on-secondary-container: "#E2A88E"
    tertiary: "#5FD7E5"
    on-tertiary: "#00363B"
    tertiary-container: "#00A1AE"
    on-tertiary-container: "#003035"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1A120E"
    on-background: "#F1DFD8"
    surface: "#1A120E"
    surface-dim: "#1A120E"
    surface-bright: "#423732"
    surface-container-lowest: "#140C09"
    surface-container-low: "#231A16"
    surface-container: "#271E1A"
    surface-container-high: "#322824"
    surface-container-highest: "#3D332E"
    on-surface: "#F1DFD8"
    surface-variant: "#55433B"
    on-surface-variant: "#DBC1B6"
    outline: "#A38C82"
    outline-variant: "#55433B"
    inverse-surface: "#F1DFD8"
    inverse-on-surface: "#382E2A"
    inverse-primary: "#994618"
```

## Typography

A three-role editorial-technical hierarchy:
- **Playfair** (`headline`) for large editorial titles and hero statements, using true italic styling for the single highlighted word.
- **Poppins** (`body`) for clean, readable Brazilian Portuguese body prose, navigation, and button labels.
- **Red Hat Mono** (`mono`) for numbered section indices (`01 // SOBRE`), timeline dates, technical stack tags, and metric figures (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 56px
    fontWeight: 500
    lineHeight: 64px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Poppins"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.6px
  mono-stat:
    fontFamily: "Red Hat Mono"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  mono-stat-mobile:
    fontFamily: "Red Hat Mono"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.5px
```

## Layout & Spacing

The portfolio uses a **Fixed-Max-Width Editorial Grid** (`max-w-5xl` / `1120px` container) on desktop with generous vertical rhythm (`96px` between major sections) and a **Fluid Single-Column** layout on mobile (`20px–24px` horizontal padding). Sections use asymmetric 12-column splits on desktop (e.g., 4-column sticky monospace section label on the left, 8-column content on the right) that collapse cleanly to stacked blocks below `md`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 80px
  section-sm: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through **tonal surface steps** (`surface` -> `surface-container-low` -> `surface-container`) paired with crisp 1px `outline-variant` hairline borders. Heavy drop shadows, neon glows, and glassmorphism blurs are avoided so the typography and technical diagrams remain sharp.

## Shapes

Architectural, slightly softened geometry: `8px` (`DEFAULT`) for buttons and chips, `12px` (`md`) for technical cards and flow nodes, `16px` (`lg`) for featured app cards, and `24px` (`xl`) for phone mockup frames.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, tactile, and purposeful. Interactive elements respond within `150ms` via `transform` and `color`/`border-color` transitions, while section reveals use a gentle `280ms` deceleration curve. All animations respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

All UI copy is written in **Brazilian Portuguese** (`pt-BR`), in a direct, understated, and human engineering voice. Avoid marketing buzzwords ("revolucionário", "incrível"), never invent download counts, ratings, or testimonials, and keep technical terms (`Node.js`, `TypeScript`, `AWS SQS`, `OpenSearch`, `DDD`, `CI/CD`) in their standard engineering form.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
