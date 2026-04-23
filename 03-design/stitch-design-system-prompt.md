# Design Exploration: Stitch-Generated Design Direction

This is a **design test** — not an adopted design system. I'm evaluating whether Google Stitch can accelerate the design phase for Putters League. Use these tokens and patterns as inspiration for generating screens, but do not treat them as final or authoritative. The goal is to produce mockup screens I can compare against other approaches.

The mockup app name is "Kinetic Fairway" — use **Putters League** instead.

---

## What I'm Testing

I generated 4 screens in Google Stitch (Dashboard, Scorecard, Match History, Leaderboard) for a mini golf league app. Below is the extracted design system. When I ask you to build a screen, use these values to stay visually consistent with the Stitch output so I can evaluate the full design direction fairly.

---

## Color Palette (MD3)

### Primary (Green)
- `primary`: #206d00
- `primary-container`: #38b000
- `primary-fixed`: #84fe58
- `primary-fixed-dim`: #69e03e
- `on-primary`: #ffffff
- `on-primary-container`: #0d3a00

### Secondary (Gold/Yellow — accents, rankings)
- `secondary`: #705d00
- `secondary-container`: #fdd404
- `secondary-fixed`: #ffe171
- `secondary-fixed-dim`: #e9c400
- `on-secondary`: #ffffff
- `on-secondary-container`: #6f5c00

### Tertiary (Blue — supplemental)
- `tertiary`: #485f83
- `tertiary-container`: #839ac1
- `tertiary-fixed`: #d5e3ff
- `tertiary-fixed-dim`: #b0c8f0
- `on-tertiary`: #ffffff
- `on-tertiary-container`: #193252

### Surfaces
- `background` / `surface`: #f4fcea
- `surface-container-lowest`: #ffffff
- `surface-container-low`: #eef6e4
- `surface-container`: #e9f1df
- `surface-container-high`: #e3ebd9
- `surface-container-highest`: #dde5d4
- `surface-dim`: #d5ddcb

### Text & Outline
- `on-background` / `on-surface`: #171e13
- `on-surface-variant`: #3f4a38
- `outline`: #6e7b66
- `outline-variant`: #becbb3

### Error
- `error`: #ba1a1a
- `error-container`: #ffdad6
- `on-error`: #ffffff

---

## Typography

- **Headlines:** Plus Jakarta Sans (700, 800)
- **Body & labels:** Manrope (400, 500, 600, 700)

Patterns from the mockups:
- App title: Plus Jakarta Sans, extrabold, xl, tracking-tighter
- Section headers: Plus Jakarta Sans, extrabold, 4xl–5xl, tracking-tight
- Subsection labels: Manrope, bold, xs, uppercase, tracking-widest, secondary color
- Body: Manrope, medium, sm, on-surface-variant
- Stat numbers: Plus Jakarta Sans, extrabold, 2xl–7xl
- Nav labels: Manrope, semibold, 11px, uppercase, tracking-wider

---

## Border Radius

- Default: 1rem (cards, containers)
- Large: 2rem (hero sections)
- XL: 3rem (bottom nav)
- Full: 9999px (pills, avatars, FABs)

---

## Icons

Material Symbols Outlined (Google Fonts). Active states use `FILL 1`.

Key icons: `sports_golf` (brand), `dashboard`, `edit_note`, `leaderboard`, `history` (nav), `play_arrow` (start round), `workspace_premium` (rankings), `add`/`remove` (score stepper).

---

## Component Patterns

### Bottom Nav (Mobile)
Fixed bottom, rounded-t-3rem, glass effect (`bg-white/80 backdrop-blur-xl`). 4 items. Active: `bg-primary-fixed rounded-full scale-110`. Inactive: `text-secondary`.

### Cards
- White elevated: `bg-surface-container-lowest rounded-xl shadow-sm`
- Container: `bg-surface-container rounded-xl`
- Primary CTA: `bg-primary rounded-xl` with gradient overlay
- Glass: `rgba(255,255,255,0.7) backdrop-filter: blur(20px)`
- Image overlay: full-bleed image + `gradient-to-t from-black/80`

### Buttons
- Primary CTA: `bg-secondary-container rounded-xl font-bold`
- Active pill: `bg-primary-fixed rounded-full font-bold`
- Inactive pill: `bg-surface-container-high rounded-full`
- FAB: `bg-primary text-white w-16 h-16 rounded-full shadow-2xl`

### Score Display
- Eagle/Ace: `bg-primary text-on-primary rounded-full` + small badge
- Par: `bg-secondary-container rounded-full`
- Bogey+: `bg-surface-container-high rounded-full`
- Active hole: `bg-primary/5 border-l-4 border-primary`

### Stat Blocks
`bg-surface-container-low p-4 rounded-lg` with xs label + 2xl bold value.

### Progress Bars
Track: `h-3 bg-tertiary-fixed-dim rounded-full`. Fill: `bg-primary rounded-lg`.

### Interactions
Cards: `hover:scale-[1.01] transition-transform`. Buttons: `hover:scale-105 active:scale-95`.

---

## Screens in the Mockup Set

These are the 4 screens Stitch generated. I may paste the full HTML for a specific screen when I want to work on it.

1. **Dashboard** — Welcome hero, league ranking (bento grid), start round CTA, upcoming events, season progress
2. **Scorecard** — Player switcher, hole-by-hole score entry with +/- stepper, course card, live leaderboard sidebar
3. **Match History** — Season stats hero, avg rank card, filter pills, match cards with course thumbnails
4. **Leaderboard** — Top-3 podium (bento), full ranking list, league progress bar

---

## Important Notes

- This is an **exploration**, not the final design system. I may cherry-pick elements I like and discard the rest.
- Stitch generated web HTML with Tailwind. For native mobile, translate the visual patterns — don't use the HTML literally.
- Placeholder images in the Stitch output are AI-generated. Ignore them.
- Dark mode is only partially defined in the mockups. Don't worry about it for now.
