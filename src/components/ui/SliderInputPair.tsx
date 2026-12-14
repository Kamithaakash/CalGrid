"use client";

import type { ChangeEvent } from "react";

export interface SliderInputPairProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Optional prefix displayed inside the number input (e.g., "$") */
  prefix?: string;
  /** Optional suffix displayed inside the number input (e.g., "%", "tokens") */
  suffix?: string;
  /** Accessible helper text linked via aria-describedby */
  helperText?: string;
  /** Formatted display badge shown next to label (optional) */
  formattedValue?: string;
  onChange: (value: number) => void;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function SliderInputPair({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  helperText,
  formattedValue,
  onChange,
}: SliderInputPairProps) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const sliderId = `${id}-slider`;

  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === "") {
      onChange(min);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(clamp(parsed, min, max));
    }
  };

  const handleSliderChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parsed = Number(event.target.value);
    if (Number.isFinite(parsed)) {
      onChange(clamp(parsed, min, max));
    }
  };

  const safeValue = clamp(value, min, max);

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-1.5">
          <label htmlFor={id} className="text-sm font-medium text-slate-900">
            {label}
          </label>
          {formattedValue ? (
            <span className="text-xs font-mono tabular-nums text-slate-500 sm:hidden">
              {formattedValue}
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          {formattedValue ? (
            <span className="hidden text-xs font-mono tabular-nums text-slate-500 sm:inline">
              {formattedValue}
            </span>
          ) : null}

          <div className="relative flex w-full items-center sm:w-auto">
            {prefix ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-sm font-mono text-slate-500"
              >
                {prefix}
              </span>
            ) : null}
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              value={safeValue}
              aria-describedby={helperId}
              onChange={handleNumberChange}
              className={`min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 text-right font-mono text-base font-medium tabular-nums text-slate-900 transition-colors hover:border-slate-400 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25 sm:min-h-0 sm:w-36 sm:py-1.5 sm:text-sm ${
                prefix ? "pl-7" : "pl-3"
              } ${suffix ? "pr-13" : "pr-3"}`}
            />
            {suffix ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 text-xs font-medium text-slate-500"
              >
                {suffix}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex min-h-[32px] items-center">
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={safeValue}
          aria-label={`${label} slider`}
          aria-describedby={helperId}
          onChange={handleSliderChange}
          className="calcgrid-slider"
        />
      </div>

      {helperText ? (
        <p id={helperId} className="text-xs leading-relaxed text-slate-600">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
