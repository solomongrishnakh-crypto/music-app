import { connection } from "next/server";
import type { Metadata } from "next";
import SkyTodayView, { skyTodayMetadata } from "@/components/space/SkyTodayView";
import { isPrefixedLang } from "@/lib/seoI18n";

/** Himmel heute in den anderen Sprachen (/en/himmel-heute …). Täglich neu erzeugt. */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isPrefixedLang(lang) ? skyTodayMetadata(lang) : {};
}

export default async function LangHimmelHeute({ params }: Props) {
  await connection();
  const { lang } = await params;
  return <SkyTodayView lang={isPrefixedLang(lang) ? lang : "en"} />;
}
