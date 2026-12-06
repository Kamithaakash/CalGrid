import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  serializeJsonLd,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "CalcGrid.site Privacy Policy: client-side calculator processing, Google AdSense and DoubleClick DART cookie disclosures, Cloudflare Web Analytics, and user opt-out rights.",
  alternates: {
    canonical: buildCanonicalUrl("/privacy-policy"),
  },
};

export default function PrivacyPolicyPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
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
        <span className="font-medium text-slate-900">Privacy Policy</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Effective Date: December 6, 2026 &middot; Website: https://calcgrid.site
        </p>
      </header>

      <article className="mt-8 space-y-8 text-base leading-7 text-slate-700">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            1. Privacy-First, Client-Side Calculator Architecture
          </h2>
          <p>
            CalcGrid.site (&ldquo;CalcGrid&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) is designed to
            operate without user accounts, logins, or backend databases. All
            calculator inputs—such as request volumes, token counts, call
            minutes, and pricing parameters—are processed 100% locally inside
            your web browser. We do not collect, transmit, or store your
            calculator inputs on our servers.
          </p>
          <p>
            When you use the &ldquo;Copy Shareable Estimate Link&rdquo; button, your
            selected numeric parameters are encoded directly into the URL query
            string so you can share the scenario with colleagues. Only share
            those links with recipients you intend to view the estimate.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            2. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p>
            To keep CalcGrid free to use, we display advertisements served by{" "}
            <strong>Google AdSense</strong> and Google&apos;s certified advertising
            partners. Third-party vendors, including Google, use cookies
            (including the DoubleClick DART cookie) to serve ads based on a
            user&apos;s prior visits to CalcGrid.site or other websites on the
            internet.
          </p>
          <p>
            Google&apos;s use of advertising cookies enables it and its partners to
            serve ads to you based on your visit to our site and/or other sites
            on the internet. You may opt out of personalized advertising at any
            time by visiting{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              Google Ads Settings
            </a>
            . Alternatively, you can opt out of third-party vendor cookies for
            personalized advertising by visiting{" "}
            <a
              href="https://optout.aboutads.info"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              www.aboutads.info
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            3. Cookieless Web Analytics (Cloudflare Web Analytics)
          </h2>
          <p>
            We use <strong>Cloudflare Web Analytics</strong> to measure
            aggregate page views, Core Web Vitals performance, and general
            geographic trends. Cloudflare Web Analytics is privacy-first and
            does not use client-side state, cookies, or localStorage to track
            individual visitors across websites.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            4. EEA, UK (GDPR) &amp; California (CCPA/CPRA) Privacy Rights
          </h2>
          <p>
            Visitors from the European Economic Area (EEA), the United Kingdom,
            and Switzerland are presented with a Google-certified Consent
            Management Platform (CMP) banner allowing you to grant, customize,
            or decline consent for advertising cookies before personalized ads
            are served.
          </p>
          <p>
            California residents have the right to opt out of the &ldquo;sale&rdquo; or
            &ldquo;sharing&rdquo; of personal information for cross-context behavioral
            advertising through the privacy preference controls and Google Ads
            Settings linked above. Because CalcGrid does not maintain user
            accounts, we do not store personal profiles.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            5. Direct Email Communications
          </h2>
          <p>
            If you email us at{" "}
            <a
              href="mailto:contact@calcgrid.site"
              className="font-medium text-blue-600 underline hover:text-blue-700"
            >
              contact@calcgrid.site
            </a>
            , we use your email address and message solely to respond to your
            inquiry. We never sell or share your email address with third-party
            marketers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            6. Changes &amp; Contact
          </h2>
          <p>
            We may update this Privacy Policy periodically to reflect regulatory
            or operational changes. The effective date at the top of this page
            indicates the most recent revision. For any privacy questions,
            contact{" "}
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
