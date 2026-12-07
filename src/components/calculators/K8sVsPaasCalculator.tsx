"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_K8S_VS_PAAS_INPUT,
  calculateK8sVsPaas,
  k8sVsPaasQuerySchema,
  type K8sVsPaasInput,
} from "@/lib/calculators/kubernetes-vs-paas-cost";
import { formatUSD } from "@/lib/formatters";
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

type PresetId = "seedStartup" | "seriesASaas" | "scaleCluster";

const PRESETS: Record<PresetId, K8sVsPaasInput> = {
  seedStartup: {
    totalVcpus: 4,
    totalRamGb: 8,
    monthlyEgressGb: 150,
    devopsHoursPerMonth: 10,
    devopsHourlyRateUsd: 90,
  },
  seriesASaas: {
    totalVcpus: 8,
    totalRamGb: 16,
    monthlyEgressGb: 400,
    devopsHoursPerMonth: 12,
    devopsHourlyRateUsd: 95,
  },
  scaleCluster: {
    totalVcpus: 48,
    totalRamGb: 128,
    monthlyEgressGb: 3_000,
    devopsHoursPerMonth: 25,
    devopsHourlyRateUsd: 110,
  },
};

export function K8sVsPaasCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(k8sVsPaasQuerySchema, DEFAULT_K8S_VS_PAAS_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "seriesASaas",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "seriesASaas"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      totalVcpus: input.totalVcpus,
      totalRamGb: input.totalRamGb,
      monthlyEgressGb: input.monthlyEgressGb,
      devopsHoursPerMonth: input.devopsHoursPerMonth,
      devopsHourlyRateUsd: input.devopsHourlyRateUsd,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateK8sVsPaas(input), [input]);

  const updateField = <K extends keyof K8sVsPaasInput>(
    key: K,
    value: K8sVsPaasInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(
    0.0001,
    ...result.platforms.map((p) => p.totalMonthly),
  );

  return (
    <CalculatorShell
      ariaLabel="Kubernetes vs. Managed PaaS Cost Estimator"
      title="Cluster Footprint & DevOps Time"
      onReset={() => {
        setSelectedPreset("seriesASaas");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Team scale presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "seedStartup", label: "Seed Startup (4 vCPU)" },
            { id: "seriesASaas", label: "Growth SaaS (8 vCPU)" },
            { id: "scaleCluster", label: "Scale Cluster (48 vCPU)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="k8s-vcpus"
              label="Total Allocated vCPUs"
              value={input.totalVcpus}
              min={1}
              max={128}
              step={1}
              suffix="vCPU"
              helperText="Combined CPU across all production web, API, and worker containers."
              onChange={(v) => updateField("totalVcpus", v)}
            />
            <SliderInputPair
              id="k8s-ram"
              label="Total Allocated RAM"
              value={input.totalRamGb}
              min={1}
              max={512}
              step={2}
              suffix="GB"
              helperText="Combined container memory across all services."
              onChange={(v) => updateField("totalRamGb", v)}
            />
          </div>

          <SliderInputPair
            id="k8s-egress"
            label="Monthly Outbound Bandwidth"
            value={input.monthlyEgressGb}
            min={0}
            max={10_000}
            step={50}
            suffix="GB"
            helperText="Outbound network traffic billed at ~$0.09–$0.10/GB."
            onChange={(v) => updateField("monthlyEgressGb", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="k8s-ops-hours"
              label="K8s Maintenance Hours / Mo"
              value={input.devopsHoursPerMonth}
              min={0}
              max={80}
              step={2}
              suffix="hrs"
              helperText="Cluster upgrades, Helm/Ingress tuning, IAM, and on-call maintenance."
              onChange={(v) => updateField("devopsHoursPerMonth", v)}
            />
            <SliderInputPair
              id="k8s-ops-rate"
              label="Loaded Engineer Hourly Cost"
              value={input.devopsHourlyRateUsd}
              min={0}
              max={250}
              step={5}
              prefix="$"
              helperText="US senior DevOps / platform engineer fully loaded rate ($85–$130/hr)."
              onChange={(v) => updateField("devopsHourlyRateUsd", v)}
            />
          </div>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={`Lowest All-In TCO: ${result.cheapestAllIn.name}`}
              value={`${formatUSD(result.cheapestAllIn.totalMonthly)}/mo`}
              sublabel={`Saves ${formatUSD(result.annualAllInSavingsVsK8s, { whole: true })}/yr vs. EKS/GKE · Lowest infra-only: ${result.cheapestInfraOnly.name}`}
              variant="positive"
            />

            <BreakdownTable
              caption="Kubernetes vs. Render vs. Railway all-in TCO comparison"
              rows={result.platforms.map((p) => ({
                id: p.id,
                label: p.name,
                detail: `Infra ${formatUSD(p.infraMonthly)} + Ops ${formatUSD(p.opsMonthly)}`,
                amount: `${formatUSD(p.totalMonthly)}/mo`,
                sharePercent: (p.totalMonthly / maxCost) * 100,
                highlight: p.id === result.cheapestAllIn.id,
              }))}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="All-in TCO includes engineering maintenance time (PaaS modeled at 15% of Kubernetes cluster maintenance hours). Set maintenance hours to 0 for pure cloud invoice comparison."
    />
  );
}
