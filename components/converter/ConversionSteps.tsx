"use client";

import { ChevronRight } from "lucide-react";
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
            className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-open:rotate-90"
          />
          <span>Show conversion steps</span>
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
            Enter a valid number above to see the step-by-step conversion.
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
                  <div className="overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)]">
                    <table className="w-full border-collapse text-left font-mono text-xs">
                      <tbody>
                        {section.rows.map((row, idx) => (
                          <tr
                            key={`${section.id}-${idx}`}
                            className="border-b border-[var(--border-default)] last:border-b-0"
                          >
                            <td className="whitespace-nowrap px-3 py-2 text-[var(--text-muted)]">
                              {row.label}
                            </td>
                            <td className="px-3 py-2 text-[var(--text-primary)]">
                              {row.expression}
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-[var(--text-primary)]">
                              {row.result}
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
