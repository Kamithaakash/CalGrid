export interface ResultMetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  variant?: "default" | "primary" | "positive";
}

const VARIANT_CLASSES = {
  default: "border-slate-200 bg-white text-slate-900",
  primary: "border-blue-200 bg-blue-50/70 text-slate-900",
  positive: "border-emerald-200 bg-emerald-50/70 text-slate-900",
} as const;

const VALUE_CLASSES = {
  default: "text-slate-900",
  primary: "text-blue-700",
  positive: "text-emerald-700",
} as const;

export function ResultMetricCard({
  label,
  value,
  sublabel,
  variant = "default",
}: ResultMetricCardProps) {
  return (
    <div className={`rounded-xl border p-4 ${VARIANT_CLASSES[variant]}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-600">
        {label}
      </p>
      <p
        className={`mt-1 font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-3xl ${VALUE_CLASSES[variant]}`}
      >
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 text-xs text-slate-600">{sublabel}</p>
      ) : null}
    </div>
  );
}
