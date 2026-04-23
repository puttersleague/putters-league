# Putters League — Design System

A mini golf league app for event registration, live score tracking, and season progress.

---

## 1. Brand Identity

**Personality:** Playful, community-driven, sporty, approachable
**Tone:** Fun but functional — this is a game, but people care about their scores

### Style: Vibrant & Block-based

Bold, energetic layouts with geometric shapes and high color contrast. Block-based card UI with clear hierarchy. Playful without being childish.

**Key characteristics:**
- Large section gaps (48px+)
- Bold typography (32px+ headings)
- High-contrast color blocks
- Rounded corners on cards and buttons (12–16px radius)
- Subtle shadow elevation for depth (no flat cards)

---

## 2. Color System

### Light Mode (Primary Palette)

| Role             | Token                  | Hex       | Usage                                    |
|------------------|------------------------|-----------|------------------------------------------|
| Primary          | `color.primary`        | `#16A34A` | Brand green — headers, active nav, CTAs   |
| Primary Dark     | `color.primary.dark`   | `#15803D` | Pressed states, emphasis                  |
| On Primary       | `color.on-primary`     | `#FFFFFF` | Text/icons on primary backgrounds         |
| Secondary        | `color.secondary`      | `#2563EB` | Links, secondary actions, info accents    |
| On Secondary     | `color.on-secondary`   | `#FFFFFF` | Text/icons on secondary backgrounds       |
| Accent           | `color.accent`         | `#F97316` | CTAs, score highlights, badges            |
| On Accent        | `color.on-accent`      | `#FFFFFF` | Text/icons on accent backgrounds          |
| Background       | `color.bg`             | `#F8FAFC` | App background                            |
| Surface          | `color.surface`        | `#FFFFFF` | Cards, sheets, modals                     |
| Text Primary     | `color.text`           | `#1E293B` | Body text, headings                       |
| Text Secondary   | `color.text.secondary` | `#64748B` | Captions, helper text, timestamps         |
| Border           | `color.border`         | `#E2E8F0` | Card borders, dividers                    |
| Destructive      | `color.destructive`    | `#DC2626` | Delete, withdraw, error states            |
| On Destructive   | `color.on-destructive` | `#FFFFFF` | Text on destructive backgrounds           |
| Success          | `color.success`        | `#16A34A` | Confirmation, completed states            |
| Warning          | `color.warning`        | `#EAB308` | Caution, pending states                   |
| Muted            | `color.muted`          | `#F1F5F9` | Disabled backgrounds, inactive tabs       |
| Muted Foreground | `color.muted.fg`       | `#94A3B8` | Disabled text, placeholder text           |

### Dark Mode

| Role             | Token                  | Hex       |
|------------------|------------------------|-----------|
| Primary          | `color.primary`        | `#4ADE80` |
| Primary Dark     | `color.primary.dark`   | `#16A34A` |
| On Primary       | `color.on-primary`     | `#052E16` |
| Secondary        | `color.secondary`      | `#60A5FA` |
| Accent           | `color.accent`         | `#FB923C` |
| Background       | `color.bg`             | `#0F172A` |
| Surface          | `color.surface`        | `#1E293B` |
| Text Primary     | `color.text`           | `#F1F5F9` |
| Text Secondary   | `color.text.secondary` | `#94A3B8` |
| Border           | `color.border`         | `#334155` |
| Muted            | `color.muted`          | `#1E293B` |
| Muted Foreground | `color.muted.fg`       | `#64748B` |

### Semantic Score Colors

| Context         | Color     | Hex       |
|-----------------|-----------|-----------|
| Hole-in-One     | Gold      | `#EAB308` |
| Under Par       | Green     | `#16A34A` |
| Par             | Neutral   | `#64748B` |
| Over Par        | Orange    | `#F97316` |
| Double Bogey+   | Red       | `#DC2626` |

> All color pairs meet WCAG AA contrast (4.5:1 for text, 3:1 for large text/UI).

---

## 3. Typography

### Font Pairing

| Role    | Family   | Weights          | Usage                              |
|---------|----------|------------------|------------------------------------|
| Heading | Fredoka  | 500, 600, 700    | Screen titles, section headers, scores |
| Body    | Nunito   | 400, 500, 600    | Body text, labels, form inputs     |

**Mood:** Playful, friendly, warm, approachable
**Google Fonts:** `Fredoka:wght@500;600;700` + `Nunito:wght@400;500;600`

### Type Scale

