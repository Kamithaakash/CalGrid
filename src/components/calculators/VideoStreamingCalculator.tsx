"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_VIDEO_STREAMING_INPUT,
  calculateVideoStreamingCost,
  videoStreamingQuerySchema,
  type VideoStreamingInput,
} from "@/lib/calculators/video-streaming-bandwidth";
import { formatNumber, formatUSD } from "@/lib/formatters";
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

type PresetId = "coursePlatform" | "saasLoom" | "mediaNetwork";

const PRESETS: Record<PresetId, VideoStreamingInput> = {
  coursePlatform: {
    storedVideoMinutes: 2_500,
    monthlyWatchedMinutes: 150_000,
    newMinutesUploadedMonthly: 300,
    avgBitrateMbps: 4,
  },
  saasLoom: {
    storedVideoMinutes: 10_000,
    monthlyWatchedMinutes: 500_000,
    newMinutesUploadedMonthly: 1_000,
    avgBitrateMbps: 5,
  },
  mediaNetwork: {
    storedVideoMinutes: 50_000,
    monthlyWatchedMinutes: 3_000_000,
    newMinutesUploadedMonthly: 5_000,
    avgBitrateMbps: 6,
  },
};

export function VideoStreamingCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    videoStreamingQuerySchema,
    DEFAULT_VIDEO_STREAMING_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "saasLoom",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "saasLoom" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      storedVideoMinutes: input.storedVideoMinutes,
      monthlyWatchedMinutes: input.monthlyWatchedMinutes,
      newMinutesUploadedMonthly: input.newMinutesUploadedMonthly,
      avgBitrateMbps: input.avgBitrateMbps,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateVideoStreamingCost(input), [input]);

  const updateField = <K extends keyof VideoStreamingInput>(
    key: K,
    value: VideoStreamingInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(
    0.0001,
    ...result.providers.map((p) => p.monthlyTotal),
  );

  return (
    <CalculatorShell
      ariaLabel="CDN & Video Streaming Bandwidth Cost Calculator"
      title="Video Library & Playback Volume"
      onReset={() => {
        setSelectedPreset("saasLoom");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Streaming presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "coursePlatform", label: "Course LMS (150K min)" },
            { id: "saasLoom", label: "SaaS Video App (500K min)" },
            { id: "mediaNetwork", label: "High-Scale OTT (3M min)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="vs-stored-min"
            label="Total Stored Video Minutes"
            value={input.storedVideoMinutes}
            min={0}
            max={200_000}
            step={500}
            suffix="min"
            helperText="Cumulative duration of all hosted video assets in your library."
            onChange={(v) => updateField("storedVideoMinutes", v)}
          />

          <SliderInputPair
            id="vs-watched-min"
            label="Monthly Minutes Delivered (Watched)"
            value={input.monthlyWatchedMinutes}
            min={0}
            max={10_000_000}
            step={25_000}
            suffix="min"
            helperText="Total playback minutes streamed to viewers each month."
            onChange={(v) => updateField("monthlyWatchedMinutes", v)}
          />

          <SliderInputPair
            id="vs-new-min"
            label="New Video Minutes Uploaded / Month"
            value={input.newMinutesUploadedMonthly}
            min={0}
            max={50_000}
            step={100}
            suffix="min"
            helperText="Affects encoding fees on Mux (Cloudflare Stream includes free encoding)."
            onChange={(v) => updateField("newMinutesUploadedMonthly", v)}
          />

          <SliderInputPair
            id="vs-bitrate"
            label="Average Video Bitrate (for CloudFront GB)"
            value={input.avgBitrateMbps}
            min={1}
            max={25}
            step={0.5}
            suffix="Mbps"
            helperText="720p is ~2.5 Mbps, 1080p is ~5 Mbps, and 4K is ~15 Mbps."
            onChange={(v) => updateField("avgBitrateMbps", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={`Lowest-Cost Option: ${result.cheapestProvider.name}`}
              value={`${formatUSD(result.cheapestProvider.monthlyTotal)}/mo`}
              sublabel={`Saves up to ${formatUSD(result.annualSavingsVsHighest, { whole: true })}/year vs. highest option`}
              variant="positive"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Est. Stored Size
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatNumber(result.estimatedStoredGb, 1)} GB
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Est. Monthly Egress
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatNumber(result.estimatedDeliveredGb, 0)} GB
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Cloudflare Stream vs. Mux vs. AWS CloudFront monthly video cost"
              rows={result.providers.map((p) => ({
                id: p.id,
                label: p.name,
                detail: `${p.note} (Storage ${formatUSD(p.storageCost)} + Delivery ${formatUSD(p.deliveryCost)})`,
                amount: `${formatUSD(p.monthlyTotal)}/mo`,
                sharePercent: (p.monthlyTotal / maxCost) * 100,
                highlight: p.id === result.cheapestProvider.id,
              }))}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Cloudflare Stream and Mux include adaptive HLS/DASH transcoding and global CDN delivery. AWS CloudFront assumes DIY transcoding (MediaConvert not included)."
    />
  );
}
