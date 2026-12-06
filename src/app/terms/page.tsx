import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  serializeJsonLd,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "Terms of Use & Estimation Disclaimer",
  description:
    "Terms of Use for CalcGrid.site including our financial and cloud pricing estimation disclaimer, acceptable use policy, and limitation of liability.",
  alternates: {
    canonical: buildCanonicalUrl("/terms"),
  },
};

export default function TermsPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms of Use", path: "/terms" },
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
        <span className="font-medium text-slate-900">Terms of Use</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Effective Date: December 6, 2026 &middot; Website: https://calcgrid.site
        </p>
      </header>

      <article className="mt-8 space-y-8 text-base leading-7 text-slate-700">
        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
          <h2 className="text-base font-bold text-slate-900">
            Informational Pricing &amp; Financial Estimation Disclaimer
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            All calculations, cost comparisons, and benchmark tables on
            CalcGrid.site are provided strictly for informational and
            architectural planning purposes. AI, cloud, and SaaS vendors
            frequently adjust pricing tiers, regional rates, volume discounts,
            and billing units. Always verify official provider pricing and
            contract terms before making billing commitments or financial
            decisions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using CalcGrid.site, you agree to be bound by these
            Terms of Use and our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              Privacy Policy
            </Link>
            . If you do not agree to these terms, please discontinue use of the
            website.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            2. No Professional Financial, Tax, or Legal Advice
          </h2>
          <p>
            CalcGrid is an online utility publisher—not a registered financial
            advisor, accounting firm, or legal practice. Nothing on this site
            constitutes professional financial, tax, or procurement advice.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            3. Intellectual Property &amp; Third-Party Trademarks
          </h2>
          <p>
            All original calculator interfaces, editorial guides, and source
            code on CalcGrid.site are the property of CalcGrid. All third-party
            product names, trademarks, and brand references (including Google
            Gemini, OpenAI, Anthropic Claude, AWS, Cloudflare, Pinecone, Qdrant,
            Weaviate, Neon, and others) belong to their respective owners and
            are referenced solely for factual pricing comparison. CalcGrid is
            not affiliated with or endorsed by these vendors unless explicitly
            disclosed.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            4. Acceptable Use
          </h2>
          <p>
            You may use CalcGrid calculators for personal, educational, and
            commercial planning purposes and share estimate links freely. You
            agree not to attempt to disrupt site availability, scrape pages at
            abusive automated rates, frame CalcGrid inside unauthorized
            clickjacking iframes, or interfere with advertising scripts.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            5. Limitation of Liability
          </h2>
          <p>
            CalcGrid.site is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
            warranties of any kind, express or implied. To the fullest extent
            permitted by law, CalcGrid shall not be liable for any indirect,
            incidental, or consequential damages—including unexpected cloud or
            API billing overages—arising from reliance on estimates generated by
            our tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">6. Contact</h2>
          <p>
            Questions regarding these Terms of Use may be sent to{" "}
            <a
              href="mailto:contact@calcgrid.site"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              contact@calcgrid.site
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
