"use client";

import { ChevronDown } from "lucide-react";
import { ALL_BASES, POPULAR_BASES, getBaseInfo } from "@/lib/conversion";

interface BaseSelectorProps {
  id: string;
  label: string;
  value: number;
  onChange: (base: number) => void;
}

const popularSet = new Set<number>(POPULAR_BASES);

function formatOptionLabel(base: number, name: string): string {
  return name.startsWith("Base ") ? name : `${name} — Base ${base}`;
}

export function BaseSelector({
  id,
  label,
  value,
  onChange,
}: BaseSelectorProps) {
  const current = getBaseInfo(value);
  const popularBases = ALL_BASES.filter((b) => popularSet.has(b.base));

  return (
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
      >
        {label}
      </label>

      <div className="relative flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="rounded border border-[var(--border-default)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-secondary)]"
        >
          {current.shortLabel}
        </span>

        <div className="relative">
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-8 appearance-none rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] py-1 pl-2.5 pr-7 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)] focus-visible:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)]"
          >
            <optgroup label="Popular bases">
              {popularBases.map((item) => (
                <option key={`pop-${item.base}`} value={item.base}>
                  {formatOptionLabel(item.base, item.name)}
                </option>
              ))}
            </optgroup>
            <optgroup label="All bases (2–36)">
              {ALL_BASES.map((item) => (
                <option key={`all-${item.base}`} value={item.base}>
                  {formatOptionLabel(item.base, item.name)}
                </option>
              ))}
            </optgroup>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
        </div>
      </div>
    </div>
  );
}
