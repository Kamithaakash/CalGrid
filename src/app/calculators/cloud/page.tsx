import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryHubView } from "@/components/calculators/CategoryHubView";
import { getCategoryBySlug } from "@/data/calculators";
import { buildCanonicalUrl } from "@/lib/schema";

const category = getCategoryBySlug("cloud");

export const metadata: Metadata = {
  title: category?.metaTitle ?? "Cloud Calculators",
  description: category?.metaDescription,
  alternates: {
    canonical: buildCanonicalUrl("/calculators/cloud"),
  },
};

export default function CloudCalculatorsHubPage() {
  if (!category) notFound();
  return <CategoryHubView category={category} />;
}
