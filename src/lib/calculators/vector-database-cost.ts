import { z } from "zod";
import { VECTOR_DB_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const VECTOR_DIMENSIONS = ["384", "768", "1536", "3072"] as const;
export type VectorDimensionOption = (typeof VECTOR_DIMENSIONS)[number];

export interface VectorDbInput {
  vectorCount: number;
  dimensions: VectorDimensionOption;
  metadataBytesPerVector: number;
  monthlyQueries: number;
  monthlyUpserts: number;
}

export const DEFAULT_VECTOR_DB_INPUT: VectorDbInput = {
  vectorCount: 1_000_000,
  dimensions: "1536",
  metadataBytesPerVector: 512,
  monthlyQueries: 2_000_000,
  monthlyUpserts: 250_000,
};

export const vectorDbQuerySchema = z.object({
  vectorCount: clampedNumberParam(0, 100_000_000, DEFAULT_VECTOR_DB_INPUT.vectorCount),
  dimensions: enumParam(VECTOR_DIMENSIONS, DEFAULT_VECTOR_DB_INPUT.dimensions),
  metadataBytesPerVector: clampedNumberParam(
    0,
    4_096,
    DEFAULT_VECTOR_DB_INPUT.metadataBytesPerVector,
  ),
  monthlyQueries: clampedNumberParam(
    0,
    500_000_000,
    DEFAULT_VECTOR_DB_INPUT.monthlyQueries,
  ),
  monthlyUpserts: clampedNumberParam(
    0,
    100_000_000,
    DEFAULT_VECTOR_DB_INPUT.monthlyUpserts,
  ),
});

export interface VectorProviderEstimate {
  id: "pinecone" | "qdrant" | "weaviate" | "neonPgvector";
  name: string;
  storageCost: number;
  computeOrQueryCost: number;
  monthlyTotal: number;
  annualTotal: number;
  costPer100kQueries: number;
  architectureNote: string;
}

export interface VectorDbResult {
  rawStorageGb: number;
  indexedMemoryGb: number;
  providers: VectorProviderEstimate[];
  cheapestProvider: VectorProviderEstimate;
  annualSavingsVsHighest: number;
}

const BYTES_PER_FLOAT32 = 4;
const BYTES_PER_GB = 1_073_741_824;

export function calculateVectorDbCost(input: VectorDbInput): VectorDbResult {
  const vectors = Math.max(0, safeNumber(input.vectorCount, 0));
  const dims = Number(input.dimensions) || 1536;
  const metaBytes = Math.max(0, safeNumber(input.metadataBytesPerVector, 0));
  const queries = Math.max(0, safeNumber(input.monthlyQueries, 0));
  const upserts = Math.max(0, safeNumber(input.monthlyUpserts, 0));

  const bytesPerRecord = dims * BYTES_PER_FLOAT32 + metaBytes;
  const rawStorageGb = (vectors * bytesPerRecord) / BYTES_PER_GB;
  // HNSW index overhead is typically ~1.5x raw float32 vector memory
  const indexedMemoryGb = rawStorageGb * 1.5;

  // 1. Pinecone Serverless
  const pineconeStorage = rawStorageGb * VECTOR_DB_RATES.pinecone.storagePerGbMonth;
  // Approximate read units scale lightly with dataset size (minimum 1 RU per query)
  const ruPerQuery = Math.max(1, Math.min(10, Math.ceil(rawStorageGb / 2)));
  const pineconeQueryCost =
    ((queries * ruPerQuery) / 1_000_000) * VECTOR_DB_RATES.pinecone.readUnitsPer1M +
    (upserts / 1_000_000) * VECTOR_DB_RATES.pinecone.writeUnitsPer1M;
  const pineconeTotal = pineconeStorage + pineconeQueryCost;

  // 2. Qdrant Cloud (RAM + Disk cluster sizing)
  const qdrantStorage = rawStorageGb * VECTOR_DB_RATES.qdrant.storagePerGbMonth;
  const qdrantRamCost =
    vectors > 0
      ? Math.max(
          VECTOR_DB_RATES.qdrant.baseMonthlyFee,
          indexedMemoryGb * VECTOR_DB_RATES.qdrant.ramPerGbMonth,
        )
      : 0;
  const qdrantTotal = qdrantStorage + qdrantRamCost;

  // 3. Weaviate Serverless (dimension-based pricing)
  const millionVectorDims = (vectors * dims) / 1_000_000;
  const weaviateDimCost =
    millionVectorDims * VECTOR_DB_RATES.weaviate.per1MVectorDimensionsMonth;
  const weaviateTotal =
    vectors > 0
      ? Math.max(VECTOR_DB_RATES.weaviate.baseMonthlyFee, weaviateDimCost)
      : 0;

  // 4. Neon Postgres + pgvector (storage + active compute hours scaled by query volume)
  const neonStorage = indexedMemoryGb * VECTOR_DB_RATES.neonPgvector.storagePerGbMonth;
  const estimatedActiveCuHours =
    queries > 0 || vectors > 0
      ? Math.min(2_880, 100 + (queries / 1_000_000) * 35 + indexedMemoryGb * 4)
      : 0;
  const neonCompute =
    estimatedActiveCuHours * VECTOR_DB_RATES.neonPgvector.computePerCuHour;
  const neonTotal =
    vectors > 0 || queries > 0
      ? Math.max(
          VECTOR_DB_RATES.neonPgvector.baseMonthlyFee,
          neonStorage + neonCompute,
        )
      : 0;

  const providers: VectorProviderEstimate[] = [
    {
      id: "pinecone",
      name: VECTOR_DB_RATES.pinecone.name,
      storageCost: roundTo(pineconeStorage, 2),
      computeOrQueryCost: roundTo(pineconeQueryCost, 2),
      monthlyTotal: roundTo(pineconeTotal, 2),
      annualTotal: roundTo(pineconeTotal * 12, 2),
      costPer100kQueries: roundTo(safeDivide(pineconeTotal * 100_000, queries, 0), 4),
      architectureNote: "Pay-per-query serverless RUs; ideal for bursty traffic.",
    },
    {
      id: "qdrant",
      name: VECTOR_DB_RATES.qdrant.name,
      storageCost: roundTo(qdrantStorage, 2),
      computeOrQueryCost: roundTo(qdrantRamCost, 2),
      monthlyTotal: roundTo(qdrantTotal, 2),
      annualTotal: roundTo(qdrantTotal * 12, 2),
      costPer100kQueries: roundTo(safeDivide(qdrantTotal * 100_000, queries, 0), 4),
      architectureNote: "Predictable cluster RAM pricing; strong for high QPS.",
    },
    {
      id: "weaviate",
      name: VECTOR_DB_RATES.weaviate.name,
      storageCost: roundTo(weaviateDimCost, 2),
      computeOrQueryCost: 0,
      monthlyTotal: roundTo(weaviateTotal, 2),
      annualTotal: roundTo(weaviateTotal * 12, 2),
      costPer100kQueries: roundTo(safeDivide(weaviateTotal * 100_000, queries, 0), 4),
      architectureNote: "Billed per 1M stored vector dimensions with hybrid search.",
    },
    {
      id: "neonPgvector",
      name: VECTOR_DB_RATES.neonPgvector.name,
      storageCost: roundTo(neonStorage, 2),
      computeOrQueryCost: roundTo(neonCompute, 2),
      monthlyTotal: roundTo(neonTotal, 2),
      annualTotal: roundTo(neonTotal * 12, 2),
      costPer100kQueries: roundTo(safeDivide(neonTotal * 100_000, queries, 0), 4),
      architectureNote: "Keeps vectors beside relational Postgres data with autoscaling.",
    },
  ];

  const sorted = [...providers].sort((a, b) => a.monthlyTotal - b.monthlyTotal);
  const cheapestProvider = sorted[0];
  const highestProvider = sorted[sorted.length - 1];
  const annualSavingsVsHighest = roundTo(
    Math.max(0, (highestProvider.monthlyTotal - cheapestProvider.monthlyTotal) * 12),
    2,
  );

  return {
    rawStorageGb: roundTo(rawStorageGb, 2),
    indexedMemoryGb: roundTo(indexedMemoryGb, 2),
    providers,
    cheapestProvider,
    annualSavingsVsHighest,
  };
}
