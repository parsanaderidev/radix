"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  disabled?: boolean;
}

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.cssText =
    "position:fixed;inset-block-start:0;opacity:0;pointer-events:none";
  document.body.append(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } finally {
    textarea.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function CopyButton({ text, disabled = false }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [announcement, setAnnouncement] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef<string>("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!text || disabled) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text);
    }

    const baseMessage = ok ? "Copied" : "Copy failed";
    const nextMessage =
      baseMessage === lastAnnouncementRef.current
        ? `${baseMessage}\u00A0`
        : baseMessage;
    lastAnnouncementRef.current = nextMessage;

    setStatus(ok ? "copied" : "failed");
    setAnnouncement(nextMessage);

    timerRef.current = setTimeout(() => {
      setStatus("idle");
      setAnnouncement("");
    }, 1800);
  };

  return (
    <div className="relative inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleCopy}
        aria-disabled={disabled}
        aria-label="Copy converted result"
        title={disabled ? "Nothing to copy" : "Copy result"}
        className="inline-flex min-h-7 min-w-7 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] aria-disabled:cursor-not-allowed aria-disabled:opacity-45"
      >
        {status === "copied" ? (
          <Check
            className="h-3.5 w-3.5 text-[var(--success)]"
            aria-hidden="true"
          />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{status === "copied" ? "Copied" : "Copy"}</span>
      </button>

      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