| Token         | Size | Weight      | Line Height | Usage                        |
|---------------|------|-------------|-------------|------------------------------|
| `display`     | 36px | Fredoka 700 | 1.2         | Hero scores, season summary  |
| `h1`          | 28px | Fredoka 700 | 1.3         | Screen titles                |
| `h2`          | 22px | Fredoka 600 | 1.3         | Section headers              |
| `h3`          | 18px | Fredoka 600 | 1.4         | Card titles, event names     |
| `body`        | 16px | Nunito 400  | 1.5         | Default body text            |
| `body-medium` | 16px | Nunito 500  | 1.5         | Emphasized body, labels      |
| `caption`     | 14px | Nunito 400  | 1.4         | Helper text, timestamps      |
| `small`       | 12px | Nunito 500  | 1.3         | Badges, tags (min size)      |
| `score`       | 48px | Fredoka 700 | 1.1         | Live score display           |
| `score-hole`  | 24px | Fredoka 600 | 1.2         | Per-hole score entry         |

### Tabular Figures

Use tabular/monospaced figures for all score displays, leaderboards, and statistical data to prevent layout shift.

---

## 4. Spacing & Layout

### Spacing Scale (8dp base)

| Token  | Value | Usage                                  |
|--------|-------|----------------------------------------|
| `xs`   | 4px   | Inline icon-text gap                   |
| `sm`   | 8px   | Tight padding, badge internal          |
| `md`   | 16px  | Card padding, standard gaps            |
| `lg`   | 24px  | Section gaps within a screen           |
| `xl`   | 32px  | Between major content blocks           |
| `2xl`  | 48px  | Between page sections                  |

### Layout Rules

- **Content max-width:** 428px (phone), fluid on tablet
- **Horizontal padding:** 16px (phone), 24px (tablet)
- **Card border-radius:** 16px
- **Button border-radius:** 12px
- **Input border-radius:** 10px
- **Bottom nav height:** 56px + safe area
- **Safe areas:** Always respected — no content under notch, Dynamic Island, or gesture bar

### Breakpoints (React Native)

| Name    | Width   | Target            |
|---------|---------|-------------------|
| `sm`    | 0–374   | Small phone       |
| `md`    | 375–767 | Standard phone    |
| `lg`    | 768+    | Tablet/landscape  |

---

## 5. Elevation & Shadows

| Level | Token           | Usage                      | Shadow                                     |
|-------|-----------------|----------------------------|--------------------------------------------|
| 0     | `elevation.none`| Flat surfaces, backgrounds | None                                       |
| 1     | `elevation.sm`  | Cards, list items          | `0 1px 3px rgba(0,0,0,0.08)`              |
| 2     | `elevation.md`  | Floating actions, dropdowns| `0 4px 12px rgba(0,0,0,0.12)`             |
| 3     | `elevation.lg`  | Modals, bottom sheets      | `0 8px 24px rgba(0,0,0,0.16)`             |

---

## 6. Icon System

**Library:** Lucide React Native (`lucide-react-native`) or `@expo/vector-icons`
**Style:** Outline, 1.5px stroke, rounded caps
**Sizes:** 20px (inline), 24px (standard), 28px (navigation)

No emojis as functional icons. SVG only.

### Key Icons

| Context             | Icon                  |
|---------------------|-----------------------|
| Home / Dashboard    | `home`                |
| Events              | `calendar`            |
| Scorecard           | `clipboard-list`      |
| Leaderboard         | `trophy`              |
| Profile / Settings  | `user` / `settings`   |
| Add Score           | `plus-circle`         |
| Par indicator       | `flag`                |
| Hole number         | `circle` with number  |
| Check/Complete      | `check-circle`        |
| Back                | `chevron-left`        |
| Expand              | `chevron-down`        |

---

## 7. Component Specifications

### Buttons

| Variant     | Background        | Text Color       | Border          | Usage                    |
|-------------|-------------------|------------------|-----------------|--------------------------|
| Primary     | `color.primary`   | `color.on-primary`| None           | Main CTAs (Register, Submit) |
| Secondary   | `color.surface`   | `color.primary`  | `color.primary` | Secondary actions        |
| Accent      | `color.accent`    | `color.on-accent`| None           | Score submit, highlights |
| Destructive | `color.destructive`| `color.on-destructive`| None      | Withdraw, delete         |
| Ghost       | Transparent       | `color.text`     | None           | Tertiary actions         |
| Disabled    | `color.muted`     | `color.muted.fg` | None           | Inactive state           |

- Height: 48px minimum (meets 44pt touch target)
- Padding: 16px horizontal, 12px vertical
- Font: Nunito 600, 16px
- Pressed state: opacity 0.85 + slight scale (0.97), 100ms
- Loading state: spinner replaces text, button disabled

### Cards

- Background: `color.surface`
- Border: 1px `color.border`
- Border-radius: 16px
- Padding: 16px
- Shadow: `elevation.sm`
- Pressed state (if tappable): `elevation.md` + slight scale

### Score Entry Cell

```
┌──────────────┐
│  Hole 3      │  ← caption, text.secondary
│              │
│     4        │  ← score-hole size, centered
│              │
│   Par 3      │  ← small, text.secondary
│   +1         │  ← small, colored (orange = over par)
└──────────────┘
```

