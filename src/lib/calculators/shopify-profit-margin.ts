import { z } from "zod";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const SHOPIFY_PLAN_IDS = ["basic", "shopify", "advanced"] as const;
export type ShopifyPlanId = (typeof SHOPIFY_PLAN_IDS)[number];

export const SHOPIFY_PLAN_RATES: Record<
  ShopifyPlanId,
  { label: string; feePercent: number; fixedFeeUsd: number; monthlyPlanUsd: number }
> = {
  basic: { label: "Shopify Basic (2.9% + $0.30)", feePercent: 2.9, fixedFeeUsd: 0.3, monthlyPlanUsd: 39 },
  shopify: { label: "Shopify Grow (2.7% + $0.30)", feePercent: 2.7, fixedFeeUsd: 0.3, monthlyPlanUsd: 105 },
  advanced: { label: "Shopify Advanced (2.5% + $0.30)", feePercent: 2.5, fixedFeeUsd: 0.3, monthlyPlanUsd: 399 },
};

export interface ShopifyMarginInput {
  sellingPriceUsd: number;
  cogsUsd: number;
  shippingCostUsd: number;
  adSpendPerOrderUsd: number;
  shopifyPlan: ShopifyPlanId;
  returnRatePercent: number;
  monthlyOrders: number;
}

export const DEFAULT_SHOPIFY_MARGIN_INPUT: ShopifyMarginInput = {
  sellingPriceUsd: 68,
  cogsUsd: 18,
  shippingCostUsd: 6.5,
  adSpendPerOrderUsd: 22,
  shopifyPlan: "basic",
  returnRatePercent: 5,
  monthlyOrders: 500,
};

export const shopifyMarginQuerySchema = z.object({
  sellingPriceUsd: clampedNumberParam(
    1,
    100_000,
    DEFAULT_SHOPIFY_MARGIN_INPUT.sellingPriceUsd,
  ),
  cogsUsd: clampedNumberParam(0, 100_000, DEFAULT_SHOPIFY_MARGIN_INPUT.cogsUsd),
  shippingCostUsd: clampedNumberParam(
    0,
    5_000,
    DEFAULT_SHOPIFY_MARGIN_INPUT.shippingCostUsd,
  ),
  adSpendPerOrderUsd: clampedNumberParam(
    0,
    10_000,
    DEFAULT_SHOPIFY_MARGIN_INPUT.adSpendPerOrderUsd,
  ),
  shopifyPlan: enumParam(
    SHOPIFY_PLAN_IDS,
    DEFAULT_SHOPIFY_MARGIN_INPUT.shopifyPlan,
  ),
  returnRatePercent: clampedNumberParam(
    0,
    50,
    DEFAULT_SHOPIFY_MARGIN_INPUT.returnRatePercent,
  ),
  monthlyOrders: clampedNumberParam(
    0,
    500_000,
    DEFAULT_SHOPIFY_MARGIN_INPUT.monthlyOrders,
  ),
});

export interface ShopifyMarginResult {
  planLabel: string;
  paymentFeePerOrder: number;
  returnCostPerOrder: number;
  netProfitPerOrder: number;
  netMarginPercent: number;
  actualRoas: number;
  breakEvenRoas: number;
  monthlyRevenue: number;
  monthlyAdSpend: number;
  monthlyNetProfit: number;
}

export function calculateShopifyMargin(
  input: ShopifyMarginInput,
): ShopifyMarginResult {
  const plan = SHOPIFY_PLAN_RATES[input.shopifyPlan];
  const price = Math.max(0, safeNumber(input.sellingPriceUsd, 0));
  const cogs = Math.max(0, safeNumber(input.cogsUsd, 0));
  const shipping = Math.max(0, safeNumber(input.shippingCostUsd, 0));
  const adSpend = Math.max(0, safeNumber(input.adSpendPerOrderUsd, 0));
  const returnRate =
    Math.min(50, Math.max(0, safeNumber(input.returnRatePercent, 0))) / 100;
  const orders = Math.max(0, Math.round(safeNumber(input.monthlyOrders, 0)));

  const paymentFee = price > 0 ? price * (plan.feePercent / 100) + plan.fixedFeeUsd : 0;
  // Returned orders lose revenue + outbound shipping/payment fee drag
  const returnCostPerOrder = price * returnRate;

  const preAdContribution = price - cogs - shipping - paymentFee - returnCostPerOrder;
  const netProfitPerOrder = preAdContribution - adSpend;
  const netMarginPercent =
    price > 0 ? safeDivide(netProfitPerOrder * 100, price, 0) : 0;

  const actualRoas = adSpend > 0 ? safeDivide(price, adSpend, 0) : 0;
  const breakEvenRoas =
    preAdContribution > 0 ? safeDivide(price, preAdContribution, 0) : 0;

  const monthlyRevenue = price * orders;
  const monthlyAdSpend = adSpend * orders;
  const monthlyNetProfit = netProfitPerOrder * orders - (orders > 0 ? plan.monthlyPlanUsd : 0);

  return {
    planLabel: plan.label,
    paymentFeePerOrder: roundTo(paymentFee, 2),
    returnCostPerOrder: roundTo(returnCostPerOrder, 2),
    netProfitPerOrder: roundTo(netProfitPerOrder, 2),
    netMarginPercent: roundTo(netMarginPercent, 1),
    actualRoas: roundTo(actualRoas, 2),
    breakEvenRoas: roundTo(breakEvenRoas, 2),
    monthlyRevenue: roundTo(monthlyRevenue, 2),
    monthlyAdSpend: roundTo(monthlyAdSpend, 2),
    monthlyNetProfit: roundTo(monthlyNetProfit, 2),
  };
}
