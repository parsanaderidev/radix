"use client";

import { ChevronRight } from "lucide-react";
import { formatDisplayDigits } from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";
import type { ConversionExplanation } from "@/types/conversion";

interface ConversionStepsProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  explanation?: ConversionExplanation;
  hasValidResult: boolean;
}

export function ConversionSteps({
  isOpen,
  onToggle,
  explanation,
  hasValidResult,
}: ConversionStepsProps) {
  const { locale, t } = useLanguage();

  return (
    <details
      open={isOpen}
      onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)}
      className="steps-disclosure group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <ChevronRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 rtl:rotate-180 group-open:rotate-90"
          />
          <span>{t.showSteps}</span>
        </span>
        {hasValidResult && explanation ? (
          <span className="hidden text-xs font-normal text-[var(--text-muted)] sm:inline">
            {explanation.strategy}
          </span>
        ) : null}
      </summary>

      <div className="border-t border-[var(--border-default)] px-4 py-4">
        {!hasValidResult || !explanation ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t.enterValidForSteps}
          </p>
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-[var(--text-secondary)]">
              {explanation.summary}
            </p>

            {explanation.sections.map((section) => (
              <div key={section.id} className="space-y-2.5">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {section.description}
                  </p>
                </div>

                {section.rows && section.rows.length > 0 ? (
                  <div
                    dir={locale === "fa" ? "rtl" : "ltr"}
                    className="overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)]"
                  >
                    <table className="w-full border-collapse text-start font-mono text-xs">
                      <tbody>
                        {section.rows.map((row, idx) => (
                          <tr
                            key={`${section.id}-${idx}`}
                            className="border-b border-[var(--border-default)] last:border-b-0"
                          >
                            <td className="whitespace-nowrap px-3 py-2 text-start text-[var(--text-muted)]">
                              {formatDisplayDigits(row.label, locale)}
                            </td>
                            <td
                              dir="ltr"
                              className="px-3 py-2 text-left text-[var(--text-primary)]"
                            >
                              {formatDisplayDigits(row.expression, locale)}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 text-end font-medium text-[var(--text-primary)]">
                              {formatDisplayDigits(row.result, locale)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}

                {section.note ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {section.note}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
