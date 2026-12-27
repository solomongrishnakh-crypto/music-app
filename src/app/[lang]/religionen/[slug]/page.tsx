import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailView, detailMetadata } from "@/components/religion/ReligionViews";
import { PREFIXED_LANGS, isPrefixedLang } from "@/lib/seoI18n";
import { REL_KEYS, REL_SLUG, slugToKey } from "@/lib/religion/text";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = true;
export const revalidate = false;
export function generateStaticParams() {
  return PREFIXED_LANGS.flatMap((lang) => REL_KEYS.map((k) => ({ lang, slug: REL_SLUG[k] })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const k = slugToKey(slug);
  return k && isPrefixedLang(lang) ? detailMetadata(k, lang) : {};
}

export default async function LangReligion({ params }: Props) {
  const { lang, slug } = await params;
  const k = slugToKey(slug);
  if (!k || !isPrefixedLang(lang)) notFound();
  return <DetailView keyId={k} lang={lang} />;
}
