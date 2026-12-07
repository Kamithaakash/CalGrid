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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
