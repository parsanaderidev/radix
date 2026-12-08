"use client";

import { SITE_CONFIG } from "@/lib/config";
import { useLanguage } from "@/components/LanguageProvider";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[var(--border-default)] bg-[var(--bg-page)]">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
        <p>{t.footerText}</p>
        <a
          href={SITE_CONFIG.githubUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          {t.githubLabel}
        </a>
      </div>
    </footer>
  );
}
