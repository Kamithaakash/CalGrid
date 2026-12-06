# CalcGrid.site — Master Product Specification, Architecture, Security & AdSense Blueprint

**Domain:** `https://calcgrid.site`

**Target Market:** Tier-1 Countries (United States, United Kingdom, Canada, Australia, EU)

**Primary Monetization:** Google AdSense (High-CPC Tech, AI, Cloud & Business Calculators) + Contextual B2B Affiliates

**Infrastructure Budget:** $0.00/month (100% Free-Tier Cloud Stack)

**Development Agent:** Google Antigravity (Configured via `AGENTS.md` & `.agents/skills/`)

**Document Version:** 1.4 (December 2026)

## 1. Executive Summary & Strategic Direction

**CalcGrid.site** is a fast, modern, privacy-first web calculator and estimator hub designed to attract high-intent search traffic from Tier-1 countries while operating with **$0 recurring hosting costs**.

### Why This Strategy Succeeds

1. **Tier-1 Geographic Targeting:** Visitors from the US, UK, Canada, and Australia generate **$12–$30+ AdSense RPM** in tech, cloud, and business niches (compared to ~$0.50–$1.20 for local traffic).

2. **Immunity to Google AI Overviews:** Informational blogs lose clicks to Google's AI summaries, whereas interactive sliders, live cost comparisons, and shareable URL calculators require direct user interaction.

3. **Zero Ongoing Scraping or Moderation:** Unlike job boards, CalcGrid requires no daily scrapers or manual listing approvals. Pricing tables live in version-controlled TypeScript/JSON files and update in minutes.

4. **Broad Brand, Focused Launch:** The domain `calcgrid.site` allows future expansion into finance, SaaS, and engineering tools, while launching with **20 high-intent AI, Cloud, and SaaS Cost Calculators** where legacy sites (like Omni Calculator or Calculator.net) are slow to adapt.

## 2. Zero-Cost Infrastructure & Tech Stack ($0/Month)

Every service below operates comfortably within permanent free tiers with zero credit card surprises:

| Layer | Service | Free Tier Allowance | Purpose |
| :--- | :--- | :--- | :--- |
| **Domain & DNS** | Registrar + **Cloudflare DNS** | Unlimited free DNS & automatic SSL | Point registrar nameservers to Cloudflare for global edge routing and HTTPS. |
| **Frontend & Edge Runtime** | **Cloudflare Pages / Workers** | Unlimited static bandwidth + 100,000 Workers requests/day | Hosts the Next.js App Router application across US/EU edge locations (<50ms load). |
| **Framework** | **Next.js (App Router) + TypeScript** | Open-source | Static Site Generation (SSG) for instant SEO indexing and zero database latency. |
| **Styling & UI** | **Tailwind CSS + Lucide Icons** | Open-source | Clean, responsive, mobile-first UI with zero heavy UI library bloat. |
| **Validation** | **Zod** | Open-source | Strict runtime schema validation and numeric clamping for all inputs and URL params. |
| **Code Hosting & CI/CD** | **GitHub** | Unlimited public/private repos | Automatic preview & production deployments to Cloudflare on every `git push`. |
| **Analytics & Indexing** | **Google Search Console** + **Cloudflare Web Analytics** + **Bing Webmaster Tools** | 100% Free, cookieless | Tracks Tier-1 country traffic, indexing status, Core Web Vitals, and IndexNow fast indexing. |

## 3. Step-by-Step Domain & Hosting Setup Checklist

### Step 1: Connect `calcgrid.site` to Cloudflare (Free)

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. Click **Add a Site** $\rightarrow$ enter `calcgrid.site` $\rightarrow$ select the **Free ($0)** plan.
3. Copy the two Cloudflare nameservers provided (e.g., `*.ns.cloudflare.com`).
4. Log in to your domain registrar (Namecheap, Spaceship, or Porkbun), open **Custom DNS / Nameservers**, and replace the default nameservers with Cloudflare's two nameservers.
5. In Cloudflare **SSL/TLS** settings:
   * Set encryption mode to **Full (Strict)**.
   * Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.

### Step 2: Configure Next.js for Cloudflare Pages

1. Initialize a Next.js TypeScript project (`npx create-next-app@latest calcgrid --typescript --tailwind --app`).
2. Configure static export (`output: 'export'` in `next.config.ts`) or `@cloudflare/next-on-pages` so all calculator pages compile into ultra-fast edge assets.
3. Push the repository to GitHub and connect it to **Cloudflare Pages** $\rightarrow$ **Custom Domains** $\rightarrow$ add `calcgrid.site` and `www.calcgrid.site` (redirect `www` to apex `calcgrid.site`).

## 4. Tier-1 Country Targeting Rules (From Sri Lanka)

Google determines your audience from your **site configuration, currency, spelling, and backlinks**—not your physical location. Enforce these rules strictly across the entire codebase:

