"use client";

import { useId, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  X,
} from "lucide-react";
import { EXAMPLE_CONVERSIONS } from "@/lib/config";
import { convertBase, getBaseName } from "@/lib/conversion";
import {
  formatDisplayDigits,
  getLocalizedBaseName,
  normalizeUnicodeDigits,
} from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";
import { BaseSelector } from "@/components/converter/BaseSelector";
import { ConversionSteps } from "@/components/converter/ConversionSteps";
import { CopyButton } from "@/components/converter/CopyButton";

export function NumberConverter() {
  const { locale, t } = useLanguage();
  const [input, setInput] = useState("73");
  const [fromBase, setFromBase] = useState(10);
  const [toBase, setToBase] = useState(2);
  const [stepsOpen, setStepsOpen] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fromSelectId = useId();
  const toSelectId = useId();
  const inputId = useId();
  const errorId = useId();

  const result = useMemo(
    () =>
      convertBase(input, fromBase, toBase, {
        includeSteps: stepsOpen,
        locale,
      }),
    [input, fromBase, toBase, stepsOpen, locale],
  );

  const fromName = getLocalizedBaseName(
    fromBase,
    getBaseName(fromBase),
    locale,
  );
  const toName = getLocalizedBaseName(toBase, getBaseName(toBase), locale);

  const isEmpty = input.trim().length === 0;
  const showError = !isEmpty && !result.ok && Boolean(result.error);

  const handleSwap = () => {
    const nextFrom = toBase;
    const nextTo = fromBase;
    setFromBase(nextFrom);
    setToBase(nextTo);

    if (result.ok && result.output) {
      setInput(result.output);
    }
  };

  const handleClear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const handleExample = (value: string, from: number, to: number) => {
    setInput(value);
    setFromBase(from);
    setToBase(to);
  };

  return (
    <div className="space-y-4">
      <section
        aria-label={t.headline}
        className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-5"
      >
        <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {/* Source section */}
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <BaseSelector
              id={fromSelectId}
              label={t.fromLabel}
              value={fromBase}
              onChange={setFromBase}
            />

            <div className="relative flex flex-1 flex-col">
              <label htmlFor={inputId} className="sr-only">
                {t.baseWithNumber(fromBase, fromName)}
              </label>
              <textarea
                ref={inputRef}
                id={inputId}
                dir={locale === "fa" && isEmpty ? "rtl" : "ltr"}
                rows={3}
                value={formatDisplayDigits(input, locale)}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.inputPlaceholder(fromBase)}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                aria-invalid={showError}
                aria-describedby={showError ? errorId : undefined}
                className={`min-h-[5.5rem] w-full flex-1 resize-none rounded-md border bg-[var(--bg-surface)] px-3 py-2.5 pe-9 text-start font-mono text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 ${
                  showError
                    ? "border-[var(--danger)] focus-visible:outline-[var(--danger)]"
                    : "border-[var(--border-default)] hover:border-[var(--border-hover)] focus-visible:border-[var(--accent)] focus-visible:outline-[var(--accent)]"
                }`}
              />
              {input.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label={t.clearInput}
                  title={t.clearInput}
                  className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex min-h-7 items-center justify-between gap-2 text-xs">
              {showError ? (
                <p id={errorId} role="alert" className="text-[var(--danger)]">
                  {result.error}
                </p>
              ) : (
                <span className="text-[var(--text-muted)]">
                  {isEmpty
                    ? t.readyForInput(fromName)
                    : t.validValue(fromName)}
                </span>
              )}
            </div>
          </div>

          {/* Swap control */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.swapBases}
              title={t.swapBases}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-all hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:scale-95"
            >
              <ArrowUpDown
                className="h-4 w-4 md:hidden"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <ArrowLeftRight
                className="hidden h-4 w-4 md:block"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Destination section */}
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <BaseSelector
              id={toSelectId}
              label={t.toLabel}
              value={toBase}
              onChange={setToBase}
            />

            <div
              dir="ltr"
              aria-live="polite"
              aria-label={t.baseWithNumber(toBase, toName)}
              className="flex min-h-[5.5rem] flex-1 items-start rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.5 text-left font-mono text-base leading-relaxed"
            >
              {result.ok ? (
                <span className="break-all select-all text-[var(--text-primary)]">
                  {formatDisplayDigits(result.output, locale)}
                </span>
              ) : (
                <span className="select-none text-[var(--text-muted)]">—</span>
              )}
            </div>

            <div className="flex min-h-7 items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-muted)]">
                {result.ok && result.isTruncated
                  ? t.truncatedNote(result.maxFractionDigits)
                  : result.ok
                    ? t.baseWithNumber(toBase, toName)
                    : t.resultPlaceholder}
              </span>

              <CopyButton
                text={result.ok ? result.output : ""}
                disabled={!result.ok || !result.output}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Example conversions */}
      <div className="flex flex-wrap items-center gap-2 px-1">
        <span className="text-xs text-[var(--text-muted)]">
          {t.examplesLabel}
        </span>
        {EXAMPLE_CONVERSIONS.map((ex) => {
          const isActive =
            normalizeUnicodeDigits(input.trim()).toUpperCase() ===
              ex.value.toUpperCase() &&
            fromBase === ex.fromBase &&
            toBase === ex.toBase;
          return (
            <button
              key={`${ex.value}-${ex.fromBase}-${ex.toBase}`}
              type="button"
              dir={locale === "fa" ? "rtl" : "ltr"}
              aria-pressed={isActive}
              onClick={() => handleExample(ex.value, ex.fromBase, ex.toBase)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent-subtle)] font-medium text-[var(--accent)]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span>{formatDisplayDigits(ex.value, locale)}</span>
              <span className="inline-flex items-center gap-0.5 opacity-80">
                <span>({formatDisplayDigits(String(ex.fromBase), locale)}</span>
                {locale === "fa" ? (
                  <ArrowLeft
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3 w-3"
                  />
                ) : (
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3 w-3"
                  />
                )}
                <span>{formatDisplayDigits(String(ex.toBase), locale)})</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Collapsible step-by-step explanation */}
      <ConversionSteps
        isOpen={stepsOpen}
        onToggle={setStepsOpen}
        explanation={result.explanation}
        hasValidResult={result.ok}
      />
    </div>
  );
}
