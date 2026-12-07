"use client";

import { useMemo, useState } from "react";
import { IMAGE_VIDEO_API_RATES } from "@/data/pricing-rates";
import {
  DEFAULT_IMAGE_VIDEO_INPUT,
  calculateImageVideoApiCost,
  imageVideoQuerySchema,
  type ImageModelId,
  type ImageVideoApiInput,
  type VideoModelId,
} from "@/lib/calculators/ai-image-video-api-cost";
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

type PresetId = "socialApp" | "ecommerceStudio" | "videoAgency";

const PRESETS: Record<PresetId, ImageVideoApiInput> = {
  socialApp: {
    imageModelId: "fluxSchnell",
    monthlyImages: 50_000,
    videoModelId: "runwayGen4",
    monthlyVideos: 200,
    avgVideoSeconds: 4,
    retryOverheadPercent: 15,
  },
  ecommerceStudio: {
    imageModelId: "fluxPro",
    monthlyImages: 10_000,
    videoModelId: "runwayGen4",
    monthlyVideos: 500,
    avgVideoSeconds: 5,
    retryOverheadPercent: 20,
  },
  videoAgency: {
    imageModelId: "gptImageHigh",
    monthlyImages: 3_000,
    videoModelId: "googleVeo",
    monthlyVideos: 400,
    avgVideoSeconds: 8,
    retryOverheadPercent: 35,
  },
};

export function ImageVideoApiCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(imageVideoQuerySchema, DEFAULT_IMAGE_VIDEO_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "ecommerceStudio",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "ecommerceStudio"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      imageModelId: input.imageModelId,
      monthlyImages: input.monthlyImages,
      videoModelId: input.videoModelId,
      monthlyVideos: input.monthlyVideos,
      avgVideoSeconds: input.avgVideoSeconds,
      retryOverheadPercent: input.retryOverheadPercent,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateImageVideoApiCost(input), [input]);

  const updateField = <K extends keyof ImageVideoApiInput>(
    key: K,
    value: ImageVideoApiInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const totalForShare = Math.max(0.0001, result.monthlyTotal);

  return (
    <CalculatorShell
      ariaLabel="AI Image & Video Generation API Cost Calculator"
      title="Media Volume & Model Selection"
      onReset={() => {
        setSelectedPreset("ecommerceStudio");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Generation presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "socialApp", label: "High-Volume Images (Flux Schnell)" },
            { id: "ecommerceStudio", label: "E-Commerce Ads (Flux Pro + Runway)" },
            { id: "videoAgency", label: "Cinema Studio (gpt-image + Veo 3)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="img-model-select"
                className="block text-sm font-medium text-slate-900"
              >
                Image Generation API
              </label>
              <select
                id="img-model-select"
                value={input.imageModelId}
                onChange={(e) =>
                  updateField("imageModelId", e.target.value as ImageModelId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(IMAGE_VIDEO_API_RATES.imageModels).map(
                  ([key, item]) => (
                    <option key={key} value={key}>
                      {item.label} ({formatUnitUSD(item.perImage)}/img)
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="vid-model-select"
                className="block text-sm font-medium text-slate-900"
              >
                Video Generation API
              </label>
              <select
                id="vid-model-select"
                value={input.videoModelId}
                onChange={(e) =>
                  updateField("videoModelId", e.target.value as VideoModelId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(IMAGE_VIDEO_API_RATES.videoModels).map(
                  ([key, item]) => (
                    <option key={key} value={key}>
                      {item.label} ({formatUnitUSD(item.perSecond)}/sec)
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <SliderInputPair
            id="iv-monthly-images"
            label="Final Monthly Images Delivered"
            value={input.monthlyImages}
            min={0}
            max={250_000}
            step={500}
            formattedValue={`${formatCompactNumber(result.effectiveImages)} billed`}
            helperText="Target published images per month before regeneration retries."
            onChange={(v) => updateField("monthlyImages", v)}
          />

          <SliderInputPair
            id="iv-monthly-videos"
            label="Final Monthly Video Clips Delivered"
            value={input.monthlyVideos}
            min={0}
            max={10_000}
            step={50}
            formattedValue={`${formatCompactNumber(result.effectiveVideoSeconds)} sec billed`}
            helperText="Target published AI video clips per month before rerolls."
            onChange={(v) => updateField("monthlyVideos", v)}
          />

          <SliderInputPair
            id="iv-avg-seconds"
            label="Average Video Clip Length"
            value={input.avgVideoSeconds}
            min={1}
            max={30}
            step={1}
            suffix="sec"
            helperText="Most generative video APIs bill per generated second (5s–10s clips are standard)."
            onChange={(v) => updateField("avgVideoSeconds", v)}
          />

          <SliderInputPair
            id="iv-retry-overhead"
            label="Prompt Reroll / Regeneration Overhead"
            value={input.retryOverheadPercent}
            min={0}
            max={150}
            step={5}
            suffix="%"
            helperText="Extra generations discarded due to artifacts, text errors, or user retries (typically 20%–50%)."
            onChange={(v) => updateField("retryOverheadPercent", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="Estimated Monthly Media Bill"
              value={formatUSD(result.monthlyTotal)}
              sublabel={`${formatUSD(result.annualTotal, { whole: true })}/year · includes ${formatUSD(result.retryExtraCost)} retry overhead`}
              variant="primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Effective / Image
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatUnitUSD(result.effectiveCostPerImage)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Effective / Video
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatUnitUSD(result.effectiveCostPerVideo)}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Image and video API monthly spend breakdown"
              rows={[
                {
                  id: "images",
                  label: result.imageModelLabel,
                  detail: `${formatCompactNumber(result.effectiveImages)} total images generated`,
                  amount: formatUSD(result.imageMonthlyCost),
                  sharePercent: (result.imageMonthlyCost / totalForShare) * 100,
                },
                {
                  id: "videos",
                  label: result.videoModelLabel,
                  detail: `${formatCompactNumber(result.effectiveVideoSeconds)} total video seconds generated`,
                  amount: formatUSD(result.videoMonthlyCost),
                  sharePercent: (result.videoMonthlyCost / totalForShare) * 100,
                },
              ]}
              totalLabel="Total Monthly Spend"
              totalAmount={formatUSD(result.monthlyTotal)}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Uses 2026 standard 1024×1024 image and 720p–1080p video API rates in USD. Higher resolutions (4K upscaling) and audio synthesis add additional per-second charges."
    />
  );
}
