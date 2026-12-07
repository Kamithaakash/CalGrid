"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SHOPIFY_MARGIN_INPUT,
  SHOPIFY_PLAN_IDS,
  SHOPIFY_PLAN_RATES,
  calculateShopifyMargin,
  shopifyMarginQuerySchema,
  type ShopifyMarginInput,
  type ShopifyPlanId,
} from "@/lib/calculators/shopify-profit-margin";
import { formatPercent, formatUSD } from "@/lib/formatters";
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

type PresetId = "skincareDtc" | "apparelStore" | "highTicket";

const PRESETS: Record<PresetId, ShopifyMarginInput> = {
  skincareDtc: {
    sellingPriceUsd: 68,
    cogsUsd: 18,
    shippingCostUsd: 6.5,
    adSpendPerOrderUsd: 22,
    shopifyPlan: "basic",
    returnRatePercent: 5,
    monthlyOrders: 500,
  },
  apparelStore: {
    sellingPriceUsd: 85,
    cogsUsd: 26,
    shippingCostUsd: 8,
    adSpendPerOrderUsd: 28,
    shopifyPlan: "shopify",
    returnRatePercent: 14,
    monthlyOrders: 1_200,
  },
  highTicket: {
    sellingPriceUsd: 249,
    cogsUsd: 78,
    shippingCostUsd: 15,
    adSpendPerOrderUsd: 65,
    shopifyPlan: "advanced",
    returnRatePercent: 6,
    monthlyOrders: 400,
  },
};

export function ShopifyMarginCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    shopifyMarginQuerySchema,
    DEFAULT_SHOPIFY_MARGIN_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "skincareDtc",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "skincareDtc"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      sellingPriceUsd: input.sellingPriceUsd,
      cogsUsd: input.cogsUsd,
      shippingCostUsd: input.shippingCostUsd,
      adSpendPerOrderUsd: input.adSpendPerOrderUsd,
      shopifyPlan: input.shopifyPlan,
      returnRatePercent: input.returnRatePercent,
      monthlyOrders: input.monthlyOrders,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateShopifyMargin(input), [input]);

  const updateField = <K extends keyof ShopifyMarginInput>(
    key: K,
    value: ShopifyMarginInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <CalculatorShell
      ariaLabel="E-Commerce & Shopify Net Profit Margin Calculator"
      title="Order Economics & Ad Spend (ROAS)"
      onReset={() => {
        setSelectedPreset("skincareDtc");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Store presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "skincareDtc", label: "Beauty / DTC ($68 AOV)" },
            { id: "apparelStore", label: "Apparel ($85 AOV, 14% Returns)" },
            { id: "highTicket", label: "High-Ticket ($249 AOV)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="sh-price"
              label="Average Order Value (AOV)"
              value={input.sellingPriceUsd}
              min={10}
              max={1_000}
              step={1}
              prefix="$"
              onChange={(v) => updateField("sellingPriceUsd", v)}
            />
            <SliderInputPair
              id="sh-cogs"
              label="Landed Product Cost (COGS)"
              value={input.cogsUsd}
              min={0}
              max={500}
              step={1}
              prefix="$"
              onChange={(v) => updateField("cogsUsd", v)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="sh-shipping"
              label="Fulfillment & Shipping Cost"
              value={input.shippingCostUsd}
              min={0}
              max={100}
              step={0.5}
              prefix="$"
              onChange={(v) => updateField("shippingCostUsd", v)}
            />
            <SliderInputPair
              id="sh-adspend"
              label="Ad Spend per Order (CPA)"
              value={input.adSpendPerOrderUsd}
              min={0}
              max={300}
              step={1}
              prefix="$"
              onChange={(v) => updateField("adSpendPerOrderUsd", v)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sh-plan"
              className="block text-sm font-medium text-slate-900"
            >
              Shopify Plan (Payments Rate)
            </label>
            <select
              id="sh-plan"
              value={input.shopifyPlan}
              onChange={(e) =>
                updateField("shopifyPlan", e.target.value as ShopifyPlanId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {SHOPIFY_PLAN_IDS.map((key) => (
                <option key={key} value={key}>
                  {SHOPIFY_PLAN_RATES[key].label} — $
                  {SHOPIFY_PLAN_RATES[key].monthlyPlanUsd}/mo
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="sh-returns"
              label="Refund / Return Rate"
              value={input.returnRatePercent}
              min={0}
              max={35}
              step={1}
              suffix="%"
              onChange={(v) => updateField("returnRatePercent", v)}
            />
            <SliderInputPair
              id="sh-orders"
              label="Monthly Orders"
              value={input.monthlyOrders}
              min={0}
              max={25_000}
              step={50}
              onChange={(v) => updateField("monthlyOrders", v)}
            />
          </div>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="Net Profit Margin"
              value={formatPercent(result.netMarginPercent)}
              sublabel={`${formatUSD(result.netProfitPerOrder)} net profit/order · ${formatUSD(result.monthlyNetProfit, { whole: true })}/mo net profit`}
              variant={result.netProfitPerOrder > 0 ? "positive" : "primary"}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Actual ROAS
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {result.actualRoas > 0 ? `${result.actualRoas.toFixed(2)}x` : "N/A"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Break-Even ROAS
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-blue-700">
                  {result.breakEvenRoas > 0
                    ? `${result.breakEvenRoas.toFixed(2)}x`
                    : "N/A"}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Per-order Shopify unit economics breakdown"
              rows={[
                { id: "aov", label: "Order Revenue (AOV)", amount: formatUSD(input.sellingPriceUsd) },
                { id: "cogs", label: "Product COGS", amount: `-${formatUSD(input.cogsUsd)}` },
                { id: "ship", label: "Shipping & 3PL", amount: `-${formatUSD(input.shippingCostUsd)}` },
                { id: "fee", label: "Shopify Payments Fee", amount: `-${formatUSD(result.paymentFeePerOrder)}` },
                { id: "ret", label: `Returns Drag (${input.returnRatePercent}%)`, amount: `-${formatUSD(result.returnCostPerOrder)}` },
                { id: "ads", label: "Paid Ad Spend (CPA)", amount: `-${formatUSD(input.adSpendPerOrderUsd)}` },
              ]}
              totalLabel="Net Profit per Order"
              totalAmount={formatUSD(result.netProfitPerOrder)}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Monthly Net Profit deducts your Shopify subscription fee. Break-Even ROAS is the minimum ad return required to cover COGS, shipping, fees, and returns."
    />
  );
}
