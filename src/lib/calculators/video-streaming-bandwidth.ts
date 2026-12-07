import { z } from "zod";
import { VIDEO_STREAMING_RATES } from "@/data/pricing-rates";
import { roundTo, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface VideoStreamingInput {
  storedVideoMinutes: number;
  monthlyWatchedMinutes: number;
  newMinutesUploadedMonthly: number;
  avgBitrateMbps: number;
}

export const DEFAULT_VIDEO_STREAMING_INPUT: VideoStreamingInput = {
  storedVideoMinutes: 10_000,
  monthlyWatchedMinutes: 500_000,
  newMinutesUploadedMonthly: 1_000,
  avgBitrateMbps: 5,
};

export const videoStreamingQuerySchema = z.object({
  storedVideoMinutes: clampedNumberParam(
    0,
    10_000_000,
    DEFAULT_VIDEO_STREAMING_INPUT.storedVideoMinutes,
  ),
  monthlyWatchedMinutes: clampedNumberParam(
    0,
    500_000_000,
    DEFAULT_VIDEO_STREAMING_INPUT.monthlyWatchedMinutes,
  ),
  newMinutesUploadedMonthly: clampedNumberParam(
    0,
    5_000_000,
    DEFAULT_VIDEO_STREAMING_INPUT.newMinutesUploadedMonthly,
  ),
  avgBitrateMbps: clampedNumberParam(
    0.5,
    50,
    DEFAULT_VIDEO_STREAMING_INPUT.avgBitrateMbps,
  ),
});

export interface VideoProviderCost {
  id: "cloudflareStream" | "mux" | "awsCloudFront";
  name: string;
  storageCost: number;
  deliveryCost: number;
  monthlyTotal: number;
  annualTotal: number;
  note: string;
}

export interface VideoStreamingResult {
  estimatedStoredGb: number;
  estimatedDeliveredGb: number;
  providers: VideoProviderCost[];
  cheapestProvider: VideoProviderCost;
  annualSavingsVsHighest: number;
}

export function calculateVideoStreamingCost(
  input: VideoStreamingInput,
): VideoStreamingResult {
  const cf = VIDEO_STREAMING_RATES.cloudflareStream;
  const mux = VIDEO_STREAMING_RATES.mux;
  const aws = VIDEO_STREAMING_RATES.awsCloudFront;

  const storedMin = Math.max(0, safeNumber(input.storedVideoMinutes, 0));
  const watchedMin = Math.max(0, safeNumber(input.monthlyWatchedMinutes, 0));
  const newMin = Math.max(0, safeNumber(input.newMinutesUploadedMonthly, 0));
  const bitrateMbps = Math.max(0.5, safeNumber(input.avgBitrateMbps, 5));

  // 1 Mbps for 1 minute = 60 megabits = 7.5 MB = 0.0075 GB
  const gbPerMinute = (bitrateMbps * 60) / 8_000;
  const estimatedStoredGb = storedMin * gbPerMinute;
  const estimatedDeliveredGb = watchedMin * gbPerMinute;

  // Cloudflare Stream
  const cfStorage = (storedMin / 1_000) * cf.storagePer1kMinutes;
  const cfDelivery = (watchedMin / 1_000) * cf.deliveryPer1kMinutes;
  const cfTotal = cfStorage + cfDelivery;

  // Mux
  const muxStorage = (storedMin / 1_000) * mux.storagePer1kMinutes;
  const muxDelivery =
    (watchedMin / 1_000) * mux.deliveryPer1kMinutes1080p +
    (newMin / 1_000) * mux.encodingPer1kNewMinutes;
  const muxTotal = muxStorage + muxDelivery;

  // AWS S3 + CloudFront
  const awsStorage = estimatedStoredGb * aws.s3StoragePerGb;
  const awsDelivery = estimatedDeliveredGb * aws.egressPerGb;
  const awsTotal = awsStorage + awsDelivery;

  const providers: VideoProviderCost[] = [
    {
      id: "cloudflareStream",
      name: "Cloudflare Stream",
      storageCost: roundTo(cfStorage, 2),
      deliveryCost: roundTo(cfDelivery, 2),
      monthlyTotal: roundTo(cfTotal, 2),
      annualTotal: roundTo(cfTotal * 12, 2),
      note: "$5/1K stored min + $1/1K delivered min; free encoding.",
    },
    {
      id: "mux",
      name: "Mux Video",
      storageCost: roundTo(muxStorage, 2),
      deliveryCost: roundTo(muxDelivery, 2),
      monthlyTotal: roundTo(muxTotal, 2),
      annualTotal: roundTo(muxTotal * 12, 2),
      note: "Developer-first adaptive HLS with per-minute encoding & analytics.",
    },
    {
      id: "awsCloudFront",
      name: "AWS S3 + CloudFront",
      storageCost: roundTo(awsStorage, 2),
      deliveryCost: roundTo(awsDelivery, 2),
      monthlyTotal: roundTo(awsTotal, 2),
      annualTotal: roundTo(awsTotal * 12, 2),
      note: "Billed per GB transferred (~$0.085/GB); requires DIY transcoding.",
    },
  ];

  const sorted = [...providers].sort((a, b) => a.monthlyTotal - b.monthlyTotal);
  const cheapestProvider = sorted[0];
  const highestProvider = sorted[sorted.length - 1];

  return {
    estimatedStoredGb: roundTo(estimatedStoredGb, 1),
    estimatedDeliveredGb: roundTo(estimatedDeliveredGb, 1),
    providers,
    cheapestProvider,
    annualSavingsVsHighest: roundTo(
      Math.max(0, (highestProvider.monthlyTotal - cheapestProvider.monthlyTotal) * 12),
      2,
    ),
  };
}
