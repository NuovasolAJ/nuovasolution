"use client";

import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * The switch "Sin / Con NuovaSolution" over the same example week (the owner's point 15 of 06.11.2026; K-19, the owner, 04.12.):
 * two real, visibly separate buttons with a gap, the chosen one black on white (no sliding ground any more — the two stand apart).
 * K-19b (the owner, 04.12., afternoon): the pair is the head row of the figures — each button stands over its own column, so the
 * words are not written twice. The block that holds the table places the control over the two figure columns (`.cmpb-row-head`)
 * and names the group through `labelledBy`; a screen reader keeps the column of every figure through the cell's own prefix.
 * Keyboard: the two buttons are ordinary buttons; the arrow keys move between them. Usable with a thumb: each button is 44 px tall.
 */
export type CompareMode = "with" | "without";

export function CompareToggle({ locale, mode, onChange, labelledBy, without, with_ }: { locale: Locale; mode: CompareMode; onChange: (m: CompareMode) => void; labelledBy: string; without: string; with_: string }) {
  const options: { key: CompareMode; text: string }[] = [{ key: "without", text: without }, { key: "with", text: with_ }];
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); const next = mode === "with" ? "without" : "with"; onChange(next); (e.currentTarget.querySelector<HTMLButtonElement>(`[data-compare-option="${next}"]`))?.focus(); }
  };
  return (
    <div className="cmp-control" role="group" aria-labelledby={labelledBy} data-compare={mode} lang={locale} onKeyDown={onKey}>
      {options.map((o) => (
        <button key={o.key} type="button" className={cn("cmp-option", mode === o.key && "is-on")} aria-pressed={mode === o.key} onClick={() => onChange(o.key)} data-compare-option={o.key}>
          <span className="cmp-option-text">{o.text}</span>
        </button>
      ))}
    </div>
  );
}
