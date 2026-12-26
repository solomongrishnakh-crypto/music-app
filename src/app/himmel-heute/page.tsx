import SkyTodayView, { skyTodayMetadata } from "@/components/space/SkyTodayView";

/** Himmel heute (Deutsch). Andere Sprachen: /[lang]/himmel-heute. Täglich neu erzeugt. */
export const dynamic = "force-dynamic";
export const metadata = skyTodayMetadata("de");

export default function HimmelHeutePage() {
  return <SkyTodayView lang="de" />;
}
