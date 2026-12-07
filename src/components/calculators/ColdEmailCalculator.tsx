"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_COLD_EMAIL_INPUT,
  MAILBOX_PROVIDER_IDS,
  MAILBOX_PROVIDER_RATES,
  calculateColdEmailCost,
  coldEmailQuerySchema,
  type ColdEmailInput,
  type MailboxProviderId,
} from "@/lib/calculators/cold-email-infrastructure";
import { formatCompactNumber, formatNumber, formatUSD } from "@/lib/formatters";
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

type PresetId = "founderOutreach" | "b2bAgency" | "highVolume";

const PRESETS: Record<PresetId, ColdEmailInput> = {
  founderOutreach: {
    dailySendVolume: 300,
    emailsPerInboxPerDay: 30,
    inboxesPerDomain: 3,
    mailboxProvider: "googleWorkspace",
    domainAnnualCostUsd: 12,
    sequencerMonthlyUsd: 37,
  },
  b2bAgency: {
    dailySendVolume: 1_000,
    emailsPerInboxPerDay: 35,
    inboxesPerDomain: 3,
    mailboxProvider: "googleWorkspace",
    domainAnnualCostUsd: 12,
    sequencerMonthlyUsd: 97,
  },
  highVolume: {
    dailySendVolume: 5_000,
    emailsPerInboxPerDay: 40,
    inboxesPerDomain: 3,
    mailboxProvider: "smtpRelay",
    domainAnnualCostUsd: 11,
    sequencerMonthlyUsd: 297,
  },
};

export function ColdEmailCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(coldEmailQuerySchema, DEFAULT_COLD_EMAIL_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "b2bAgency",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "b2bAgency" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      dailySendVolume: input.dailySendVolume,
      emailsPerInboxPerDay: input.emailsPerInboxPerDay,
      inboxesPerDomain: input.inboxesPerDomain,
      mailboxProvider: input.mailboxProvider,
      domainAnnualCostUsd: input.domainAnnualCostUsd,
      sequencerMonthlyUsd: input.sequencerMonthlyUsd,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateColdEmailCost(input), [input]);

  const updateField = <K extends keyof ColdEmailInput>(
    key: K,
    value: ColdEmailInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const totalForShare = Math.max(0.0001, result.monthlyTotalUsd);

  return (
    <CalculatorShell
      ariaLabel="B2B Cold Email Infrastructure Cost Calculator"
      title="Daily Send Volume & Mailbox Stack"
      onReset={() => {
        setSelectedPreset("b2bAgency");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Outreach presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "founderOutreach", label: "Founder (300/day)" },
            { id: "b2bAgency", label: "B2B Agency (1,000/day)" },
            { id: "highVolume", label: "Scale Outbound (5,000/day)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="ce-daily-vol"
            label="Target Daily Cold Emails Sent"
            value={input.dailySendVolume}
            min={0}
            max={20_000}
            step={100}
            formattedValue={`${formatCompactNumber(result.monthlySendVolume)} / mo`}
            helperText="Weekday sending volume (22 sending days per month)."
            onChange={(v) => updateField("dailySendVolume", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="ce-per-inbox"
              label="Safe Daily Limit / Inbox"
              value={input.emailsPerInboxPerDay}
              min={15}
              max={60}
              step={5}
              helperText="25–40 cold emails/day per inbox protects deliverability."
              onChange={(v) => updateField("emailsPerInboxPerDay", v)}
            />
            <SliderInputPair
              id="ce-per-domain"
              label="Inboxes per Secondary Domain"
              value={input.inboxesPerDomain}
              min={1}
              max={5}
              step={1}
              helperText="2–3 inboxes per lookalike domain is standard best practice."
              onChange={(v) => updateField("inboxesPerDomain", v)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ce-provider"
              className="block text-sm font-medium text-slate-900"
            >
              Mailbox Provider
            </label>
            <select
              id="ce-provider"
              value={input.mailboxProvider}
              onChange={(e) =>
                updateField(
                  "mailboxProvider",
                  e.target.value as MailboxProviderId,
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {MAILBOX_PROVIDER_IDS.map((key) => {
                const item = MAILBOX_PROVIDER_RATES[key];
                return (
                  <option key={key} value={key}>
                    {item.label} (${item.perInboxMonthlyUsd.toFixed(2)}/inbox/mo)
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="ce-domain-cost"
              label="Annual Domain Cost (.com)"
              value={input.domainAnnualCostUsd}
              min={5}
              max={30}
              step={1}
              prefix="$"
              helperText="Cloudflare/Porkbun .com renewal (~$10–$12/yr)."
              onChange={(v) => updateField("domainAnnualCostUsd", v)}
            />
            <SliderInputPair
              id="ce-sequencer"
              label="Sequencer & Warmup Tool / Mo"
              value={input.sequencerMonthlyUsd}
              min={0}
              max={600}
              step={10}
              prefix="$"
              helperText="Instantly, Smartlead, or Apollo monthly plan."
              onChange={(v) => updateField("sequencerMonthlyUsd", v)}
            />
          </div>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="Monthly Infrastructure Cost"
              value={`${formatUSD(result.monthlyTotalUsd)}/mo`}
              sublabel={`${formatUSD(result.costPer1kEmailsUsd)} per 1,000 emails · Upfront domain purchase: ${formatUSD(result.upfrontDomainCostUsd)}`}
              variant="primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Required Inboxes
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatNumber(result.requiredInboxes)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Secondary Domains
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatNumber(result.requiredDomains)}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Monthly cold email infrastructure cost breakdown"
              rows={[
                {
                  id: "inboxes",
                  label: `${result.providerLabel} (${result.requiredInboxes} inboxes)`,
                  amount: formatUSD(result.monthlyInboxCostUsd),
                  sharePercent: (result.monthlyInboxCostUsd / totalForShare) * 100,
                },
                {
                  id: "sequencer",
                  label: "Sequencer & Warmup Software",
                  amount: formatUSD(result.monthlySequencerUsd),
                  sharePercent: (result.monthlySequencerUsd / totalForShare) * 100,
                },
                {
                  id: "domains",
                  label: `Domains Amortized (${result.requiredDomains} × $${input.domainAnnualCostUsd}/yr)`,
                  amount: formatUSD(result.monthlyAmortizedDomainsUsd),
                  sharePercent:
                    (result.monthlyAmortizedDomainsUsd / totalForShare) * 100,
                },
              ]}
              totalLabel="Total Monthly Spend"
              totalAmount={formatUSD(result.monthlyTotalUsd)}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Never send cold outreach from your primary company domain. Always configure SPF, DKIM, and DMARC and warm new mailboxes for 14–21 days."
    />
  );
}
