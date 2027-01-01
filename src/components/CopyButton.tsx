"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const Icon = copied ? Check : Copy;

  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value).then(() => setCopied(true), () => {});
      }}
      aria-label={label}
      className="btn btn-solid"
    >
      <span aria-live="polite">{copied ? "Copied" : `@${value}`}</span>
      <Icon size={15} aria-hidden />
    </button>
  );
}
