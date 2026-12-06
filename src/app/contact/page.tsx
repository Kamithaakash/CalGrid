import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Clock, MessageSquare, ChevronRight } from "lucide-react";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  serializeJsonLd,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "Contact CalcGrid",
  description:
    "Contact the CalcGrid.site team for pricing rate updates, new calculator suggestions, bug reports, or privacy and advertising inquiries.",
  alternates: {
    canonical: buildCanonicalUrl("/contact"),
  },
};

export default function ContactPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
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
        <span className="font-medium text-slate-900">Contact</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Contact CalcGrid
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          Have a provider pricing update, a new calculator request, or a
          question about our methodology? Send us an email directly and our team
          will get back to you.
        </p>
      </header>

      <section
        aria-label="Direct email contact"
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Mail className="h-4 w-4" aria-hidden="true" />
              Direct Support Email
            </div>
            <p className="font-mono text-xl font-bold text-slate-900 sm:text-2xl">
              contact@calcgrid.site
            </p>
            <p className="flex items-center gap-1.5 text-xs text-slate-600">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Typical response time: 1–2 business days (US business hours).
            </p>
          </div>

          <a
            href="mailto:contact@calcgrid.site?subject=CalcGrid%20Inquiry"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Email CalcGrid
          </a>
        </div>
      </section>

      <section aria-label="Common inquiry topics" className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MessageSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
            Pricing Corrections &amp; Rate Updates
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            If an AI or cloud vendor recently changed token or compute rates,
            include the calculator URL and a link to the official vendor pricing
            page so we can update our dataset quickly.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MessageSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
            New Calculator Requests &amp; Privacy Inquiries
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Suggest a new AI, Cloud, or SaaS cost estimator, report a bug, or
            send GDPR/CCPA privacy inquiries to{" "}
            <a
              href="mailto:contact@calcgrid.site"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              contact@calcgrid.site
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