1. **HTML Locale:** Always set `<html lang="en-US">` in `app/layout.tsx`.
2. **Currency & Formatting:** Default all numbers and currencies to **US Dollars (`$1,250.00`)** using `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`. Never display LKR or local Sri Lankan references.
3. **US English Spelling:** Use American English consistently (*"optimize"*, *"color"*, *"organization"*, *"license"*).
4. **Tier-1 Benchmarks & Examples:** Reference US/global cloud regions (`us-east-1`), US tax/compliance standards where applicable, and North American/European SaaS pricing tiers.
5. **US Peak-Hour Distribution:** When sharing newly built calculators on Reddit (`r/SaaS`, `r/nextjs`, `r/LocalLLaMA`, `r/webdev`), Hacker News, or X, post between **7:30 PM and 1:30 AM Sri Lanka Time (IST)**, which aligns with US morning/afternoon work hours.

## 5. Google Indexing & Technical SEO Architecture (Fast Upper-Rank Blueprint)

New `.site` domains need a clean technical architecture so Googlebot discovers, crawls, trusts, and ranks pages on Page 1 without falling into *"Discovered – currently not indexed"* delays.

### 5.1 Hub-and-Spoke Internal Link Architecture (Max 2 Clicks Deep)

Google prioritizes pages that sit close to the homepage in link depth and receive contextual internal links:

* **Level 0 (Homepage `/`):** Links directly to all 3 Category Hubs + top 6–8 flagship calculators.
* **Level 1 (Category Hubs):**
  * `/calculators/ai` — AI API & LLM Token Calculators
  * `/calculators/cloud` — Cloud & Serverless Infrastructure Calculators
  * `/calculators/saas` — SaaS & Agency Unit Economics Calculators
* **Level 2 (Individual Calculator Pages `/calculators/[slug]`):**
  * Includes a visible **Breadcrumb Trail** (`Home > AI Calculators > Gemini API Pricing Calculator`) with `BreadcrumbList` JSON-LD schema.
  * Includes a **"Related Calculators" grid** at the bottom linking to **3–4 sibling calculators** in the same category so link equity flows across every page.
  * Includes an HTML **All Calculators Directory (`/calculators`)** linked in the footer so Googlebot can crawl every single URL in one pass.

### 5.2 Crawlability, Canonicalization & Parameter Hygiene

* **Static Site Generation (SSG):** Every calculator page must render its full H1, benchmark comparison tables, editorial guide, and FAQs in the **initial HTML response** (not loaded via client-side `useEffect` fetch), ensuring instant indexing by Googlebot and AI search crawlers.
* **Self-Referencing Canonicals:** Because calculators support shareable URL parameters (e.g., `/calculators/gemini-api-pricing-calculator?users=5000&tokens=1200`), every page **must** output a strict self-referencing canonical tag pointing to the clean base URL (`https://calcgrid.site/calculators/gemini-api-pricing-calculator`). This prevents duplicate content penalties from shared links.
* **Dynamic `sitemap.xml` (`src/app/sitemap.ts`):**
  * Automatically includes `/`, `/calculators`, category hub routes, all `/calculators/[slug]` routes, and policy pages.
  * Sets accurate `lastModified` dates tied to `pricing-rates.ts` updates and prioritizes flagship calculators (`priority: 0.9`).
