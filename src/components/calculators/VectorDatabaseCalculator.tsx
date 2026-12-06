"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_VECTOR_DB_INPUT,
  VECTOR_DIMENSIONS,
  calculateVectorDbCost,
  vectorDbQuerySchema,
  type VectorDbInput,
  type VectorDimensionOption,
} from "@/lib/calculators/vector-database-cost";
import {
  formatCompactNumber,
  formatUSD,
  formatUnitUSD,
} from "@/lib/formatters";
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

type PresetId = "docsRag" | "saasMultiTenant" | "enterpriseSearch";

const PRESETS: Record<PresetId, VectorDbInput> = {
  docsRag: {
    vectorCount: 250_000,
    dimensions: "1536",
    metadataBytesPerVector: 512,
    monthlyQueries: 500_000,
    monthlyUpserts: 50_000,
  },
  saasMultiTenant: {
    vectorCount: 1_000_000,
    dimensions: "1536",
    metadataBytesPerVector: 512,
    monthlyQueries: 2_000_000,
    monthlyUpserts: 250_000,
  },
  enterpriseSearch: {
    vectorCount: 10_000_000,
    dimensions: "1536",
    metadataBytesPerVector: 1_024,
    monthlyQueries: 20_000_000,
    monthlyUpserts: 2_000_000,
  },
};

export function VectorDatabaseCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(vectorDbQuerySchema, DEFAULT_VECTOR_DB_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "saasMultiTenant",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "saasMultiTenant"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      vectorCount: input.vectorCount,
      dimensions: input.dimensions,
      metadataBytesPerVector: input.metadataBytesPerVector,
      monthlyQueries: input.monthlyQueries,
      monthlyUpserts: input.monthlyUpserts,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateVectorDbCost(input), [input]);

  const updateField = <K extends keyof VectorDbInput>(
    key: K,
    value: VectorDbInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxProviderCost = Math.max(
    0.0001,
    ...result.providers.map((p) => p.monthlyTotal),
  );

  return (
    <CalculatorShell
      ariaLabel="RAG & Vector Database Cost Calculator"
      title="Index Size & Retrieval Volume"
      onReset={() => {
        setSelectedPreset("saasMultiTenant");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="RAG workload presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "docsRag", label: "Docs Copilot (250K vectors)" },
            { id: "saasMultiTenant", label: "SaaS RAG (1M vectors)" },
            { id: "enterpriseSearch", label: "Enterprise Scale (10M vectors)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="vdb-vector-count"
            label="Total Stored Embeddings (Vectors)"
            value={input.vectorCount}
            min={0}
            max={25_000_000}
            step={50_000}
            formattedValue={`${formatCompactNumber(input.vectorCount)} vectors`}
            helperText="Number of document chunks stored across all namespaces or tenants."
            onChange={(v) => updateField("vectorCount", v)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="vdb-dimensions"
              className="block text-sm font-medium text-slate-900"
            >
              Embedding Vector Dimensions (float32)
            </label>
            <select
              id="vdb-dimensions"
              value={input.dimensions}
              onChange={(e) =>
                updateField("dimensions", e.target.value as VectorDimensionOption)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {VECTOR_DIMENSIONS.map((dim) => (
                <option key={dim} value={dim}>
                  {dim} dimensions{" "}
                  {dim === "1536"
                    ? "(OpenAI text-embedding-3-small)"
                    : dim === "3072"
                      ? "(OpenAI text-embedding-3-large)"
                      : dim === "768"
                        ? "(Gemini / BGE-base)"
                        : "(MiniLM / compact)"}
                </option>
              ))}
            </select>
          </div>

          <SliderInputPair
            id="vdb-metadata-bytes"
            label="Metadata Payload per Vector"
            value={input.metadataBytesPerVector}
            min={0}
            max={4_096}
            step={128}
            suffix="B"
            helperText="Average JSON metadata stored per chunk (tenant ID, URL, timestamp, snippet)."
            onChange={(v) => updateField("metadataBytesPerVector", v)}
          />

          <SliderInputPair
            id="vdb-monthly-queries"
            label="Monthly Similarity Queries"
            value={input.monthlyQueries}
            min={0}
            max={50_000_000}
            step={100_000}
            formattedValue={`${formatCompactNumber(input.monthlyQueries)} / mo`}
            helperText="Total top-k vector searches executed per month."
            onChange={(v) => updateField("monthlyQueries", v)}
          />

          <SliderInputPair
            id="vdb-monthly-upserts"
            label="Monthly Vector Upserts / Re-indexes"
            value={input.monthlyUpserts}
            min={0}
            max={10_000_000}
            step={25_000}
            formattedValue={`${formatCompactNumber(input.monthlyUpserts)} / mo`}
            helperText="New or updated embeddings written each month."
            onChange={(v) => updateField("monthlyUpserts", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={`Lowest-Cost Option: ${result.cheapestProvider.name}`}
              value={`${formatUSD(result.cheapestProvider.monthlyTotal)}/mo`}
              sublabel={`Saves up to ${formatUSD(result.annualSavingsVsHighest, { whole: true })}/yr vs. highest provider`}
              variant="positive"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Raw Vector Storage
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {result.rawStorageGb.toFixed(2)} GB
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Est. HNSW Memory
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {result.indexedMemoryGb.toFixed(2)} GB
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Monthly vector database cost comparison across providers"
              rows={result.providers.map((provider) => ({
                id: provider.id,
                label: provider.name,
                detail: `${provider.architectureNote} (${formatUnitUSD(provider.costPer100kQueries)} / 100K queries)`,
                amount: `${formatUSD(provider.monthlyTotal)}/mo`,
                sharePercent: (provider.monthlyTotal / maxProviderCost) * 100,
                highlight: provider.id === result.cheapestProvider.id,
              }))}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Estimates assume uncompressed float32 embeddings (4 bytes/dimension) and ~1.5x HNSW index overhead. Scalar or binary quantization can cut RAM costs by 4x–8x."
    />
  );
}
