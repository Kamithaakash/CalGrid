import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Cpu, RefreshCw, ChevronRight } from "lucide-react";
import { PRICING_UPDATED_BADGE } from "@/data/pricing-rates";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  serializeJsonLd,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "About CalcGrid — Methodology & Pricing Benchmarks",
  description:
    "Learn about CalcGrid.site: our mission, 100% client-side calculation architecture, and how we maintain verified 2026 USD AI, Cloud, and SaaS pricing benchmarks.",
  alternates: {
    canonical: buildCanonicalUrl("/about"),
  },
};

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-600">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span className="font-medium text-slate-900">About</span>
      </nav>

      <header>
        <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
          {PRICING_UPDATED_BADGE}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          About CalcGrid
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          CalcGrid.site is an independent engineering and FinOps utility hub
          built to help software developers, founders, and finance teams model
          real-world AI API, cloud infrastructure, and SaaS unit economics with
          zero signup friction.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <Cpu className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            100% Client-Side Math
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Every formula runs locally in your browser using deterministic
            TypeScript math engines. Your traffic volumes and budget numbers
            never leave your device.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <RefreshCw className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            Version-Dated Benchmarks
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Provider pricing rates are stored in centralized, version-dated USD
            datasets and reviewed against official vendor pricing pages.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <ShieldCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-semibold text-slate-900">
            Transparent Formulas
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Every calculator publishes its exact mathematical formula, worked
            example, and key assumptions so you can audit every dollar.
          </p>
        </div>
      </div>

      <article className="mt-10 space-y-6 text-base leading-7 text-slate-700">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Our Mission</h2>
          <p>
            Modern AI and cloud pricing pages are scattered across token tiers,
            context caching multipliers, read/write units, egress brackets, and
            telephony surcharges. Estimating a production monthly bill often
            requires piecing together five separate vendor tables in a brittle
            spreadsheet.
          </p>
          <p>
            CalcGrid solves this by turning complex provider pricing schedules
            into fast, interactive estimators paired with deep technical guides.
            Every calculator supports shareable URL scenarios so engineering
            leads can paste a pre-filled budget estimate directly into Slack,
            GitHub issues, or board decks.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            How We Maintain Pricing Accuracy
          </h2>
          <p>
            All rates on CalcGrid are standardized in US Dollars (USD) using
            published pay-as-you-go rates for US/global cloud regions (such as{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
              us-east-1
            </code>
            ). Each calculator displays a visible update badge indicating when
            its underlying rate table was last verified.
          </p>
          <p>
            Because AI and cloud providers revise pricing tiers frequently, our
            estimates are intended for architectural planning and budgeting.
            Always confirm final rates on official vendor billing consoles
            before signing annual commitments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            Spot a Pricing Change or Want a New Calculator?
          </h2>
          <p>
            We welcome rate updates, formula feedback, and requests for new
            calculators. Reach out anytime via our{" "}
            <Link
              href="/contact"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
