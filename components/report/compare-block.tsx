"use client";

import { useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import type { Locale } from "@/lib/i18n/config";
import { home1103 } from "@/lib/content/home-1103";
import { live, type ClaimView } from "@/lib/claims";
import { CompareToggle, type CompareMode } from "@/components/report/compare-toggle";
import { cn } from "@/lib/utils";

/**
 * The block "Sin / Con NuovaSolution" (the owner's point 15 of 06.11.2026; Copy 1105 v3 §19): one fictional week, the same as the
 * report's, told twice. The switch chooses the state; the rows keep both figures in sight (the chosen one lifted) and the close
 * of the state crossfades. No €, no %, no revenue line, no change to the 6 viewings. With reduced motion the values simply
 * change. The block hangs on the keys of §19 (replySpanish, crm, replyOutOfHours): if any of them is off it is not rendered.
 */
export function CompareBlock({ locale, view, id = "cmp" }: { locale: Locale; view: ClaimView; id?: string }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const w = home1103.compare;
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<CompareMode>("with");
  // 17.11. (the owner's point 8): every row stands from the start, the rows that differ first
  if (!live(w.keys, view) || !(live("replyWhatsapp", view) || live("replyEmail", view))) return null;
  const allRows = w.rows(locale, view);
  const ordered = [...allRows.filter((r) => r.without !== r.with), ...allRows.filter((r) => r.without === r.with)];
  const rows = ordered;
  const close = mode === "with" ? l(w.closeWith(view)) : l(w.closeWithout);

  return (
    <section className="cmpb" aria-label={`${l(w.without)} · ${l(w.with)}`} data-compare-block data-compare-mode={mode}>
      <div className="cmpb-head">
        <span className="cmp-label" id={`${id}-label`}>{l(w.mark)}</span>
        <p className="cmpb-lead">{l(w.lead)}</p>
      </div>
      {/* K-19b (the owner, 04.12.): the two buttons ARE the head row — each stands over its own figure column (the control spans the
          two column tracks, `.cmpb-row-head .cmp-control`); the words are written once. The cells keep their own sr-only column prefix. */}
      <div className="cmpb-row cmpb-row-head">
        <span className="cmpb-k" aria-hidden="true" />
        <CompareToggle locale={locale} mode={mode} onChange={setMode} labelledBy={`${id}-label`} without={l(w.without)} with_={l(w.with)} />
      </div>
      <dl className="cmpb-rows">
        {rows.map((r, i) => (
          <div key={r.k} className="cmpb-row" data-compare-row={i + 1}>
            <dt className="cmpb-k">{r.k}</dt>
            <dd className={cn("cmpb-v cmpb-v-without", mode === "without" && "is-on", Number.isNaN(Number(r.without)) && "cmpb-v-text")} data-compare-without={r.without}><span className="sr-only">{l(w.without)}: </span><span className="cmpb-v-figure tnum">{r.without}</span></dd>
            <dd className={cn("cmpb-v cmpb-v-with", mode === "with" && "is-on", r.tone === "neutral" && "cmpb-v-neutral", Number.isNaN(Number(r.with)) && "cmpb-v-text")} data-compare-with={r.with} data-compare-tone={r.tone}><span className="sr-only">{l(w.with)}: </span><span className="cmpb-v-figure tnum">{r.with}</span></dd>
            <dd className="cmpb-d">{r.d}</dd>
          </div>
        ))}
      </dl>
      <div className="cmpb-close" aria-live="polite">
        <AnimatePresence mode="sync" initial={false}>
          <m.p key={mode} className="cmpb-close-text" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }} data-compare-close={mode}>{close}</m.p>
        </AnimatePresence>
        {/* the other state's close stands in the delivered HTML too (Copy 1107 §4: a reader without JavaScript sees both sides), hidden while the switch works */}
        <p hidden className="cmpb-close-text" data-compare-close-other={mode === "with" ? "without" : "with"}>{mode === "with" ? l(w.closeWithout) : l(w.closeWith(view))}</p>
      </div>
      <p className="cmpb-assumption">{l(w.assumption)}</p>
    </section>
  );
}
