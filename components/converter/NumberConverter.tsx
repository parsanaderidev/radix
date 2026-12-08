"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowLeftRight, ArrowUpDown, X } from "lucide-react";
import { EXAMPLE_CONVERSIONS } from "@/lib/config";
import { convertBase, getBaseName } from "@/lib/conversion";
import { BaseSelector } from "@/components/converter/BaseSelector";
import { ConversionSteps } from "@/components/converter/ConversionSteps";
import { CopyButton } from "@/components/converter/CopyButton";

export function NumberConverter() {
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
      }),
    [input, fromBase, toBase, stepsOpen],
  );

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
        aria-label="Number base converter"
        className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 items-stretch gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {/* Source section */}
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <BaseSelector
              id={fromSelectId}
              label="From"
              value={fromBase}
              onChange={setFromBase}
            />

            <div className="relative flex flex-1 flex-col">
              <label htmlFor={inputId} className="sr-only">
                Number in {getBaseName(fromBase)} (Base {fromBase})
              </label>
              <textarea
                ref={inputRef}
                id={inputId}
                rows={3}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Enter Base ${fromBase} number...`}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                aria-invalid={showError}
                aria-describedby={showError ? errorId : undefined}
                className={`w-full flex-1 resize-none rounded-md border bg-[var(--bg-surface)] px-3 py-2.5 pr-8 font-mono text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 ${
                  showError
                    ? "border-[var(--danger)] focus-visible:outline-[var(--danger)]"
                    : "border-[var(--border-default)] hover:border-[var(--border-hover)] focus-visible:border-[var(--accent)] focus-visible:outline-[var(--accent)]"
                }`}
              />
              {input.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear input"
                  title="Clear input"
                  className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex min-h-5 items-center justify-between gap-2 text-xs">
              {showError ? (
                <p
                  id={errorId}
                  role="alert"
                  className="text-[var(--danger)]"
                >
                  {result.error}
                </p>
              ) : (
                <span className="text-[var(--text-muted)]">
                  {isEmpty
                    ? `Ready for ${getBaseName(fromBase)} input`
                    : `Valid ${getBaseName(fromBase)} value`}
                </span>
              )}
            </div>
          </div>

          {/* Swap control */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap source and destination bases"
              title="Swap bases"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] active:scale-95"
            >
              <ArrowUpDown
                className="h-4 w-4 md:hidden"
                aria-hidden="true"
              />
              <ArrowLeftRight
                className="hidden h-4 w-4 md:block"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Destination section */}
          <div className="flex flex-col gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5">
            <BaseSelector
              id={toSelectId}
              label="To"
              value={toBase}
              onChange={setToBase}
            />

            <div
              aria-live="polite"
              aria-label={`Converted result in ${getBaseName(toBase)} (Base ${toBase})`}
              className="flex min-h-[5.25rem] flex-1 items-start rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-base leading-relaxed"
            >
              {result.ok ? (
                <span className="break-all select-all text-[var(--text-primary)]">
                  {result.output}
                </span>
              ) : (
                <span className="text-[var(--text-muted)] select-none">—</span>
              )}
            </div>

            <div className="flex min-h-5 items-center justify-between gap-2 text-xs">
              <span className="text-[var(--text-muted)]">
                {result.ok && result.isTruncated
                  ? `Truncated at ${result.maxFractionDigits} fractional digits`
                  : result.ok
                    ? `${getBaseName(toBase)} (Base ${toBase})`
                    : "Result will appear here"}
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
        <span className="text-xs text-[var(--text-muted)]">Examples:</span>
        {EXAMPLE_CONVERSIONS.map((ex) => {
          const isActive =
            input.trim().toUpperCase() === ex.value.toUpperCase() &&
            fromBase === ex.fromBase &&
            toBase === ex.toBase;
          return (
            <button
              key={ex.label}
              type="button"
              onClick={() => handleExample(ex.value, ex.fromBase, ex.toBase)}
              className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                isActive
                  ? "border-[var(--border-hover)] bg-[var(--bg-hover)] text-[var(--text-primary)]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {ex.label}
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
