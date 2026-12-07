import { z } from "zod";
import { IMAGE_VIDEO_API_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const IMAGE_MODEL_IDS = [
  "fluxSchnell",
  "fluxPro",
  "gptImageMedium",
  "gptImageHigh",
  "midjourneyApi",
] as const;

export const VIDEO_MODEL_IDS = [
  "runwayGen4",
  "klingPro",
  "googleVeo",
  "openaiSora",
] as const;

export type ImageModelId = (typeof IMAGE_MODEL_IDS)[number];
export type VideoModelId = (typeof VIDEO_MODEL_IDS)[number];

export interface ImageVideoApiInput {
  imageModelId: ImageModelId;
  monthlyImages: number;
  videoModelId: VideoModelId;
  monthlyVideos: number;
  avgVideoSeconds: number;
  retryOverheadPercent: number;
}

export const DEFAULT_IMAGE_VIDEO_INPUT: ImageVideoApiInput = {
  imageModelId: "fluxPro",
  monthlyImages: 10_000,
  videoModelId: "runwayGen4",
  monthlyVideos: 500,
  avgVideoSeconds: 5,
  retryOverheadPercent: 20,
};

export const imageVideoQuerySchema = z.object({
  imageModelId: enumParam(IMAGE_MODEL_IDS, DEFAULT_IMAGE_VIDEO_INPUT.imageModelId),
  monthlyImages: clampedNumberParam(0, 10_000_000, DEFAULT_IMAGE_VIDEO_INPUT.monthlyImages),
  videoModelId: enumParam(VIDEO_MODEL_IDS, DEFAULT_IMAGE_VIDEO_INPUT.videoModelId),
  monthlyVideos: clampedNumberParam(0, 1_000_000, DEFAULT_IMAGE_VIDEO_INPUT.monthlyVideos),
  avgVideoSeconds: clampedNumberParam(1, 60, DEFAULT_IMAGE_VIDEO_INPUT.avgVideoSeconds),
  retryOverheadPercent: clampedNumberParam(
    0,
    200,
    DEFAULT_IMAGE_VIDEO_INPUT.retryOverheadPercent,
  ),
});

export interface ImageVideoApiResult {
  imageModelLabel: string;
  videoModelLabel: string;
  effectiveImages: number;
  effectiveVideoSeconds: number;
  imageMonthlyCost: number;
  videoMonthlyCost: number;
  retryExtraCost: number;
  monthlyTotal: number;
  annualTotal: number;
  effectiveCostPerImage: number;
  effectiveCostPerVideo: number;
}

export function calculateImageVideoApiCost(
  input: ImageVideoApiInput,
): ImageVideoApiResult {
  const imageRate = IMAGE_VIDEO_API_RATES.imageModels[input.imageModelId];
  const videoRate = IMAGE_VIDEO_API_RATES.videoModels[input.videoModelId];

  const baseImages = Math.max(0, safeNumber(input.monthlyImages, 0));
  const baseVideos = Math.max(0, safeNumber(input.monthlyVideos, 0));
  const avgSec = Math.max(0, safeNumber(input.avgVideoSeconds, 0));
  const retryMultiplier =
    1 + Math.max(0, safeNumber(input.retryOverheadPercent, 0)) / 100;

  const baseImageCost = baseImages * imageRate.perImage;
  const baseVideoCost = baseVideos * avgSec * videoRate.perSecond;
  const baseSubtotal = baseImageCost + baseVideoCost;

  const effectiveImages = Math.round(baseImages * retryMultiplier);
  const effectiveVideoSeconds = Math.round(baseVideos * avgSec * retryMultiplier);

  const imageMonthlyCost = baseImageCost * retryMultiplier;
  const videoMonthlyCost = baseVideoCost * retryMultiplier;
  const monthlyTotal = imageMonthlyCost + videoMonthlyCost;
  const retryExtraCost = Math.max(0, monthlyTotal - baseSubtotal);

  return {
    imageModelLabel: imageRate.label,
    videoModelLabel: videoRate.label,
    effectiveImages,
    effectiveVideoSeconds,
    imageMonthlyCost: roundTo(imageMonthlyCost, 2),
    videoMonthlyCost: roundTo(videoMonthlyCost, 2),
    retryExtraCost: roundTo(retryExtraCost, 2),
    monthlyTotal: roundTo(monthlyTotal, 2),
    annualTotal: roundTo(monthlyTotal * 12, 2),
    effectiveCostPerImage: roundTo(
      safeDivide(imageMonthlyCost, baseImages, 0),
      4,
    ),
    effectiveCostPerVideo: roundTo(
      safeDivide(videoMonthlyCost, baseVideos, 0),
      4,
    ),
  };
}
