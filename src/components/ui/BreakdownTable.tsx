export interface BreakdownRow {
  id: string;
  label: string;
  detail?: string;
  amount: string;
  /** Optional 0-100 percentage width for a lightweight visual share bar */
  sharePercent?: number;
  highlight?: boolean;
}

export interface BreakdownTableProps {
  caption?: string;
  rows: readonly BreakdownRow[];
  totalLabel?: string;
  totalAmount?: string;
}

export function BreakdownTable({
  caption = "Cost breakdown",
  rows,
  totalLabel,
  totalAmount,
}: BreakdownTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600 sm:text-xs">
            <th scope="col" className="px-3 py-2.5 sm:px-3.5">
              Component
            </th>
            <th scope="col" className="px-3 py-2.5 text-right sm:px-3.5">
              Cost
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => {
            const clampedPercent =
              typeof row.sharePercent === "number" && Number.isFinite(row.sharePercent)
                ? Math.min(100, Math.max(0, row.sharePercent))
                : undefined;

            return (
              <tr
                key={row.id}
                className={row.highlight ? "bg-blue-50/40" : undefined}
              >
                <td className="px-3 py-2.5 align-top sm:px-3.5">
                  <div className="break-words text-xs font-medium text-slate-900 sm:text-sm">
                    {row.label}
                  </div>
                  {row.detail ? (
                    <div className="mt-0.5 break-words text-[11px] leading-snug text-slate-500 sm:text-xs">
                      {row.detail}
                    </div>
                  ) : null}
                  {clampedPercent !== undefined ? (
                    <div
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-slate-100 sm:max-w-[180px]"
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-150"
                        style={{ width: `${clampedPercent}%` }}
                      />
                    </div>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right align-top font-mono text-xs font-semibold tabular-nums text-slate-900 sm:px-3.5 sm:text-sm">
                  {row.amount}
                </td>
              </tr>
            );
          })}
        </tbody>
        {totalLabel && totalAmount ? (
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
              <th
                scope="row"
                className="px-3 py-2.5 text-left text-xs text-slate-900 sm:px-3.5 sm:text-sm"
              >
                {totalLabel}
              </th>
              <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs tabular-nums text-blue-700 sm:px-3.5 sm:text-sm">
                {totalAmount}
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
