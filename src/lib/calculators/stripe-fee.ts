import { z } from "zod";
import { PAYMENT_GATEWAY_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import {
  booleanParam,
  clampedNumberParam,
  enumParam,
} from "@/lib/validation/query-params";

export const STRIPE_CARD_TYPES = [
  "stripeUsDomestic",
  "stripeInternational",
  "stripeIntlFx",
  "stripeAch",
] as const;

export type StripeCardType = (typeof STRIPE_CARD_TYPES)[number];

export interface StripeFeeInput {
  amountUsd: number;
  cardType: StripeCardType;
  includeStripeBilling: boolean;
  monthlyTransactions: number;
}

export const DEFAULT_STRIPE_FEE_INPUT: StripeFeeInput = {
  amountUsd: 100,
  cardType: "stripeUsDomestic",
  includeStripeBilling: false,
  monthlyTransactions: 250,
};

export const stripeFeeQuerySchema = z.object({
  amountUsd: clampedNumberParam(0, 1_000_000, DEFAULT_STRIPE_FEE_INPUT.amountUsd),
  cardType: enumParam(STRIPE_CARD_TYPES, DEFAULT_STRIPE_FEE_INPUT.cardType),
  includeStripeBilling: booleanParam(DEFAULT_STRIPE_FEE_INPUT.includeStripeBilling),
  monthlyTransactions: clampedNumberParam(
    1,
    1_000_000,
    DEFAULT_STRIPE_FEE_INPUT.monthlyTransactions,
  ),
});

export interface StripeFeeResult {
  rateLabel: string;
  effectiveRatePercent: number;
  stripeFeeUsd: number;
  netPayoutUsd: number;
  chargeToReceiveExactUsd: number;
  monthlyGrossVolume: number;
  monthlyStripeFees: number;
  paypalFeeUsd: number;
  morFeeUsd: number;
}

export function calculateStripeFee(input: StripeFeeInput): StripeFeeResult {
  const base = PAYMENT_GATEWAY_RATES[input.cardType];
  const amount = Math.max(0, safeNumber(input.amountUsd, 0));
  const txCount = Math.max(1, Math.round(safeNumber(input.monthlyTransactions, 1)));

  const totalPercent =
    base.percent +
    (input.includeStripeBilling ? PAYMENT_GATEWAY_RATES.stripeBillingAddonPercent : 0);
  const rateDecimal = totalPercent / 100;

  let stripeFee = amount > 0 ? amount * rateDecimal + base.fixedUsd : 0;
  if (base.capUsd !== null && stripeFee > base.capUsd) {
    stripeFee = base.capUsd;
  }
  const netPayout = Math.max(0, amount - stripeFee);

  // Reverse fee pass-through: exact amount to charge so seller nets `amount`
  let chargeToReceiveExact = 0;
  if (amount > 0) {
    if (base.capUsd !== null && (amount + base.capUsd) * rateDecimal >= base.capUsd) {
      chargeToReceiveExact = amount + base.capUsd;
    } else {
      chargeToReceiveExact = safeDivide(amount + base.fixedUsd, 1 - rateDecimal, 0);
    }
  }

  const paypalFee =
    amount > 0
      ? amount * (PAYMENT_GATEWAY_RATES.paypalStandard.percent / 100) +
        PAYMENT_GATEWAY_RATES.paypalStandard.fixedUsd
      : 0;
  const morFee =
    amount > 0
      ? amount * (PAYMENT_GATEWAY_RATES.merchantOfRecord.percent / 100) +
        PAYMENT_GATEWAY_RATES.merchantOfRecord.fixedUsd
      : 0;

  return {
    rateLabel: base.label,
    effectiveRatePercent: roundTo(safeDivide(stripeFee * 100, amount, 0), 2),
    stripeFeeUsd: roundTo(stripeFee, 2),
    netPayoutUsd: roundTo(netPayout, 2),
    chargeToReceiveExactUsd: roundTo(chargeToReceiveExact, 2),
    monthlyGrossVolume: roundTo(amount * txCount, 2),
    monthlyStripeFees: roundTo(stripeFee * txCount, 2),
    paypalFeeUsd: roundTo(paypalFee, 2),
    morFeeUsd: roundTo(morFee, 2),
  };
}
