import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryHubView } from "@/components/calculators/CategoryHubView";
import { getCategoryBySlug } from "@/data/calculators";
import { buildCanonicalUrl } from "@/lib/schema";

const category = getCategoryBySlug("ai");

export const metadata: Metadata = {
  title: category?.metaTitle ?? "AI API Calculators",
  description: category?.metaDescription,
  alternates: {
    canonical: buildCanonicalUrl("/calculators/ai"),
  },
};

export default function AiCalculatorsHubPage() {
  if (!category) notFound();
  return <CategoryHubView category={category} />;
}