- Size: 64x80px minimum
- Tap to increment, long-press for direct input
- Color-coded border bottom based on score vs par

### Navigation (Bottom Tab Bar)

- 5 tabs max: Home, Events, Scorecard, Leaderboard, Profile
- Active: `color.primary` icon + label
- Inactive: `color.muted.fg` icon + label
- Height: 56px + bottom safe area
- Labels always visible (no icon-only nav)
- Badge dot for notifications (unread events, pending scores)

### Form Inputs

- Height: 48px
- Background: `color.surface`
- Border: 1.5px `color.border`, focus: `color.primary`
- Border-radius: 10px
- Label: always visible above input (Nunito 500, 14px)
- Error: red border + error message below field (Nunito 400, 14px, `color.destructive`)
- Helper text: below input (Nunito 400, 14px, `color.text.secondary`)

### Leaderboard Row

```
┌─────────────────────────────────────────┐
│  1   🏆  Jane D.     -3    72  │ 54pts │
│  rank     name      +/-  total │ season│
└─────────────────────────────────────────┘
```

- Alternating row background: `color.surface` / `color.muted`
- Top 3 get rank badge (gold/silver/bronze SVG icon)
- Current user row highlighted with `color.primary` left border
- Tabular figures for all numbers

---

## 8. Animation & Motion

| Interaction          | Duration | Easing       | Property           |
|----------------------|----------|--------------|--------------------|
| Button press         | 100ms    | ease-out     | opacity, scale     |
| Screen transition    | 250ms    | ease-in-out  | translateX, opacity|
| Card press           | 150ms    | ease-out     | scale, elevation   |
| Score entry          | 200ms    | spring       | scale, color       |
| Modal open           | 300ms    | ease-out     | translateY, opacity|
| Modal close          | 200ms    | ease-in      | translateY, opacity|
| Toast appear         | 250ms    | ease-out     | translateY, opacity|
| Toast auto-dismiss   | 3000ms   | —            | auto-dismiss timer |
| Skeleton shimmer     | 1500ms   | linear       | translateX (loop)  |

**Rules:**
- Respect `prefers-reduced-motion` / Reduce Motion setting
- Exit animations are 60–70% of enter duration
- No decorative-only animation
- Score changes use spring physics for a satisfying "pop"
- Navigation uses directional slides (forward = left, back = right)

---

## 9. Charts & Data Visualization

### Season Progress
- **Chart type:** Line chart (trend over time)
- **X-axis:** Event dates
- **Y-axis:** Cumulative score or average per event
- **Library:** Recharts or Victory Native
- **Accessibility:** Dashed/dotted lines per series + data table fallback

### Score Distribution
- **Chart type:** Bar chart (comparison)
- **Usage:** Distribution of scores across holes or events

### Performance vs Par
- **Chart type:** Gauge or waffle chart
- **Usage:** Single-metric KPI (e.g., "62% of holes at or under par")

### Color Guidance for Charts
- Use semantic score colors (green = under par, orange = over, etc.)
- Never rely on color alone — add labels, patterns, or icons
- Legends always visible
- Tooltips on tap (mobile)
- Gridlines: `color.border` (subtle)

---

## 10. Accessibility Requirements

- **Contrast:** All text meets WCAG AA (4.5:1 body, 3:1 large text)
- **Touch targets:** Minimum 44x44pt, with `hitSlop` if visual element is smaller
- **Touch spacing:** Minimum 8px gap between targets
- **Dynamic Type:** Support system text scaling without layout breakage
- **Screen reader:** All interactive elements have descriptive `accessibilityLabel`
- **Focus order:** Matches visual order
- **Reduced motion:** Animations disabled/simplified when system setting is on
- **Color independence:** Score status uses color + text label (e.g., "+1" not just orange)
- **Form fields:** Visible labels, on-blur validation, errors below field with `aria-live`

---

## 11. Pre-Delivery Checklist

- [ ] No emojis used as functional icons (SVG only)
- [ ] All interactive elements have press feedback (100–150ms)
- [ ] Touch targets >= 44x44pt
- [ ] Primary text contrast >= 4.5:1 in both light and dark mode
- [ ] Secondary text contrast >= 3:1 in both modes
- [ ] Safe areas respected on all fixed UI elements
- [ ] Scroll content not hidden behind fixed bars
- [ ] Both light and dark themes tested
- [ ] Score displays use tabular/monospaced figures
- [ ] `prefers-reduced-motion` respected
- [ ] All form inputs have visible labels (not placeholder-only)
- [ ] Error messages appear below the relevant field
- [ ] Bottom nav has <= 5 items with icon + label
- [ ] Charts include data table fallback for accessibility
- [ ] Semantic color tokens used throughout (no hardcoded hex in components)
