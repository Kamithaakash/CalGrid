import Link from "next/link";
import { Calculator } from "lucide-react";

const CATEGORY_LINKS = [
  { href: "/calculators", label: "All Calculators" },
  { href: "/calculators/ai", label: "AI API & LLM Calculators" },
  { href: "/calculators/cloud", label: "Cloud & Serverless Calculators" },
  { href: "/calculators/saas", label: "SaaS & Agency Unit Economics" },
] as const;

const POLICY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-14 border-t border-slate-200 bg-slate-50 pb-[env(safe-area-inset-bottom)] sm:mt-16">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600 text-white">
                <Calculator className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight">CalcGrid</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Fast, privacy-first cost calculators and pricing benchmarks for AI APIs,
              cloud infrastructure, and SaaS unit economics. All calculations run
              locally in your browser with zero signup required.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 md:col-span-7 md:grid-cols-7">
            <div className="md:col-span-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Calculators
              </h2>
              <ul className="mt-3 space-y-1">
                {CATEGORY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[36px] items-center text-sm text-slate-600 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Company &amp; Legal
              </h2>
              <ul className="mt-3 space-y-1">
                {POLICY_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-[36px] items-center text-sm text-slate-600 transition-colors hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} CalcGrid.site. All rights reserved.</p>
          <p>
            Estimates are displayed in USD ($) for informational planning purposes.
            Verify official provider pricing before billing commitments.
          </p>
        </div>
      </div>
    </footer>
  );
}
