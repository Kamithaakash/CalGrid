import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { CalculatorRenderer } from "@/components/calculators/CalculatorRenderer";
import {
  getCalculatorBySlug,
  getCategoryBySlug,
  getPublishedCalculators,
  getRelatedCalculators,
} from "@/data/calculators";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildFaqSchema,
  buildWebApplicationSchema,
  serializeJsonLd,
} from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return getPublishedCalculators().map((calc) => ({ slug: calc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) {
    return { title: "Calculator Not Found" };
  }

  const canonical = buildCanonicalUrl(`/calculators/${calculator.slug}`);

  return {
    title: calculator.metaTitle,
    description: calculator.metaDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: calculator.metaTitle,
      description: calculator.metaDescription,
      url: canonical,
      type: "website",
      locale: "en_US",
      siteName: "CalcGrid",
    },
  };
}

export default async function CalculatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calculator = getCalculatorBySlug(slug);

  if (!calculator) {
    notFound();
  }

  const category = getCategoryBySlug(calculator.category);
  const related = getRelatedCalculators(calculator, 4);
  const pagePath = `/calculators/${calculator.slug}`;

  const webAppSchema = buildWebApplicationSchema({
    name: calculator.title,
    description: calculator.metaDescription,
    path: pagePath,
    dateModified: calculator.lastModified,
  });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    {
      name: category?.name ?? "Calculators",
      path: category ? `/calculators/${category.slug}` : "/calculators",
    },
    { name: calculator.title, path: pagePath },
  ]);

  const faqSchema = buildFaqSchema(calculator.faqs);

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 sm:py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-3 flex items-center gap-1.5 overflow-hidden text-xs text-slate-600"
      >
        <Link href="/" className="shrink-0 hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <Link
          href={category ? `/calculators/${category.slug}` : "/calculators"}
          className="shrink-0 hover:text-blue-600"
        >
          {category?.shortName ?? "Calculators"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        <span className="truncate font-medium text-slate-900">
          {calculator.shortTitle}
        </span>
      </nav>

      {/* Compact Above-the-Fold Header */}
      <header className="max-w-4xl">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            {calculator.title}
          </h1>
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 sm:text-xs">
            {calculator.updatedLabel}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {calculator.summary}
        </p>
      </header>

      {/* Ad Slot 1: Responsive Top Leaderboard with safe-zone margin */}
      <AdSlot variant="leaderboard" label="Advertisement" />

      {/* Zone 1: Interactive Calculator Island */}
      <CalculatorRenderer slug={calculator.slug} />

      {/* Ad Slot 2: In-Article Display Ad with 32px safe padding */}
      <AdSlot variant="in-article" label="Advertisement" />

      {/* Zone 2: Static Server-Rendered Technical Guide (800+ Words) */}
      <article className="mx-auto max-w-4xl space-y-10">
        {calculator.guideSections.map((section, idx) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, pIdx) => (
              <p
                key={`${idx}-${pIdx}`}
                className="text-base leading-7 text-slate-700"
              >
                {paragraph}
              </p>
            ))}

            {section.formula ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sm:text-xs">
                  Mathematical Formula
                </p>
                <code className="block break-words whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-900 sm:text-sm">
                  {section.formula}
                </code>
              </div>
            ) : null}

            {section.bullets ? (
              <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700 sm:text-base">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}

            {/* Inject 2026 Benchmark Comparison (Stacked Cards on Mobile, Table on Desktop) */}
            {idx === 0 && calculator.benchmarks.length > 0 ? (
              <div className="pt-2">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  2026 Pricing Tiers &amp; Rate Benchmarks (USD)
                </h3>

                {/* Mobile stacked cards (zero horizontal scroll) */}
                <div className="space-y-3 md:hidden">
                  {calculator.benchmarks.map((row) => (
                    <div
                      key={`mobile-${row.provider}-${row.tier}`}
                      className="rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {row.provider}
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-blue-700">
                          {row.rate}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {row.tier}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {row.notes}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Desktop semantic table */}
                <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                        <th scope="col" className="px-4 py-3">
                          Provider
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Tier / Model
                        </th>
                        <th scope="col" className="px-4 py-3">
                          2026 Rate (USD)
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {calculator.benchmarks.map((row) => (
                        <tr key={`${row.provider}-${row.tier}`}>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                            {row.provider}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-800">
                            {row.tier}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold tabular-nums text-blue-700 sm:text-sm">
                            {row.rate}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{row.notes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </section>
        ))}
      </article>

      {/* Ad Slot 3: Pre-FAQ Responsive Ad */}
      <AdSlot variant="rectangle" label="Advertisement" />

      {/* Frequently Asked Questions */}
      <section aria-label="Frequently Asked Questions" className="mx-auto max-w-4xl">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Frequently Asked Questions
        </h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {calculator.faqs.map((faq) => (
            <div key={faq.question} className="p-4 sm:p-6">
              <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
                {faq.question}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Calculators Grid (Internal Linking) */}
      {related.length > 0 ? (
        <section
          aria-label="Related Calculators"
          className="mt-14 border-t border-slate-200 pt-10"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Related Calculators
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/calculators/${item.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                    {item.shortTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                  Open tool
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