* **`robots.txt` (`src/app/robots.ts`):**
  * Explicitly allows `User-agent: *` and `User-agent: Mediapartners-Google` (critical so Google's AdSense crawler can scan pages to serve high-paying contextual ads).
  * Declares `Sitemap: https://calcgrid.site/sitemap.xml`.

### 5.3 Rich Snippets & Structured Data (JSON-LD)

Every calculator page injects three validated JSON-LD schemas to win expanded SERP real estate:

1. **`WebApplication` Schema:** Identifies the page as a free (`price: "0"`, `priceCurrency: "USD"`) browser utility (`applicationCategory: "BusinessApplication"`).
2. **`FAQPage` Schema:** Mirrors the 5–6 visible FAQ questions/answers on the page to capture Google's "People Also Ask" and rich snippet slots.
3. **`BreadcrumbList` Schema:** Displays clean category paths in Google search results instead of raw URLs.

### 5.4 Fast Indexing & Authority Acceleration Workflow

1. **Google Search Console Setup:** Verify domain ownership via Cloudflare DNS TXT record, submit `https://calcgrid.site/sitemap.xml`, and use **URL Inspection** $\rightarrow$ **Request Indexing** for your top 10 flagship calculators immediately after deployment.
2. **Bing Webmaster Tools & IndexNow:** Import your Search Console profile into Bing Webmaster Tools in 1 click and enable **IndexNow** (supported natively by Cloudflare) so Bing, DuckDuckGo, and AI search engines index new pages within hours.
3. **Core Web Vitals (98–100 Lighthouse Score):** Zero render-blocking third-party scripts, variable Google Fonts (`next/font`), and fixed-height ad containers (`CLS = 0`) give your pages a direct ranking edge over slow legacy calculator sites.

## 6. Software Design Patterns & Performance Optimization Architecture

To keep the codebase clean as you scale from 20 to 200+ calculators—and ensure **99–100 Lighthouse Performance scores**—enforce these engineering patterns strictly:

### 6.1 Core Architectural Design Patterns

1. **Strategy + Registry Pattern (`src/data/calculators.ts`):**
   * Every calculator is registered as a strongly-typed metadata object (`slug`, `category`, `title`, `description`, `defaultInputs`, `schema`, `guideContent`, `faqs`, `relatedSlugs`).
   * The dynamic route `src/app/calculators/[slug]/page.tsx` uses `generateStaticParams()` to iterate over the registry at build time, eliminating duplicate boilerplate files while keeping every page 100% static HTML.
2. **Pure Functional Calculation Engine (`src/lib/calculators/<slug>.ts`):**
   * **Strict Separation of Concerns:** Zero React hooks, DOM APIs, or side effects inside calculation files. Every formula is a pure function `(input: ValidatedInput) => CalculationResult`.
   * **Defensive Math Guards:** Every division, exponent, or percentage operation must guard against `NaN`, `Infinity`, `-0`, and division-by-zero (`denominator === 0 ? 0 : numerator / denominator`), using integer-cent or high-precision decimal rounding to prevent floating-point drift (e.g., `$0.30000000000000004`).
3. **Compound Component Pattern for Calculator UI (`src/components/ui/`):**
   * Build reusable, accessible primitives (`<CalculatorShell>`, `<SliderInputPair>`, `<PresetSelector>`, `<ResultMetricCard>`, `<BreakdownTable>`, `<ShareEstimateButton>`) so every calculator maintains identical spacing, keyboard navigation, and responsive behavior.
4. **Debounced URL-State Synchronization Pattern:**
   * Sync calculator inputs to `window.history.replaceState` with a `250ms` debounce rather than `router.push` so dragging sliders never triggers Next.js server re-renders or pollutes browser back-button history.
5. **Adapter Pattern for Formatting & Analytics:**
   * Isolate `Intl.NumberFormat` currency/number formatters (`src/lib/formatters.ts`) and privacy-safe event tracking (`src/lib/analytics.ts`) behind thin wrappers so provider changes never touch UI components.

### 6.2 Speed & Core Web Vitals Optimization Rules

* **Server-First / Island Hydration:** Render 85% of the page (Header, Breadcrumbs, H1, Editorial Guide, Comparison Tables, FAQs, Footer) as zero-JS Server Components. Hydrate *only* the interactive calculator widget (`"use client"`).
* **Zero Cumulative Layout Shift (`CLS = 0`):**
  * Reserve explicit `min-h-[90px]` (mobile) and `min-h-[250px]` (in-article) bounding boxes on all `<AdSlot />` wrappers before AdSense scripts load.
  * Apply `tabular-nums` (`font-variant-numeric: tabular-nums`) on all dynamic numbers so rapid slider changes never cause horizontal text jitter.
* **Non-Blocking Third-Party Scripts:** Load Google AdSense (`pagead2.googlesyndication.com`) using Next.js `<Script strategy="afterInteractive" />` so ad network scripts never block First Contentful Paint (FCP) or Largest Contentful Paint (LCP).
* **Zero Heavy Runtime Dependencies:** Avoid shipping Moment.js, Lodash, Chart.js, or heavy UI icon packs. Use native `Intl` APIs, lightweight CSS/SVG progress bars for cost comparisons, and tree-shaken `lucide-react` icons.

## 7. Production Web & Edge Security Architecture

Even static/edge calculator sites face XSS via shared URL parameters, clickjacking, ad-click invalidation attacks, and supply-chain vulnerabilities. Implement defense-in-depth across application code and Cloudflare edge rules:

### 7.1 Input Sanitization & URL Parameter Hardening

* **Strict Zod Schema Parsing:** Anyone can craft a malicious share link like `?users=<script>alert(1)</script>` or `?users=999999999999999`. Every calculator must parse `URLSearchParams` through a strict `zod` schema (`z.coerce.number().min(0).max(1_000_000_000).catch(defaultValue)`) before state initialization.
* **Zero Unsafe HTML Injection:** Prohibit `dangerouslySetInnerHTML` for user-controlled values. Only serialize static JSON-LD objects using safe escaping (`JSON.stringify(schema).replace(/</g, '\\u003c')`).
* **Clipboard & Form Safety:** When implementing "Copy Shareable Link," construct URLs strictly from `window.location.origin + window.location.pathname + validatedSearchParams.toString()`—never copy raw unvalidated `window.location.href`.

### 7.2 Mandatory HTTP Security Headers (`public/_headers` & `next.config.ts`)

Configure Cloudflare Pages (`public/_headers`) to attach strict security headers on every response:

```text
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com; frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com; connect-src 'self' https://pagead2.googlesyndication.com https://cloudflareinsights.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
```

### 7.3 Cloudflare Edge & AdSense Account Protection

* **Clickjacking & Framing Defense:** `X-Frame-Options: DENY` and `frame-ancestors 'none'` prevent malicious sites from embedding your calculators in invisible iframes to hijack AdSense clicks.
* **Cloudflare Bot Fight Mode & DDoS Protection:** Enable Cloudflare's free **Bot Fight Mode** and standard DDoS mitigation to block automated scraper floods from burning Workers invocations or generating invalid AdSense impressions.
* **Authorized Sellers (`public/ads.txt`):** Host a valid `ads.txt` file at `https://calcgrid.site/ads.txt` containing your exact `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` record once your AdSense account is approved to prevent ad spoofing.
* **Environment & Supply-Chain Hygiene:**
  * Keep `.env.local` in `.gitignore` and never expose server secrets with `NEXT_PUBLIC_`.
  * Commit `package-lock.json`, enable GitHub Dependabot security alerts, and audit dependencies with `npm audit` before every release.

## 8. Initial Launch Roadmap: First 20 High-RPM Calculators

Launch with **20 deeply researched calculators** across 3 high-CPC categories rather than hundreds of shallow pages (avoiding Google's *Scaled Content Abuse* penalties).

### Category A: AI API & Token Cost Estimators (`/calculators/ai`)

1. **Gemini API Pricing Calculator** (`/calculators/gemini-api-pricing-calculator`) — Compares Gemini Flash vs. Pro, context caching discounts, and batch API pricing.
2. **OpenAI vs. Claude API Cost Calculator** (`/calculators/openai-vs-claude-api-cost`) — Side-by-side monthly bill estimator based on daily requests and input/output token ratios.
3. **AI Voice Agent Cost Per Minute Calculator** (`/calculators/ai-voice-agent-cost-calculator`) — Estimates combined STT + LLM + TTS + telephony costs (Vapi, Bland, ElevenLabs, OpenAI Realtime).
4. **RAG & Vector Database Cost Calculator** (`/calculators/vector-database-cost-calculator`) — Compares Pinecone, Qdrant Cloud, Weaviate, and Neon `pgvector` storage + query costs.
5. **LLM Prompt Caching Savings Calculator** (`/calculators/llm-prompt-caching-savings-calculator`) — Calculates exact break-even ROI when caching large system prompts.
6. **AI Image & Video Generation API Cost Calculator** (`/calculators/ai-image-video-api-cost-calculator`) — Estimates bulk generation bills across Flux, Midjourney APIs, Sora/Veo, and Runway.
7. **Self-Hosted GPU vs. Cloud API Break-Even Calculator** (`/calculators/self-hosted-llm-gpu-vs-api-cost`) — Compares renting H100/A100 GPUs (RunPod/Lambda) against pay-per-token APIs.

### Category B: Cloud & Serverless Infrastructure Calculators (`/calculators/cloud`)

8. **Cloudflare Workers vs. AWS Lambda Cost Calculator** (`/calculators/cloudflare-workers-vs-aws-lambda-cost`) — Compares request volume, CPU time, and egress fees.
9. **Vercel Bandwidth & Edge Function Overage Calculator** (`/calculators/vercel-bandwidth-overage-calculator`) — Helps startups predict Pro plan overage charges before scaling.
10. **Serverless Postgres Pricing Calculator (Neon vs. Supabase)** (`/calculators/neon-vs-supabase-pricing-calculator`) — Estimates compute hours, storage, and branch costs.
11. **S3 vs. Cloudflare R2 Storage & Egress Calculator** (`/calculators/aws-s3-vs-cloudflare-r2-cost`) — Highlights zero-egress-fee savings for media-heavy apps.
12. **CDN & Video Streaming Bandwidth Cost Calculator** (`/calculators/video-streaming-bandwidth-cost-calculator`) — Compares Cloudflare Stream, Mux, and AWS CloudFront.
13. **Kubernetes vs. Managed PaaS Cost Estimator** (`/calculators/kubernetes-vs-paas-cost-calculator`) — Compares EKS/GKE control plane + node overhead against Render/Railway.

### Category C: SaaS & Agency Unit Economics (`/calculators/saas`)

14. **AI Wrapper SaaS Gross Margin Calculator** (`/calculators/ai-saas-gross-margin-calculator`) — Factors subscription price, average user token usage, Stripe fees (`2.9% + $0.30`), and net margin.
15. **Stripe & Payment Gateway Fee Calculator (US & International)** (`/calculators/stripe-fee-calculator`) — Calculates exact net payout and reverse fee pass-through amounts.
16. **SaaS Churn & MRR Impact Calculator** (`/calculators/saas-churn-mrr-calculator`) — Projects 12-month compounding revenue loss from monthly logo/revenue churn.
17. **Freelance Developer Hourly-to-Retainer Calculator** (`/calculators/freelance-developer-rate-calculator`) — Factors US tax buffer, non-billable hours, and software overhead.
18. **B2B Cold Email Infrastructure Cost Calculator** (`/calculators/cold-email-infrastructure-cost-calculator`) — Estimates domains, Google Workspace/Outlook inboxes, and warmup tool costs.
19. **E-Commerce & Shopify Net Profit Margin Calculator** (`/calculators/shopify-profit-margin-calculator`) — Calculates COGS, ad spend (ROAS), shipping, and transaction fees.
20. **Cloud FinOps ROI & Reserved Instance Savings Calculator** (`/calculators/cloud-reserved-instance-savings-calculator`) — Compares on-demand vs. 1-year/3-year commitment discounts.

## 9. High-Converting "Tool + Editorial Guide" Page Blueprint

Every single calculator URL **must** follow this exact layout to maximize time-on-page, AdSense RPM, and Google search rankings:

```text
+-------------------------------------------------------------------+
| HEADER: CalcGrid Logo | Categories (AI, Cloud, SaaS) | Search     |
+-------------------------------------------------------------------+
| BREADCRUMB: Home > AI Calculators > Gemini API Pricing Calculator |
| H1 TITLE & 2-SENTENCE VALUE PROPOSITION + "Updated Dec 2026"      |
+-------------------------------------------------------------------+
| [AD SLOT 1: Responsive Top Leaderboard - 32px margin below]        |
+-------------------------------------------------------------------+
| INTERACTIVE CALCULATOR CARD                                       |
|  - Left Column: Clean sliders, preset buttons, numeric inputs     |
|  - Right Column: Live USD breakdown, visual bar chart, "Copy Link"|
|  - Optional Contextual Affiliate CTA inside results box           |
+-------------------------------------------------------------------+
| [AD SLOT 2: In-Article Display Ad - 32px padding top & bottom]    |
+-------------------------------------------------------------------+
| EDITORIAL TECHNICAL GUIDE (800 - 1,200 Words Original Content)    |
|  - H2: How This Calculation Works (Exact Mathematical Formula)    |
|  - H2: 2026 Pricing Tiers & Rate Breakdown Table                  |
|  - H2: Real-World Worked Example (e.g., 10,000 Monthly Users)     |
|  - H2: 5 Ways to Optimize & Reduce Your Costs                     |
+-------------------------------------------------------------------+
| [AD SLOT 3: Mid-Content / Pre-FAQ Responsive Ad]                  |
+-------------------------------------------------------------------+
| FREQUENTLY ASKED QUESTIONS (5-6 Q&As with FAQPage JSON-LD Schema) |
| RELATED CALCULATORS GRID (Internal Linking to 3-4 sibling tools)  |
+-------------------------------------------------------------------+
| FOOTER: All Calculators | About | Contact | Privacy | Terms       |
+-------------------------------------------------------------------+
```

## 10. Zero-Budget Traffic, Promotion & Backlink Acquisition Playbook

You do **not** need paid ads or a social media following to bring Tier-1 visitors to `calcgrid.site`. Execute these four free distribution channels immediately after deployment:

### 10.1 Search Engine & AI Search Indexing (Long-Term Passive Traffic)

* **Google Search Console (`search.google.com/search-console`):** Verify `calcgrid.site` via Cloudflare DNS TXT record, submit `https://calcgrid.site/sitemap.xml`, and click **Request Indexing** on each calculator URL.
* **Bing Webmaster Tools + IndexNow (`bing.com/webmasters`):** Import your Google Search Console profile in 1 click and enable **IndexNow** (also supported in Cloudflare Dashboard $\rightarrow$ Caching $\rightarrow$ Crawler Hints). Bing indexes new pages within **24–48 hours** and feeds DuckDuckGo, Yahoo, and Copilot search results.
* **AI Search Citations (ChatGPT / Perplexity / Google AI Overviews):** Because LLMs cannot render interactive sliders inside chat, they frequently link to clean, fast calculator tools when users ask for cost estimates—especially when your page has `WebApplication` and `FAQPage` JSON-LD schemas.

### 10.2 Free Developer & Startup Directories (Day-1 Visitors + Backlinks)

New `.site` domains gain Google ranking trust much faster when indexed by established tech directories. Submit `calcgrid.site` (and individual flagship calculators) to these free platforms:

1. **Product Hunt (`producthunt.com`):** Launch CalcGrid as a free, zero-signup developer and founder utility hub.
2. **Hacker News (`news.ycombinator.com` — "Show HN"):** Post a concise technical title during US morning hours: *"Show HN: CalcGrid – Free, zero-tracking AI API and cloud cost calculators"*.
3. **Indie Hackers (`indiehackers.com`):** Share a build log showing real SaaS unit economics math using your calculators.
4. **Free Tool & AI Aggregators:** Submit to **There's An AI For That**, **Toolify**, **Futurepedia**, **SaaSHub**, and **AlternativeTo** (listing CalcGrid tools as free alternatives to manual pricing spreadsheets).

### 10.3 Value-First Community Sharing (Reddit, X & GitHub — Zero Spam)

Never post raw self-promotion links like *"Check out my new website"* (moderators remove them). Instead, **answer real cost/architecture questions with concrete numbers** and include a pre-filled calculator URL:

* **Target Subreddits:** `r/SaaS`, `r/LocalLLaMA`, `r/nextjs`, `r/webdev`, `r/cloudcomputing`, `r/Entrepreneur`.
* **Optimal Posting Window:** Post between **7:30 PM and 1:30 AM Sri Lanka Time (IST)** to catch US East/West Coast morning and afternoon traffic.
* **Proven Non-Spam Reply Template:**
  > *"I ran the numbers for 50,000 daily requests with 1,500 input tokens and 400 output tokens—Gemini Flash comes out to ~$18/mo vs ~$112/mo on GPT-4o. If you want to adjust the cache hit rate or token counts for your own app, I put together a free interactive calculator here (no signup): `https://calcgrid.site/calculators/openai-vs-claude-api-cost?req=50000&in=1500`"*

### 10.4 Built-In Product Viral Loop (Shareable Scenario Links)

Every calculator includes a prominent **"Copy Shareable Estimate Link"** button that encodes the user's current slider values into URL query parameters (`?users=10000&tokens=2500`). When developers, CTOs, or agency owners share those pre-filled budget links inside company Slack channels, Discord servers, or GitHub issues, every recipient lands directly on `calcgrid.site`—creating compounding referral traffic automatically.

## 11. Google AdSense Approval & Policy Compliance Checklist

Do **not** apply for Google AdSense until **all 8 items** below are live and verified on `https://calcgrid.site`:

1. **Minimum Page Count & Depth:** At least **15–20 published calculators**, each with **800+ words** of original technical explanation and FAQs (no "Coming Soon" or empty placeholder pages).
2. **Mandatory Trust & Legal Pages (Linked in Footer):**
   * `/about` — Explains CalcGrid's mission, methodology, and how pricing benchmarks are maintained.
   * `/contact` — Working contact form or dedicated support email (`contact@calcgrid.site` via Cloudflare Email Routing, which is free).
   * `/privacy-policy` — Explicitly discloses Google AdSense cookies, DoubleClick DART cookies, and Cloudflare Web Analytics.
   * `/terms` — Standard terms of use and financial/pricing estimation disclaimer (*"Estimates are for informational planning purposes; verify official provider pricing before billing commitments"*).
3. **Clean Navigation & Zero Broken Links:** Every header, category, and footer link resolves with HTTP `200`.
4. **Strict Ad Placement Spacing:** Keep at least **150px separation** (or clear card borders + `32px` padding) between interactive sliders/buttons and AdSense units to prevent accidental clicks.
5. **Mobile Responsiveness:** Test every calculator at `375px` mobile width—no horizontal scrolling or overlapping text.
6. **Technical SEO Files Live:**
   * `https://calcgrid.site/robots.txt` allowing `Googlebot` and `Mediapartners-Google`.
   * `https://calcgrid.site/sitemap.xml` dynamically listing all calculator routes and legal pages.
7. **Schema.org Structured Data:** Include `WebApplication`, `BreadcrumbList`, and `FAQPage` JSON-LD scripts on every calculator page so Google displays rich FAQ snippets in search results.
8. **Cookie Consent Banner (GDPR/UK Compliance):** Enable Google AdSense's built-in free **Privacy & Messaging GDPR banner** so UK and EU visitors generate compliant, full-value ad impressions.

## 12. Recommended Repository & Antigravity Workspace Structure

```text
calcgrid/
├── AGENTS.md                          # Always-on global rules & step-by-step protocol for Antigravity
├── .agents/
│   └── skills/
│       ├── production-web-design/
│       │   └── SKILL.md               # UI/UX, design patterns, performance & CLS=0 skill
│       ├── calculator-architecture-seo/
│       │   └── SKILL.md               # Pure math engines, SSG, sitemaps & JSON-LD SEO skill
│       └── security-adsense-compliance/
│           └── SKILL.md               # OWASP security headers, Zod validation & AdSense rules
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout (<html lang="en-US">, Header, Footer, AdSense script)
│   │   ├── page.tsx                   # Homepage (Hero search, Featured categories, Popular tools)
│   │   ├── sitemap.ts                 # Dynamic XML sitemap generator
│   │   ├── robots.ts                  # Robots.txt rules (Googlebot + Mediapartners-Google)
│   │   ├── calculators/
│   │   │   ├── page.tsx               # All Calculators HTML index directory (crawlability hub)
│   │   │   ├── [category]/page.tsx    # Category hub pages (/ai, /cloud, /saas)
│   │   │   └── [slug]/page.tsx        # Dynamic SSG calculator + 800-word guide + JSON-LD schema
│   │   ├── about/page.tsx             # Mandatory AdSense policy page
│   │   ├── contact/page.tsx           # Mandatory AdSense policy page
│   │   ├── privacy-policy/page.tsx    # Mandatory AdSense policy page
│   │   └── terms/page.tsx             # Mandatory AdSense policy page
│   ├── components/
│   │   ├── calculators/               # Modular interactive widgets (GeminiCalc, StripeCalc, etc.)
│   │   ├── ui/                        # Reusable compound UI primitives (SliderInputPair, ResultCard, etc.)
│   │   └── ads/
│   │       └── AdSlot.tsx             # Safe, CLS-free responsive AdSense wrapper component
│   ├── data/
│   │   ├── calculators.ts             # Strategy/Registry of all calculators, metadata, guides & FAQs
│   │   └── pricing-rates.ts           # Centralized 2026 provider pricing constants
│   └── lib/
│       ├── calculators/               # Pure TypeScript calculation functions (zero React imports)
│       ├── validation/                # Zod schemas for URL query params & input clamping
│       ├── formatters.ts              # en-US USD currency & number formatters
│       └── schema.ts                  # WebApplication, BreadcrumbList & FAQPage JSON-LD generators
├── public/
│   ├── _headers                       # Cloudflare Pages OWASP & CSP security headers
│   ├── ads.txt                        # Google AdSense authorized seller record
│   └── og-default.png                 # Clean social sharing OpenGraph image
├── next.config.ts                     # Static export / Cloudflare edge config
└── package.json
```

## 13. Google Antigravity Agent Configuration Files

Copy these four files directly into your repository so **Google Antigravity** enforces clean software design patterns, performance optimization, indexing/SEO architecture, security, AdSense safety, **and strict step-by-step execution with clarifying questions**.

### 13.1 Root Rules: `AGENTS.md`

```markdown
# CalcGrid (`calcgrid.site`) — Workspace Rules & Execution Protocol

## 1. Clarification-First Policy (NO GUESSING)
- **Ask Before Assuming:** Never make silent assumptions about ambiguous requirements, pricing formulas, UI layout preferences, external providers, or scope changes.
- Whenever any detail is unclear or has multiple valid options, **stop and ask concise, direct clarifying questions** with recommended defaults, and wait for user confirmation before writing code.

## 2. Step-by-Step Production Build Protocol (Mandatory Checkpoints)
- **Strict Sequential Execution:** Never build the entire site in one massive unverified dump. Follow the **Production Build Plan** one step at a time.
- **Step Check & User Gate:** At the end of EVERY step:
  1. Run verification checks (`npm run typecheck`, `npm run lint`, `npm run build`, and unit/security checks relevant to that step).
  2. Present a concise **Step Check Summary** listing files created/modified, verification results, and what is ready to inspect.
  3. Explicitly announce the **Next Step** and ask the user for confirmation (`"Ready for Step X?"`) before proceeding.

## 3. Core Technical & Domain Rules
- **Target Audience & Locale:** Build strictly for Tier-1 English-speaking users (US, UK, Canada, Australia). Default to `<html lang="en-US">`, USD (`$`) formatting, and US spelling. Never mix LKR or non-US localizations into public pages.
- **Tech Stack & Design Patterns:** Next.js (App Router, TypeScript `strict: true`), Tailwind CSS, Zod validation, deployed on Cloudflare Pages/Workers ($0/month free-tier target). Follow Strategy/Registry + Pure Functional Engine + Compound Component patterns.
- **Zero-Database Static-First Rule:** Keep all calculator math 100% client-side in pure TypeScript modules (`src/lib/calculators/`) with zero React imports. Render all editorial guides and tables via Static Site Generation (SSG).
- **No Thin Pages:** Never generate a calculator route without an accompanying 800+ word technical guide, formula breakdown, worked example, and structured FAQ section.
- **Security & AdSense Safety:** Validate all URL query params with Zod, enforce strict CSP/security headers, and never place ad slots within 150px of interactive sliders, inputs, or action buttons.
```

### 13.2 Skill 1: `.agents/skills/production-web-design/SKILL.md`

```markdown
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
```

### 13.3 Skill 2: `.agents/skills/calculator-architecture-seo/SKILL.md`

```markdown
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
```

### 13.4 Skill 3: `.agents/skills/security-adsense-compliance/SKILL.md`

```markdown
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
```

## 14. Phased Production Build & Launch Plan (Step-by-Step Execution & Gate Checklist)

Both you and Google Antigravity must build and launch `calcgrid.site` strictly in the **9 sequential steps** below. **Never skip ahead**—complete the **Step Check** and get confirmation before starting the next step.

### Step 0: Pre-Build Clarification & Requirements Lock

* **Goal:** Resolve any open decisions before scaffolding code (no silent assumptions).
* **Clarifying Questions to Confirm:**
  1. Do you prefer **Static HTML Export (`output: 'export'`)** on Cloudflare Pages (100% static, unlimited free requests) or **Cloudflare Workers SSR**? *(Recommended default: `output: 'export'`)*
  2. Which **contact method** should `/contact` use initially: a direct `mailto:contact@calcgrid.site` link via Cloudflare Email Routing, or a serverless form backed by Cloudflare Turnstile? *(Recommended default: Cloudflare Email Routing + clean contact card)*
  3. Do you want to build **Batch 1 (First 5 AI Calculators)** first and deploy live to verify Cloudflare + Search Console, before expanding to Calculators #6–20? *(Recommended default: Yes, deploy after Batch 1)*
* **Step Check Gate:** User answers clarifying questions and approves starting Step 1.

### Step 1: Repository Initialization, Antigravity Skills & Security Baseline

* **Deliverables:**
  * Initialize Next.js (App Router, TypeScript `strict: true`, Tailwind CSS, `zod`, `lucide-react`).
  * Create `AGENTS.md` and `.agents/skills/{production-web-design,calculator-architecture-seo,security-adsense-compliance}/SKILL.md`.
  * Configure `next.config.ts`, `public/_headers` (CSP, HSTS, X-Frame-Options), `public/ads.txt` placeholder, and `.gitignore`.
* **Step Check Gate:** `npm run typecheck` and `npm run build` pass with zero errors; security headers verified. Confirm to proceed to **Step 2**.

### Step 2: Design System, Global Layout & AdSense-Safe UI Primitives

* **Deliverables:**
  * Root `src/app/layout.tsx` (`<html lang="en-US">`, `Inter` + `JetBrains Mono` fonts, responsive Header, Footer, conditional AdSense `<Script>`).
  * Reusable compound UI components in `src/components/ui/` (`CalculatorShell`, `SliderInputPair`, `PresetButtonGroup`, `ResultMetricCard`, `ShareEstimateButton`).
  * Safe `<AdSlot />` component (`min-h-[90px]` / `min-h-[250px]`, `my-8` safe-zone spacing, `Advertisement` label).
* **Step Check Gate:** Responsive layout tested at `375px` mobile and `1280px` desktop; `CLS = 0` verified. Confirm to proceed to **Step 3**.

### Step 3: Core Architecture, Registry, Formatters & SEO Infrastructure

* **Deliverables:**
  * `src/lib/formatters.ts` (`en-US` USD currency & number helpers), `src/lib/validation/` (Zod clamping helpers), and `src/lib/schema.ts` (`WebApplication`, `BreadcrumbList`, `FAQPage` JSON-LD builders).
  * `src/data/pricing-rates.ts` and `src/data/calculators.ts` (Strategy/Registry structure).
  * `src/app/sitemap.ts` and `src/app/robots.ts` (`Googlebot` + `Mediapartners-Google`).
* **Step Check Gate:** `/sitemap.xml` and `/robots.txt` render valid output; JSON-LD schema passes validation. Confirm to proceed to **Step 4**.

### Step 4: Batch 1 — First 5 Flagship AI Calculators (End-to-End Vertical Slice)

* **Deliverables:**
  * Build pure calculation engines + interactive widgets + 800-word technical guides + FAQs for Calculators #1–5:
    1. Gemini API Pricing Calculator
    2. OpenAI vs. Claude API Cost Calculator
    3. AI Voice Agent Cost Per Minute Calculator
    4. RAG & Vector Database Cost Calculator
    5. LLM Prompt Caching Savings Calculator
  * Build Category Hub (`/calculators/ai`), All Calculators Directory (`/calculators`), and Homepage (`/`).
* **Step Check Gate:** All 5 calculators pass unit tests (edge cases: `0`, negative, huge numbers, malformed URL params), word count $\ge 800$ words per page, and `npm run build` succeeds. Confirm to proceed to **Step 5**.

### Step 5: Mandatory Trust & AdSense Policy Pages

* **Deliverables:**
  * Create `/about`, `/contact`, `/privacy-policy` (with Google AdSense & DART cookie disclosures), and `/terms` (with informational estimation disclaimer).
  * Verify all footer and internal navigation links return HTTP `200`.
* **Step Check Gate:** Full site crawl check passes with zero broken links and all AdSense policy disclosures present. Confirm to proceed to **Step 6**.

### Step 6: Production Deployment to Cloudflare Pages & Live Indexing

* **Deliverables:**
  * Push to GitHub and deploy to Cloudflare Pages on `https://calcgrid.site`.
  * Verify live HTTPS, `public/_headers` security headers (via securityheaders.com), `/sitemap.xml`, and `/robots.txt`.
  * Submit sitemap to **Google Search Console** and **Bing Webmaster Tools (IndexNow)** and request indexing on Batch 1 URLs.
* **Step Check Gate:** Live production URLs verified at `https://calcgrid.site` with Lighthouse score $\ge 98$. Confirm to proceed to **Step 7**.

### Step 7: Batch 2 & Batch 3 Expansion (Calculators #6–20)

* **Deliverables:**
  * Iteratively build and verify Cloud Infrastructure Calculators (#8–13) and SaaS/Agency Unit Economics Calculators (#14–20) in small 3–5 calculator increments, running build and content checks after each batch.
* **Step Check Gate:** All 20 calculators live, indexed, and cross-linked via Related Calculators grids. Confirm to proceed to **Step 8**.

### Step 8: Zero-Budget Launch Promotion & Backlink Campaign

* **Deliverables:**
  * Submit `calcgrid.site` to Product Hunt, Hacker News (`Show HN`), Indie Hackers, and top free AI/SaaS directories (There's An AI For That, Toolify, SaaSHub, AlternativeTo).
  * Publish 3–5 value-first answers with pre-filled calculator links in relevant Reddit (`r/SaaS`, `r/LocalLLaMA`, `r/nextjs`) and X discussions during US peak hours (`7:30 PM – 1:30 AM IST`).
* **Step Check Gate:** Search Console confirms Tier-1 (US/UK/CA/AU) impressions and initial referral clicks. Confirm to proceed to **Step 9**.

### Step 9: Google AdSense Review Submission & Payout Setup

* **Deliverables:**
  * Submit `https://calcgrid.site` in Google AdSense, enable GDPR Privacy & Messaging consent banner, and update `public/ads.txt` upon approval.
  * Complete Sri Lanka PIN verification, Form `W-8BEN` tax profile, and SWIFT/PFCA bank wire setup.

## 15. Receiving AdSense Payouts in Sri Lanka

1. **PIN Verification:** Once your AdSense earnings reach **$10**, Google mails a 6-digit verification PIN to your Sri Lankan residential address (takes ~2–4 weeks). Ensure your street address and postal code match your national ID / bank statement accurately.
2. **Tax Info (Form W-8BEN):** Inside AdSense Payments $\rightarrow$ Manage Tax Info, submit **Form W-8BEN** as an individual outside the US. Under the **US–Sri Lanka Income Tax Treaty**, royalty/ad withholding rates are reduced properly when claimed.
3. **Bank Wire Setup ($100 Threshold):** Link a Sri Lankan bank account (Commercial Bank, Sampath Bank, HNB, or NDB) using your branch's **SWIFT/BIC code** and account number. Using a **Personal Foreign Currency Account (PFCA / USD account)** allows you to receive USD directly without forced conversion spreads.