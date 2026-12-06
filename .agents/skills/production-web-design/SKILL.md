---
name: production-web-design
description: Enforces clean software design patterns, high-trust SaaS/utility UI engineering, typography, responsive layouts, and Core Web Vitals optimization for calcgrid.site. Activate when creating or editing pages, layouts, components, or Tailwind styles.
---

# Production Web Design, Patterns & Optimization Skill

## 1. Software & Component Design Patterns
- **Compound Component Pattern:** Build reusable, accessible UI primitives in `src/components/ui/` (`CalculatorShell`, `SliderInputPair`, `PresetButtonGroup`, `ResultMetricCard`, `ShareEstimateButton`) instead of duplicating form markup across calculators.
- **Server-First Island Architecture:** Keep pages, breadcrumbs, editorial guides, comparison tables, and FAQs as zero-JS Server Components. Isolate `"use client"` strictly to interactive calculator widgets.
- **Debounced URL-State Sync:** Sync numeric inputs to URL search params via `window.history.replaceState` (`250ms` debounce) so sliders feel instantaneous without triggering Next.js router navigations.

## 2. Visual Identity & Trust Aesthetic
- **Theme:** Clean, high-contrast light mode (`#FFFFFF` background, `#F8FAFC` subtle card surfaces, `#0F172A` primary slate text, `#2563EB` crisp royal blue primary accents). Avoid dark neon aesthetics that lower trust with US enterprise users and AdSense reviewers.
- **Typography:** Pair `Inter` (or `Plus Jakarta Sans`) for headings/body with `JetBrains Mono` (`tabular-nums`) for all currency outputs, token counts, percentages, and formula breakdowns so numbers never jitter when sliders move.
- **Visual Hierarchy (Above the Fold):**
  1. Compact breadcrumb + H1 title + 1-sentence value proposition + "Updated for 2026" badge.
  2. Interactive Calculator Card (2-column split on desktop: Inputs on left, Live Results Dashboard on right; single-column stacked on mobile).
  3. Zero hero banners or stock illustrations that push the calculator below the fold.

## 3. Accessibility & Core Web Vitals (WCAG 2.2 AA & Lighthouse 99+)
- Every input and slider must have an explicit `<label htmlFor="...">` and `aria-describedby` helper text.
- Maintain minimum 4.5:1 text contrast and visible keyboard focus rings (`focus-visible:ring-2`).
- Prevent Cumulative Layout Shift (CLS = 0): Reserve fixed minimum heights (`min-h-[280px]` or `min-h-[90px]`) on all dynamic result panels and ad containers before hydration, and load third-party scripts with `afterInteractive`.
