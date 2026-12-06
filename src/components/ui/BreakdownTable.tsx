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
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <th scope="col" className="px-3.5 py-2.5">
              Component
            </th>
            <th scope="col" className="px-3.5 py-2.5 text-right">
              Estimated Cost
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
                <td className="px-3.5 py-2.5 align-top">
                  <div className="font-medium text-slate-900">{row.label}</div>
                  {row.detail ? (
                    <div className="text-xs text-slate-500">{row.detail}</div>
                  ) : null}
                  {clampedPercent !== undefined ? (
                    <div
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-150"
                        style={{ width: `${clampedPercent}%` }}
                      />
                    </div>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-right align-top font-mono font-semibold tabular-nums text-slate-900">
                  {row.amount}
                </td>
              </tr>
            );
          })}
        </tbody>
        {totalLabel && totalAmount ? (
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
              <th scope="row" className="px-3.5 py-2.5 text-left text-slate-900">
                {totalLabel}
              </th>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono tabular-nums text-blue-700">
                {totalAmount}
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
