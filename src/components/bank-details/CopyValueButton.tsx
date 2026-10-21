"use client";

import { useState } from "react";

interface CopyValueButtonProps {
  value: string;
  label: string;
  copiedLabel: string;
}

export default function CopyValueButton({ value, label, copiedLabel }: CopyValueButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="bank-details__copy" onClick={copy} aria-live="polite">
      {copied ? copiedLabel : label}
    </button>
  );
}
