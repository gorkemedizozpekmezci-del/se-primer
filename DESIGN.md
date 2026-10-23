---
name: Tome & Terminal
colors:
  surface: '#0a122a'
  surface-dim: '#0a122a'
  surface-bright: '#313852'
  surface-container-lowest: '#050d25'
  surface-container-low: '#131a33'
  surface-container: '#171e37'
  surface-container-high: '#212942'
  surface-container-highest: '#2c344d'
  on-surface: '#dbe1ff'
  on-surface-variant: '#dec1af'
  inverse-surface: '#dbe1ff'
  inverse-on-surface: '#282f49'
  outline: '#a68c7b'
  outline-variant: '#574335'
  surface-tint: '#ffb784'
  primary: '#ffb784'
  on-primary: '#502500'
  primary-container: '#f77f00'
  on-primary-container: '#592a00'
  inverse-primary: '#954a00'
  secondary: '#f9bc47'
  on-secondary: '#422c00'
  secondary-container: '#bc870c'
  on-secondary-container: '#392600'
  tertiary: '#58d6f1'
  on-tertiary: '#00363f'
  tertiary-container: '#19afc8'
  on-tertiary-container: '#003d47'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdcc6'
  primary-fixed-dim: '#ffb784'
  on-primary-fixed: '#301400'
  on-primary-fixed-variant: '#713700'
  secondary-fixed: '#ffdea9'
  secondary-fixed-dim: '#f9bc47'
  on-secondary-fixed: '#271900'
  on-secondary-fixed-variant: '#5e4100'
  tertiary-fixed: '#a7edff'
  tertiary-fixed-dim: '#58d6f1'
  on-tertiary-fixed: '#001f25'
  on-tertiary-fixed-variant: '#004e5b'
  background: '#0a122a'
  on-background: '#dbe1ff'
  surface-variant: '#2c344d'
typography:
  display-lg:
    fontFamily: Merriweather
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Merriweather
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Merriweather
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Merriweather
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 28px
  headline-sm:
    fontFamily: Merriweather
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 26px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  code-snippet:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1.25rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.25rem
---

## Brand & Style

This design system crafts an immersive, late-night scholarly environment tailored for software engineering students. It marries the timeless prestige of an illuminated classical manuscript with the razor-sharp focus of an ambient IDE terminal. The UI evokes the sensation of studying by amber lantern-light: deep, distraction-free concentration, intellectually rigorous yet tactile, approachable, and playful.

The visual direction lives at the intersection of **Dark Editorial Academia** and **Modern Tactile Terminal**:
- **Atmospheric Depth:** Inky abyssal blues set an intimate, battery-friendly canvas that eliminates eye strain during intense problem-solving sessions.
- **Warm Radiant Accents:** Amber and gold highlights illuminate critical syntax, progress nodes, and branching story choices like incandescent filaments in the dark.
- **Crafted Subtlety:** Hairline luminescent borders, subtle grain, and monospaced diagnostic snippets grounded against warm editorial headings create a distinct academic atmosphere far removed from generic tech dashboards.

## Colors

The palette simulates a terminal glow cutting through nighttime library stacks:

- **Canvas & Surfaces:**
  - Base Background: `#0B132B` (Abyssal Midnight)
  - Surface Container / Elevated Cards: `#1C2541` (Deep Slate Navy)
  - Surface Container High / Hover & Overlays: `#222E50` (Tonal Lapis)
  - Surface Border: `rgba(252, 191, 73, 0.14)` (Tarnished Gold Hairline)
- **Accents & Illumination:**
  - Primary (`#F77F00` - Ember Amber): Drives primary calls to action, code breakpoints, and key narrative commits.
  - Secondary (`#FCBF49` - Lantern Glow): Used for badges, active chips, milestone achievements, and highlighted concepts.
  - Tertiary (`#48CAE4` - Cyan Phosphor): Reserved for simulated terminal outputs, code parameters, and verification success states.
- **Typography & Content Tone:**
  - Primary Text: `#F0F3F8` (Parchment White)
  - Secondary / Editorial Muted: `#A5B4CB` (Moonlit Slate)
  - Subtle / Disabled: `#576882` (Deep Charcoal Blue)

## Typography

The typographic hierarchy intentionally contrasts scholarly print tradition against runtime code:

