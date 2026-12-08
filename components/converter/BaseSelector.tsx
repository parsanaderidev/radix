"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { ALL_BASES, POPULAR_BASES, getBaseInfo } from "@/lib/conversion";
import {
  getLocalizedBaseName,
  getLocalizedBaseShortLabel,
} from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";

interface BaseSelectorProps {
  id: string;
  label: string;
  value: number;
  onChange: (base: number) => void;
}

const popularSet = new Set<number>(POPULAR_BASES);

interface FlatOption {
  key: string;
  base: number;
  group: "popular" | "all";
}

export function BaseSelector({
  id,
  label,
  value,
  onChange,
}: BaseSelectorProps) {
  const { locale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const current = getBaseInfo(value);
  const currentName = getLocalizedBaseName(current.base, current.name, locale);
  const currentBadge = getLocalizedBaseShortLabel(
    current.base,
    current.shortLabel,
    locale,
  );

  const popularBases = useMemo(
    () => ALL_BASES.filter((b) => popularSet.has(b.base)),
    [],
  );

  const flatOptions = useMemo<FlatOption[]>(
    () => [
      ...popularBases.map((b) => ({
        key: `pop-${b.base}`,
        base: b.base,
        group: "popular" as const,
      })),
      ...ALL_BASES.map((b) => ({
        key: `all-${b.base}`,
        base: b.base,
        group: "all" as const,
      })),
    ],
    [popularBases],
  );

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const openMenu = () => {
    const idx = flatOptions.findIndex((opt) => opt.base === value);
    setActiveIndex(idx >= 0 ? idx : 0);
    setOpen(true);
  };

  const selectBase = (base: number) => {
    onChange(base);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatOptions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + flatOptions.length) % flatOptions.length,
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(flatOptions.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const target = flatOptions[activeIndex];
      if (target) {
        selectBase(target.base);
      }
    }
  };

  const renderOption = (opt: FlatOption, index: number) => {
    const info = getBaseInfo(opt.base);
    const name = getLocalizedBaseName(info.base, info.name, locale);
    const badge = getLocalizedBaseShortLabel(
      info.base,
      info.shortLabel,
      locale,
    );
    const isSelected = info.base === value;
    const isActive = index === activeIndex;

    return (
      <button
        key={opt.key}
        type="button"
        role="option"
        aria-selected={isSelected}
        data-option-index={index}
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => selectBase(info.base)}
        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-start text-xs transition-colors ${
          isActive
            ? "bg-[var(--bg-hover)] text-[var(--text-primary)]"
            : "text-[var(--text-secondary)]"
        } ${isSelected ? "font-semibold text-[var(--text-primary)]" : "font-normal"}`}
      >
        <span className="truncate">{t.baseDisplay(info.base, name)}</span>

        <span className="flex shrink-0 items-center gap-1.5">
          <span
            dir={locale === "fa" ? "rtl" : "ltr"}
            className="rounded border border-[var(--border-default)] bg-[var(--bg-page)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-muted)]"
          >
            {badge}
          </span>
          <Check
            aria-hidden="true"
            strokeWidth={2}
            className={`h-3.5 w-3.5 text-[var(--accent)] ${
              isSelected ? "opacity-100" : "opacity-0"
            }`}
          />
        </span>
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative flex items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
      >
        {label}
      </label>

      <div className="relative">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={handleKeyDown}
          className="inline-flex h-8 items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] focus-visible:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
        >
          <span
            dir={locale === "fa" ? "rtl" : "ltr"}
            className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--text-secondary)]"
          >
            {currentBadge}
          </span>
          <span className="max-w-[10.5rem] truncate">
            {t.baseDisplay(current.base, currentName)}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            strokeWidth={1.75}
            className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
        </button>

        {open ? (
          <div
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-label={label}
            className="absolute end-0 top-[calc(100%+0.375rem)] z-30 max-h-72 w-64 overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-lg"
          >
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.popularBases}
            </div>
            <div className="space-y-0.5">
              {flatOptions
                .slice(0, popularBases.length)
                .map((opt, idx) => renderOption(opt, idx))}
            </div>

            <div className="my-1.5 border-t border-[var(--border-default)]" />

            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t.allBases}
            </div>
            <div className="space-y-0.5">
              {flatOptions
                .slice(popularBases.length)
                .map((opt, idx) =>
                  renderOption(opt, popularBases.length + idx),
                )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
