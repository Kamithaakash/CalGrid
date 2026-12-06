---
name: security-adsense-compliance
description: Enforces OWASP web security headers, CSP, XSS/input sanitization, Zod validation, Cloudflare edge protection, and strict Google AdSense publisher policy compliance. Activate when configuring layouts, ad slots, forms, API routes, headers, or deployment configs.
---

# Security & Google AdSense Policy Compliance Skill

## 1. Web Application & Edge Security Standards
- **Strict Input Sanitization & Bounds:** Parse all URL query parameters (`searchParams`) through strict `zod` schemas (`z.coerce.number().min(...).max(...).catch(...)`) before passing values into calculator state. Never trust raw URL params or pass user input into `dangerouslySetInnerHTML`.
- **Safe JSON-LD & Clipboard Handling:** Escape `<` characters (`replace(/</g, '\\u003c')`) when serializing JSON-LD scripts. Build shareable URLs strictly from `origin + pathname + validatedParams.toString()`.
- **Zero Secrets in Client Bundles:** Never prefix private API keys or tokens with `NEXT_PUBLIC_`. Keep `.env.local` in `.gitignore`.
- **Mandatory Security Response Headers (`public/_headers`):**
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY` (and `frame-ancestors 'none'` in CSP to block clickjacking/ad-hijacking)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - Strict `Content-Security-Policy` allowing only `'self'`, Google AdSense/TagManager domains, and Cloudflare Web Analytics.
- **Dependency Hygiene:** Minimize third-party npm packages; commit `package-lock.json`; prefer native browser APIs (`Intl.NumberFormat`, `URLSearchParams`, `navigator.clipboard`) over heavy external libraries.

## 2. Google AdSense Policy Guardrails (Account Protection)
- **Strict Safe-Zone Spacing:** Every `<AdSlot />` component must enforce at least `my-8` (32px+ vertical margin) and never be placed inside the interactive calculator card, adjacent to sliders, or next to "Copy"/"Reset" buttons to prevent accidental clicks.
- **Clear Ad Labelling:** Render a subtle `Advertisement` label above ad containers and reserve exact container dimensions (`min-h-[90px]` mobile / `min-h-[250px]` rectangle) so layout shifts never push ads under a user's cursor.
- **No Unapproved Placeholder Tricks:** Never render fake "Download" or "Continue" buttons near ad units. Keep AdSense `<Script>` loading conditional on `process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID` so development/preview builds never fire invalid impressions.
- **Mandatory Policy Pages:** Maintain accessible footer links to `/about`, `/contact`, `/privacy-policy` (explicitly disclosing Google AdSense cookies and DART/personalized ad opt-out links), and `/terms` (including financial/pricing estimation disclaimers).
