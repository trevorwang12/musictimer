import { SceneTimerPage } from "@/components/scene-timer-page";
import { getScenePage } from "@/lib/scene-registry";
import { metadataForScene } from "@/lib/scene-metadata";

const config = getScenePage("/christmas-timer-with-music")!;
export const metadata = metadataForScene(config);

export default function ChristmasTimerPage() {
  return <SceneTimerPage config={config} />;
}
