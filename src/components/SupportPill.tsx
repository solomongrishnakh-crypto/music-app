"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/** Unterstützen-Pille (Ko-fi) für Unterseiten. In der Android-App ausgeblendet (wie auf der Startseite). */
export default function SupportPill({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(typeof (window as unknown as { CenNative?: unknown }).CenNative === "undefined");
  }, []);
  if (!show) return null;
  return (
    <a
      href="https://ko-fi.com/centaurian"
      target="_blank"
      rel="noopener noreferrer"
      className={"support-pill label-mono group inline-flex items-center gap-2 rounded-full border border-accent bg-accent/20 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-accent backdrop-blur transition-all hover:bg-accent/30 " + className}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20 C2.4 13.9 2 6.7 7.2 4.8 C10 3.8 12 6.2 12 7.7 C12 6.2 14 3.8 16.8 4.8 C22 6.7 21.6 13.9 12 20Z" fill="currentColor" fillOpacity="0.3" />
        <ellipse cx="12" cy="12" rx="11" ry="2.6" transform="rotate(-25 12 12)" strokeWidth="1.1" />
        <circle cx="22.3" cy="7" r="1.1" fill="currentColor" stroke="none" />
      </svg>
      {t("supportUs")} ↗
    </a>
  );
}
