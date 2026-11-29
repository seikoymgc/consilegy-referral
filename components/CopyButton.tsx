"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";

const copyText = {
  ja: { label: "コピー", copied: "✓ コピーしました", error: "コピーできませんでした。文字を選択してコピーしてください。" },
  en: { label: "Copy", copied: "✓ Copied", error: "Couldn't copy. Please select the text and copy it." },
};

export function CopyButton({
  value,
  label,
  locale = "ja",
}: {
  value: string;
  label?: string;
  locale?: Locale;
}) {
  const t = copyText[locale];
  const [feedback, setFeedback] = useState<{
    value: string;
    result: "copied" | "error";
  } | null>(null);
  const status = feedback?.value === value ? feedback.result : "idle";
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ value, result: "copied" });
    } catch {
      setFeedback({ value, result: "error" });
    }
  }
  return (
    <span className="copy-control" aria-live="polite">
      <button type="button" className="secondary copy-button" onClick={copy}>
        {status === "copied" ? t.copied : (label ?? t.label)}
      </button>
      <span className="copy-feedback" role="status">
        {status === "error"
          ? t.error
          : ""}
      </span>
    </span>
  );
}
