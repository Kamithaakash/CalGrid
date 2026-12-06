import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";

export interface CalculatorShellProps {
  /** Accessible section label for screen readers */
  ariaLabel?: string;
  /** Optional header label above the 2-column grid */
  title?: string;
  /** Optional preset selector strip rendered at the top of the card */
  presets?: ReactNode;
  /** Left column: interactive sliders, inputs, and toggles */
  inputs: ReactNode;
  /** Right column: live USD breakdown, metric cards, and share CTA */
  results: ReactNode;
  /** Optional footer bar inside the calculator card (e.g., affiliate disclosure or assumptions note) */
  footer?: ReactNode;
  /** Optional reset handler */
  onReset?: () => void;
}

export function CalculatorShell({
  ariaLabel = "Interactive Calculator",
  title,
  presets,
  inputs,
  results,
  footer,
  onReset,
}: CalculatorShellProps) {
  return (
    <section
      aria-label={ariaLabel}
      className="rounded-2xl border border-slate-200 bg-white shadow-xs"
    >
      {(title || onReset || presets) && (
        <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-4 sm:px-6 rounded-t-2xl">
          {(title || onReset) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {title ? (
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700">
                  {title}
                </h2>
              ) : (
                <span />
              )}
              {onReset ? (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset defaults
                </button>
              ) : null}
            </div>
          )}
          {presets ? <div className={title || onReset ? "mt-3" : ""}>{presets}</div> : null}
        </div>
      )}

      <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="space-y-6 p-4 sm:p-6 lg:col-span-7">{inputs}</div>
        <div className="flex min-h-[280px] flex-col justify-between gap-6 bg-slate-50/60 p-4 sm:p-6 lg:col-span-5 lg:rounded-br-2xl">
          {results}
        </div>
      </div>

      {footer ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 sm:px-6 rounded-b-2xl">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
