"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { NumberConverter } from "@/components/converter/NumberConverter";

export function ConverterHero() {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {t.headline}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] sm:text-base">
          {t.subtitle}
        </p>
      </div>

      <NumberConverter />
    </div>
  );
}