- **Headlines (Merriweather):** Classical, sturdy, and literary. Used for chapter headers, architecture scenario titles, and narrative breakthroughs. It provides the grounding weight of an enduring reference text.
- **Body Text (Plus Jakarta Sans):** Crisp, geometric, and effortlessly legible on mobile OLED displays. Ensures long reading sessions of complex theory remain fluid and fatigue-free.
- **Code & Diagnostics (JetBrains Mono):** Reserved for runnable code blocks, architectural decision matrices, metadata labels, and terminal outputs.

## Layout & Spacing

A compact, touch-first mobile layout built on a vertical rhythmic grid:

- **Mobile Canvas:** Single-column fluid view with `1.25rem` outer margin to prevent edge-clipping on rounded device corners.
- **Component Padding:** Interactive scenario cards employ `space-lg` (`1.5rem`) internally to give prose and inline code ample breathing room.
- **Interactive Stacking:** Branching decision buttons, scenario options, and quiz segments use `space-md` (`1rem`) vertical gaps for swift tap-target separation (minimum 48px height per interactive item).
- **Desktop/Tablet Reflow:** Fluid 8-column layout capped at 768px max-width to preserve an authentic book spine reading experience.

## Elevation & Depth

Visual hierarchy abandons flat gray shadows in favor of ambient luminescence and tonal layering:

- **Base Tiers:** Background (`#0B132B`) acts as the deep reading room. Cards and interactive modules sit on Elevated Surface (`#1C2541`).
- **Lantern Glow (Ambient Illumination):** Active elements and focused simulator modules emit an amber halo: `box-shadow: 0 4px 24px -4px rgba(247, 127, 0, 0.22)`.
- **Luminescent Ghost Borders:** Instead of opaque borders, containers leverage crisp semi-translucent strokes (`1px solid rgba(252, 191, 73, 0.15)`) that highlight the edges like gilded book leaves.
- **Terminal Modals:** Overlays cast a soft radial dark vignette (`rgba(5, 9, 20, 0.85)`) with an integrated backdrop blur of `12px`.

## Shapes

The design uses a balanced `roundedness: 2` (0.5rem base radius):

- **Buttons & Chips:** Standard radius of `0.5rem` (`8px`), balancing modern software design with the crisp edges of printed card decks.
- **Scenario Cards & Terminal Embeds:** `rounded-lg` (`1rem` / `16px`) to frame interactive code experiments softly without wasting screen real estate.
- **Interactive Badges & Status Indicators:** Fully rounded pill-shapes (`9999px`) to create clear differentiation between status pills and actionable card blocks.

## Components

- **Playable Scenario Cards:**
  Constructed using surface container `#1C2541` with a `1px` border of `rgba(252, 191, 73, 0.16)`. The header features a chapter pill badge (`JetBrains Mono`, amber text on `rgba(247, 127, 0, 0.12)` background) followed by a `Merriweather` scenario title. 

- **Interactive Decision Buttons:**
  - *Primary Action (Execute / Commit):* Vibrant gradient from `#F77F00` to `#D66A00`, bold dark midnight text (`#0B132B`), tactile active scale state of `0.98`.
  - *Branching Story Choice:* Ghost style card with `#1C2541` fill, parchment-white text, and an amber left-accent bar (`3px`) indicating alternative architecture paths.

- **Choice Chips:**
  Used for parameterized code inputs (e.g., choosing between `O(N)` vs `O(1)`, or selecting data structures). Features `space-sm` vertical and `space-md` horizontal padding. Selected state glows with `#FCBF49` text, `#1C2541` surface, and an active `1.5px` border in `#FCBF49`.

- **Live Terminal Simulator Widget:**
  A distinct dark inner-well (`#080E21`) framed by an ultra-thin cyan-tinted border (`rgba(72, 202, 228, 0.2)`). Displays simulated CLI output in `JetBrains Mono` with Tertiary (`#48CAE4`) stdout logs and Ember Amber (`#F77F00`) error highlights. Includes an interactive step-through scrubber at the bottom.

- **Checkboxes & Radios:**
  Custom geometric boxes (`roundedness: 1`) in `#1C2541` with `#FCBF49` check fills upon selection. Never default browser style.

- **Input Fields:**
  Monospace-friendly single-line input boxes with `#0B132B` inset background, gold hairline borders on focus, and an amber terminal-style blinking block cursor.