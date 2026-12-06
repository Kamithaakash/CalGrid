import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryHubView } from "@/components/calculators/CategoryHubView";
import { getCategoryBySlug } from "@/data/calculators";
import { buildCanonicalUrl } from "@/lib/schema";

const category = getCategoryBySlug("saas");

export const metadata: Metadata = {
  title: category?.metaTitle ?? "SaaS Calculators",
  description: category?.metaDescription,
  alternates: {
    canonical: buildCanonicalUrl("/calculators/saas"),
  },
};

export default function SaasCalculatorsHubPage() {
  if (!category) notFound();
  return <CategoryHubView category={category} />;
}
