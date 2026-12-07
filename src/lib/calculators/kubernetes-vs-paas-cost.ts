import { z } from "zod";
import { K8S_VS_PAAS_RATES } from "@/data/pricing-rates";
import { roundTo, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface K8sVsPaasInput {
  totalVcpus: number;
  totalRamGb: number;
  monthlyEgressGb: number;
  devopsHoursPerMonth: number;
  devopsHourlyRateUsd: number;
}

export const DEFAULT_K8S_VS_PAAS_INPUT: K8sVsPaasInput = {
  totalVcpus: 8,
  totalRamGb: 16,
  monthlyEgressGb: 400,
  devopsHoursPerMonth: 12,
  devopsHourlyRateUsd: 95,
};

export const k8sVsPaasQuerySchema = z.object({
  totalVcpus: clampedNumberParam(1, 512, DEFAULT_K8S_VS_PAAS_INPUT.totalVcpus),
  totalRamGb: clampedNumberParam(1, 2_048, DEFAULT_K8S_VS_PAAS_INPUT.totalRamGb),
  monthlyEgressGb: clampedNumberParam(
    0,
    100_000,
    DEFAULT_K8S_VS_PAAS_INPUT.monthlyEgressGb,
  ),
  devopsHoursPerMonth: clampedNumberParam(
    0,
    200,
    DEFAULT_K8S_VS_PAAS_INPUT.devopsHoursPerMonth,
  ),
  devopsHourlyRateUsd: clampedNumberParam(
    0,
    500,
    DEFAULT_K8S_VS_PAAS_INPUT.devopsHourlyRateUsd,
  ),
});

export interface PlatformCostEstimate {
  id: "kubernetes" | "render" | "railway";
  name: string;
  infraMonthly: number;
  opsMonthly: number;
  totalMonthly: number;
  annualTotal: number;
  note: string;
}

export interface K8sVsPaasResult {
  platforms: PlatformCostEstimate[];
  cheapestInfraOnly: PlatformCostEstimate;
  cheapestAllIn: PlatformCostEstimate;
  annualAllInSavingsVsK8s: number;
}

export function calculateK8sVsPaas(input: K8sVsPaasInput): K8sVsPaasResult {
  const k = K8S_VS_PAAS_RATES.kubernetes;
  const r = K8S_VS_PAAS_RATES.render;
  const rw = K8S_VS_PAAS_RATES.railway;

  const vcpus = Math.max(1, safeNumber(input.totalVcpus, 1));
  const ram = Math.max(1, safeNumber(input.totalRamGb, 1));
  const egress = Math.max(0, safeNumber(input.monthlyEgressGb, 0));
  const opsHours = Math.max(0, safeNumber(input.devopsHoursPerMonth, 0));
  const opsRate = Math.max(0, safeNumber(input.devopsHourlyRateUsd, 0));

  // Managed Kubernetes (EKS/GKE)
  const k8sInfra =
    k.controlPlaneMonthlyUsd +
    k.albAndNatMonthlyUsd +
    vcpus * k.vcpuMonthlyUsd +
    ram * k.ramGbMonthlyUsd +
    egress * k.egressPerGbUsd;
  const k8sOps = opsHours * opsRate;
  const k8sTotal = k8sInfra + k8sOps;

  // Render PaaS (minimal ops ~15% of K8s maintenance)
  const renderInfra =
    vcpus * r.vcpuMonthlyUsd +
    ram * r.ramGbMonthlyUsd +
    Math.max(0, egress - r.includedEgressGb) * r.egressPerGbUsd;
  const renderOps = opsHours * 0.15 * opsRate;
  const renderTotal = renderInfra + renderOps;

  // Railway PaaS (usage-based compute + minimal ops)
  const railwayInfra =
    rw.baseProUsd +
    vcpus * rw.vcpuMonthlyUsd +
    ram * rw.ramGbMonthlyUsd +
    egress * rw.egressPerGbUsd;
  const railwayOps = opsHours * 0.15 * opsRate;
  const railwayTotal = railwayInfra + railwayOps;

  const platforms: PlatformCostEstimate[] = [
    {
      id: "kubernetes",
      name: "AWS EKS / GKE (Kubernetes)",
      infraMonthly: roundTo(k8sInfra, 2),
      opsMonthly: roundTo(k8sOps, 2),
      totalMonthly: roundTo(k8sTotal, 2),
      annualTotal: roundTo(k8sTotal * 12, 2),
      note: "$73 control plane + ALB/NAT + nodes + cluster maintenance hours.",
    },
    {
      id: "render",
      name: "Render (Managed PaaS)",
      infraMonthly: roundTo(renderInfra, 2),
      opsMonthly: roundTo(renderOps, 2),
      totalMonthly: roundTo(renderTotal, 2),
      annualTotal: roundTo(renderTotal * 12, 2),
      note: "Predictable container instances with zero control-plane upgrades.",
    },
    {
      id: "railway",
      name: "Railway Pro (Usage PaaS)",
      infraMonthly: roundTo(railwayInfra, 2),
      opsMonthly: roundTo(railwayOps, 2),
      totalMonthly: roundTo(railwayTotal, 2),
      annualTotal: roundTo(railwayTotal * 12, 2),
      note: "Per-second vCPU/RAM billing; ideal for bursty microservices.",
    },
  ];

  const cheapestInfraOnly = [...platforms].sort(
    (a, b) => a.infraMonthly - b.infraMonthly,
  )[0];
  const cheapestAllIn = [...platforms].sort(
    (a, b) => a.totalMonthly - b.totalMonthly,
  )[0];

  return {
    platforms,
    cheapestInfraOnly,
    cheapestAllIn,
    annualAllInSavingsVsK8s: roundTo(
      Math.max(0, (k8sTotal - cheapestAllIn.totalMonthly) * 12),
      2,
    ),
  };
}
