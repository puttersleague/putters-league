# Design System Specification: Editorial Precision & Kinetic Depth

## 1. Overview & Creative North Star: "The Kinetic Course"
This design system moves away from the sterile, flat-white aesthetics of standard SaaS platforms to embrace **The Kinetic Course**. Our North Star is high-end sports editorial—think of a premium golf yardage book meets a modern architectural digest. 

We break the "template" look by using intentional asymmetry and a sophisticated layering of greens. Instead of rigid grids, we use **Tonal Depth** and **Floating Geometry**. The experience should feel like a lush, manicured fairway: organic yet precisely engineered. We achieve this by prioritizing large-scale typography, overlapping elements that break container boundaries, and a rejection of traditional borders in favor of soft, environmental transitions.

---

## 2. Color Philosophy & Surface Architecture
The palette is rooted in a verdant, professional spectrum. We have shifted the base to a more atmospheric, desaturated mint-grey to allow our "Kinetic Green" to pop and our white surfaces to feel truly elevated.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning or containment. Boundaries must be defined solely through background color shifts. For example, a `surface-container-lowest` card (pure white) must sit on a `surface-container` (`#ebefe6`) or `surface` (`#f7fbf1`) background. If you feel a line is needed, your color contrast isn't working hard enough.

### Surface Hierarchy & Nesting
Treat the UI as physical layers of fine paper. 
*   **Base Layer (`surface` / `#f7fbf1`):** The ground.
*   **Secondary Layer (`surface-container` / `#ebefe6`):** Inset content areas or sidebars.
*   **The Hero Layer (`surface-container-lowest` / `#ffffff`):** Reserved for primary cards and interaction focal points. This creates a "lifted" effect against the new, darker background.

### The Glass & Gradient Rule
To inject "soul" into the system, use `primary-container` (`#38b000`) gradients for high-impact CTAs. For floating navigation or overlays, apply **Glassmorphism**: use `surface` at 80% opacity with a `24px` backdrop blur. This allows the "Fairway" colors to bleed through, maintaining a cohesive environmental feel.

---

## 3. Typography: The Editorial Scale
We pair the geometric precision of **Lexend** for headers with the high-performance readability of **Plus Jakarta Sans** for interface elements.

*   **Display (Lexend):** Used for "Big Moments"—score summaries or hero headlines. Use `display-lg` (3.5rem) with tight letter spacing (-0.02em) to create an authoritative, editorial punch.
*   **Headlines (Lexend):** The "Signposts." Use `headline-md` (1.75rem) to anchor new sections.
*   **Body (Plus Jakarta Sans):** The "Workhorse." `body-lg` (1rem) is our standard for legibility. 
*   **The Brand Voice:** Hierarchy is conveyed through dramatic scale shifts. Don't be afraid to put a `label-sm` immediately under a `display-lg`. This "High-Low" pairing is a hallmark of premium design.

---

## 4. Elevation, Depth & The "Ghost Border"
We do not use standard drop shadows. We use **Ambient Occlusion**.

*   **The Layering Principle:** Depth is achieved by "stacking." A `surface-container-highest` (`#e0e4db`) element placed on a `surface` background creates an immediate visual recession without a single pixel of shadow.
*   **Ambient Shadows:** When a card must float (e.g., a modal or floating action button), use a shadow with a `32px` blur, `0%` spread, and `6%` opacity. The shadow color should be a tinted version of `on-surface` (`#181d17`)—never pure black.
*   **The Ghost Border Fallback:** If accessibility requirements demand a container edge, use a "Ghost Border": `outline-variant` (`#becbb3`) at **15% opacity**. It should be felt, not seen.

---

## 5. Components & Layout Patterns

### Buttons
*   **Primary:** Background `#206d00`, Text `#ffffff`. Use `full` roundedness (9999px) to mimic the curve of a golf ball.
*   **Kinetic State:** On hover, transition to a subtle gradient from `primary` to `primary-container`.
*   **Secondary:** `surface-container-highest` background with `on-surface` text. No border.

### Cards & Lists
*   **Strict Rule:** No dividers. Use `spacing-6` (1.5rem) or `spacing-8` (2rem) to separate list items. 
*   **The "Hole" Pattern:** Use `surface-dim` (`#d7dbd2`) for "well" or "inset" components, creating a tactile sense of depth where the content feels carved into the interface.

### Input Fields
*   **Style:** Minimalist. Background `surface-container-low` (`#f1f5ec`), rounded `md` (0.75rem). The bottom border is replaced by a slightly darker `outline-variant` that only activates (becomes `primary`) on focus.

### Additional Signature Component: The "Yardage Card"
A specific container style using `surface-container-lowest` with a left-accented thick vertical bar (4px) in `primary`. Use this for critical data points like scores, distances, or active player stats.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical margins (e.g., more padding on the left than the right in hero sections) to create movement.
*   **Do** leverage the contrast between the new `surface` (`#f7fbf1`) and white cards to define structure.
*   **Do** use `tertiary` (`#b21673`) sparingly as a high-energy accent for "Alerts" or "Live" states.

### Don't:
*   **Don't** use 1px solid lines to separate content.
*   **Don't** use pure black (`#000000`) for text; always use `on-surface` (`#181d17`) to maintain the organic tone.
*   **Don't** crowd the layout. If in doubt, increase the spacing by one tier on the scale. High-end design requires "room to breathe."
