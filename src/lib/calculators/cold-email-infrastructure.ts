import { z } from "zod";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const MAILBOX_PROVIDER_IDS = [
  "googleWorkspace",
  "microsoft365",
  "smtpRelay",
] as const;

export type MailboxProviderId = (typeof MAILBOX_PROVIDER_IDS)[number];

export const MAILBOX_PROVIDER_RATES: Record<
  MailboxProviderId,
  { label: string; perInboxMonthlyUsd: number }
> = {
  googleWorkspace: { label: "Google Workspace Business", perInboxMonthlyUsd: 7.2 },
  microsoft365: { label: "Microsoft 365 Exchange", perInboxMonthlyUsd: 6.0 },
  smtpRelay: { label: "Dedicated SMTP / Maildoso", perInboxMonthlyUsd: 3.5 },
};

export interface ColdEmailInput {
  dailySendVolume: number;
  emailsPerInboxPerDay: number;
  inboxesPerDomain: number;
  mailboxProvider: MailboxProviderId;
  domainAnnualCostUsd: number;
  sequencerMonthlyUsd: number;
}

export const DEFAULT_COLD_EMAIL_INPUT: ColdEmailInput = {
  dailySendVolume: 1_000,
  emailsPerInboxPerDay: 35,
  inboxesPerDomain: 3,
  mailboxProvider: "googleWorkspace",
  domainAnnualCostUsd: 12,
  sequencerMonthlyUsd: 97,
};

export const coldEmailQuerySchema = z.object({
  dailySendVolume: clampedNumberParam(
    0,
    250_000,
    DEFAULT_COLD_EMAIL_INPUT.dailySendVolume,
  ),
  emailsPerInboxPerDay: clampedNumberParam(
    10,
    100,
    DEFAULT_COLD_EMAIL_INPUT.emailsPerInboxPerDay,
  ),
  inboxesPerDomain: clampedNumberParam(
    1,
    10,
    DEFAULT_COLD_EMAIL_INPUT.inboxesPerDomain,
  ),
  mailboxProvider: enumParam(
    MAILBOX_PROVIDER_IDS,
    DEFAULT_COLD_EMAIL_INPUT.mailboxProvider,
  ),
  domainAnnualCostUsd: clampedNumberParam(
    1,
    100,
    DEFAULT_COLD_EMAIL_INPUT.domainAnnualCostUsd,
  ),
  sequencerMonthlyUsd: clampedNumberParam(
    0,
    2_000,
    DEFAULT_COLD_EMAIL_INPUT.sequencerMonthlyUsd,
  ),
});

export interface ColdEmailResult {
  providerLabel: string;
  monthlySendVolume: number;
  requiredInboxes: number;
  requiredDomains: number;
  upfrontDomainCostUsd: number;
  monthlyAmortizedDomainsUsd: number;
  monthlyInboxCostUsd: number;
  monthlySequencerUsd: number;
  monthlyTotalUsd: number;
  annualTotalUsd: number;
  costPer1kEmailsUsd: number;
}

const SEND_DAYS_PER_MONTH = 22;

export function calculateColdEmailCost(input: ColdEmailInput): ColdEmailResult {
  const provider = MAILBOX_PROVIDER_RATES[input.mailboxProvider];
  const dailyVol = Math.max(0, safeNumber(input.dailySendVolume, 0));
  const perInbox = Math.max(10, safeNumber(input.emailsPerInboxPerDay, 35));
  const perDomain = Math.max(1, Math.round(safeNumber(input.inboxesPerDomain, 3)));
  const domainCost = Math.max(0, safeNumber(input.domainAnnualCostUsd, 12));
  const sequencer = Math.max(0, safeNumber(input.sequencerMonthlyUsd, 0));

  const requiredInboxes = dailyVol > 0 ? Math.ceil(dailyVol / perInbox) : 0;
  const requiredDomains =
    requiredInboxes > 0 ? Math.ceil(requiredInboxes / perDomain) : 0;

  const upfrontDomainCost = requiredDomains * domainCost;
  const monthlyAmortizedDomains = upfrontDomainCost / 12;
  const monthlyInboxCost = requiredInboxes * provider.perInboxMonthlyUsd;
  const monthlyTotal = monthlyInboxCost + monthlyAmortizedDomains + sequencer;
  const monthlySendVolume = dailyVol * SEND_DAYS_PER_MONTH;

  return {
    providerLabel: provider.label,
    monthlySendVolume: Math.round(monthlySendVolume),
    requiredInboxes,
    requiredDomains,
    upfrontDomainCostUsd: roundTo(upfrontDomainCost, 2),
    monthlyAmortizedDomainsUsd: roundTo(monthlyAmortizedDomains, 2),
    monthlyInboxCostUsd: roundTo(monthlyInboxCost, 2),
    monthlySequencerUsd: roundTo(sequencer, 2),
    monthlyTotalUsd: roundTo(monthlyTotal, 2),
    annualTotalUsd: roundTo(monthlyTotal * 12, 2),
    costPer1kEmailsUsd: roundTo(
      safeDivide(monthlyTotal * 1_000, monthlySendVolume, 0),
      2,
    ),
  };
}
