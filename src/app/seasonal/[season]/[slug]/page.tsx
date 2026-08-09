import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SceneTimerPage } from "@/components/scene-timer-page";
import { getScenePageByParams, SEASONAL_SCENE_PAGES } from "@/lib/scene-registry";
import { metadataForScene } from "@/lib/scene-metadata";

interface SeasonalPageProps {
  params: Promise<{ season: string; slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return SEASONAL_SCENE_PAGES.map((page) => page.seasonalParams!);
}

export async function generateMetadata({ params }: SeasonalPageProps): Promise<Metadata> {
  const { season, slug } = await params;
  const config = getScenePageByParams(season, slug);
  return config ? metadataForScene(config) : { title: "Seasonal Timer Not Found", robots: { index: false, follow: false } };
}

export default async function SeasonalTimerPage({ params }: SeasonalPageProps) {
  const { season, slug } = await params;
  const config = getScenePageByParams(season, slug);
  if (!config) notFound();
  return <SceneTimerPage config={config} />;
}
