---
name: calculator-architecture-seo
description: Defines Strategy/Registry architecture, pure deterministic math engines, hub-and-spoke internal linking, JSON-LD structured data, sitemaps, and programmatic SEO content standards for calcgrid.site. Activate when adding a new calculator, pricing dataset, or SEO/indexing configuration.
---

# Calculator Architecture, Indexing & Programmatic SEO Skill

## 1. Separation of Concerns (Strategy + Registry Pattern)
Never embed math formulas directly inside React JSX components. Follow this strict 3-layer pattern for every calculator:
1. **Pricing & Registry (`src/data/pricing-rates.ts` & `src/data/calculators.ts`):** Typed, version-dated benchmark rates (`lastUpdated: "2026-12"`) and centralized calculator metadata.
2. **Pure Calculation Engine (`src/lib/calculators/<slug>.ts`):** Pure, deterministic TypeScript functions with zero React imports. Must safely clamp negative numbers, `NaN`, `Infinity`, and division-by-zero edge cases.
3. **Presentation & SEO Route (`src/app/calculators/[slug]/page.tsx`):** Static server-rendered Next.js page (`generateStaticParams`) that imports the interactive client widget and renders static SEO documentation below it.

## 2. Mandatory Two-Zone Page Structure (Anti-Thin-Content Rule)
Every calculator URL must render two distinct zones in initial server HTML:
- **Zone 1 (Interactive Tool):** Client component (`"use client"`) wrapped in clean semantic `<section aria-label="Interactive Calculator">`.
- **Zone 2 (Static Server-Rendered Guide — Minimum 800 Words):**
  - **How It Works / Methodology:** Plain-English explanation plus explicit mathematical formulas.
  - **2026 Benchmark Comparison Table:** Static HTML `<table>` comparing real-world tiers/providers (crawlable by Googlebot).
  - **Worked Real-World Example:** Step-by-step calculation for a realistic US startup/business scenario.
  - **FAQ Section:** 5–6 specific long-tail questions answered directly.
  - **Related Calculators Grid:** Internal links to 3–4 sibling calculators in the same category.

## 3. Indexing, Canonicals & Schema Requirements
- Export `generateMetadata()` on every route with unique `<title>` (under 60 chars), `<meta name="description">` (140–155 chars), and self-referencing canonical URL (`https://calcgrid.site/calculators/<slug>`) ignoring query parameters.
- Inject valid JSON-LD `WebApplication` (`applicationCategory: "BusinessApplication"`, `offers: { price: "0", priceCurrency: "USD" }`), `BreadcrumbList`, and `FAQPage` structured data matching visible page text (safely escaping `<` as `\u003c`).
- Auto-register every new route in `src/app/sitemap.ts` and ensure `src/app/robots.ts` allows both `Googlebot` and `Mediapartners-Google`.
