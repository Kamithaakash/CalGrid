"use client";

import { useMemo, useState } from "react";
import { PAYMENT_GATEWAY_RATES } from "@/data/pricing-rates";
import {
  DEFAULT_STRIPE_FEE_INPUT,
  STRIPE_CARD_TYPES,
  calculateStripeFee,
  stripeFeeQuerySchema,
  type StripeCardType,
  type StripeFeeInput,
} from "@/lib/calculators/stripe-fee";
import { formatNumber, formatPercent, formatUSD } from "@/lib/formatters";
import {
  useCalculatorUrlState,
  useDebouncedUrlSync,
} from "@/lib/validation/use-url-state";
import {
  BreakdownTable,
  CalculatorShell,
  PresetButtonGroup,
  ResultMetricCard,
  ShareEstimateButton,
  SliderInputPair,
} from "@/components/ui";

type PresetId = "saasSub" | "agencyInvoice" | "intlClient";

const PRESETS: Record<PresetId, StripeFeeInput> = {
  saasSub: {
    amountUsd: 49,
    cardType: "stripeUsDomestic",
    includeStripeBilling: true,
    monthlyTransactions: 500,
  },
  agencyInvoice: {
    amountUsd: 2_500,
    cardType: "stripeAch",
    includeStripeBilling: false,
    monthlyTransactions: 12,
  },
  intlClient: {
    amountUsd: 100,
    cardType: "stripeIntlFx",
    includeStripeBilling: false,
    monthlyTransactions: 250,
  },
};

export function StripeFeeCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(stripeFeeQuerySchema, DEFAULT_STRIPE_FEE_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    undefined,
  );
  const activePreset = hasInitialQuery ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      amountUsd: input.amountUsd,
      cardType: input.cardType,
      includeStripeBilling: input.includeStripeBilling ? 1 : 0,
      monthlyTransactions: input.monthlyTransactions,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateStripeFee(input), [input]);

  const updateField = <K extends keyof StripeFeeInput>(
    key: K,
    value: StripeFeeInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <CalculatorShell
      ariaLabel="Stripe & Payment Gateway Fee Calculator"
      title="Payment Amount & Card Region"
      onReset={() => {
        setSelectedPreset(undefined);
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Common payment presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "saasSub", label: "$49 SaaS + Stripe Billing" },
            { id: "agencyInvoice", label: "$2,500 B2B ACH Invoice" },
            { id: "intlClient", label: "$100 International + FX" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="stripe-amount"
            label="Transaction / Invoice Amount (USD)"
            value={input.amountUsd}
            min={0}
            max={25_000}
            step={5}
            prefix="$"
            helperText="Enter the charge amount to see net payout—or the target payout to see reverse pass-through."
            onChange={(v) => updateField("amountUsd", v)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="stripe-card-type"
              className="block text-sm font-medium text-slate-900"
            >
              Payment Method / Region
            </label>
            <select
              id="stripe-card-type"
              value={input.cardType}
              onChange={(e) =>
                updateField("cardType", e.target.value as StripeCardType)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {STRIPE_CARD_TYPES.map((key) => {
                const item = PAYMENT_GATEWAY_RATES[key];
                return (
                  <option key={key} value={key}>
                    {item.label} ({item.percent}%
                    {item.fixedUsd > 0 ? ` + $${item.fixedUsd.toFixed(2)}` : ""}
                    {item.capUsd ? `, $${item.capUsd} cap` : ""})
                  </option>
                );
              })}
            </select>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <input
              type="checkbox"
              checked={input.includeStripeBilling}
              onChange={(e) =>
                updateField("includeStripeBilling", e.target.checked)
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            <span className="text-sm">
              <span className="font-medium text-slate-900">
                Include Stripe Billing Subscription Fee (+0.7%)
              </span>
              <span className="block text-xs text-slate-600">
                Applies to recurring SaaS subscriptions managed via Stripe Billing.
              </span>
            </span>
          </label>

          <SliderInputPair
            id="stripe-monthly-tx"
            label="Monthly Transactions (for Volume Forecast)"
            value={input.monthlyTransactions}
            min={1}
            max={10_000}
            step={10}
            helperText="Used to project total monthly gross volume and cumulative processing fees."
            onChange={(v) => updateField("monthlyTransactions", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <ResultMetricCard
                label="Net Payout You Keep"
                value={formatUSD(result.netPayoutUsd)}
                sublabel={`Stripe fee: ${formatUSD(result.stripeFeeUsd)} (${formatPercent(result.effectiveRatePercent, 2)} effective rate)`}
                variant="primary"
              />
              <ResultMetricCard
                label={`To Receive Exactly ${formatUSD(input.amountUsd)}`}
                value={`Charge ${formatUSD(result.chargeToReceiveExactUsd)}`}
                sublabel="Reverse pass-through invoice amount covering the processing fee"
                variant="positive"
              />
            </div>

            <BreakdownTable
              caption="Per-transaction gateway comparison and monthly fee volume"
              rows={[
                {
                  id: "stripe",
                  label: result.rateLabel,
                  detail: `${formatNumber(input.monthlyTransactions)} tx/mo = ${formatUSD(result.monthlyStripeFees)}/mo fees`,
                  amount: `${formatUSD(result.stripeFeeUsd)} / tx`,
                  highlight: true,
                },
                {
                  id: "paypal",
                  label: "PayPal Standard US (3.49% + $0.49)",
                  detail: "Alternative checkout fee on identical amount",
                  amount: `${formatUSD(result.paypalFeeUsd)} / tx`,
                },
                {
                  id: "mor",
                  label: "Paddle / Lemon Squeezy MoR (5% + $0.50)",
                  detail: "Includes global sales tax / VAT compliance as Merchant of Record",
                  amount: `${formatUSD(result.morFeeUsd)} / tx`,
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Uses standard 2026 Stripe US published pricing (2.9% + $0.30 domestic, +1.5% international, +1% FX, 0.8% ACH capped at $5.00)."
    />
  );
}
