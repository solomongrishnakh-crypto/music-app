import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReichView, { reichMetadata } from "@/components/reiche/ReichView";
import { REICHE_INDEX, loadReich } from "@/lib/history/reiche";
import { PREFIXED_LANGS, isPrefixedLang } from "@/lib/seoI18n";

/**
 * Reich-Seite in einer anderen Sprache (/en/imperien/reich/roemisches-reich).
 * Alle Sprachen × Reiche werden beim Build fest erzeugt.
 */
type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = true;
export const revalidate = false;

export function generateStaticParams() {
  return PREFIXED_LANGS.flatMap((lang) => REICHE_INDEX.map((r) => ({ lang, slug: r.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const r = await loadReich(slug);
  return r && isPrefixedLang(lang) ? reichMetadata(r, lang) : {};
}

export default async function LangReichPage({ params }: Props) {
  const { lang, slug } = await params;
  const r = await loadReich(slug);
  if (!r || !isPrefixedLang(lang)) notFound();
  return <ReichView r={r} lang={lang} />;
}
