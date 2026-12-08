"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { agencyTasks } from "@/lib/content/agency-tasks";
import { live } from "@/lib/claims";
import { TaskCard } from "@/components/home/agency-tasks";
import { VILLA_CHIP_WORDS, VILLA_STOPS, stopIndex } from "@/lib/content/villa-ride";

/**
 * Variant D (08.12., the owner: "the card still covers headings, demonstrations and even the plans table — during the ride a free view
 * of the villa; at a stop only a very compact, discreet note; the detail opens on interest; no overlay of headings, texts, buttons,
 * demonstrations or the plans comparison; no card that stays open; soft transitions; the phone especially space-saving").
 *
 * The chip is NOT a fixed panel. It stands IN the page flow, at the end of the air gap before the first section of its stop (the villa
 * page places one before #pain, #report, #model-3d and #plans), so it can never lie over a heading, a button or the table: it has its own
 * place and the section begins below it. It is invisible while the camera moves (the stage's `villa-held` = no; `visibility: hidden`
 * keeps its place) and fades in with the held frame; it scrolls away with the page like everything else. The pill opens the task card
 * (words and action only, the proof stays on the agency-tasks section) in the flow — the section moves down, nothing is covered — and
 * closes by itself when the ride leaves the stop. The card is the same `TaskCard` as on the page (texts, action), so a change of the four
 * cards happens in one place (lib/content/agency-tasks.ts).
 *
 * Shown only with VILLA_RAIL.mode = "d" (CSS on the villa root's `data-rail-mode`); in the other modes the element is `display: none`.
 */
export function VillaChip({ stop, locale }: { stop: string; locale: Locale }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const id = useId();
  const idx = stopIndex(stop);
  // the owner, 08.12. (174e062c): the ride asks the register like the home page — a card whose keys are hidden has no chip, and the
  // numbering counts only the cards that are shown
  const tasks = agencyTasks.tasks.filter((t) => live(t.keys));
  const cardStops = VILLA_STOPS.filter((s) => s.card && tasks.some((t) => t.key === s.card));
  const n = cardStops.findIndex((s) => s.key === stop);
  const task = tasks.find((t) => t.key === VILLA_STOPS[idx]?.card);
  const [cur, setCur] = useState<number>(-1);
  const [held, setHeld] = useState<boolean>(true);
  const [open, setOpen] = useState<boolean>(false);
  useEffect(() => {
    const onStop = (e: Event) => setCur((e as CustomEvent<{ index: number }>).detail.index);
    const onHeld = (e: Event) => setHeld((e as CustomEvent<{ held: boolean }>).detail.held);
    window.addEventListener("villa-stop", onStop);
    window.addEventListener("villa-held", onHeld);
    return () => { window.removeEventListener("villa-stop", onStop); window.removeEventListener("villa-held", onHeld); };
  }, []);
  const on = cur === idx && held;
  // the open card never outlives its stop (the owner: no card that stays open)
  useEffect(() => { if (!on) setOpen(false); }, [on]);
  if (!task || n < 0) return null;
  return (
    <div className="vch" data-villa-chip={stop} data-state={on ? "on" : "off"} data-open={open ? "yes" : "no"}>
      <div className="container-default vch-row">
        <button type="button" className="vch-pill" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <span className="vch-no tnum" aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>
          <span className="vch-title">{l(task.title)}</span>
          <span className="vch-more">{open ? l(VILLA_CHIP_WORDS.less) : l(VILLA_CHIP_WORDS.more)}</span>
        </button>
        <div id={id} className="vch-panel" hidden={!open}>
          <ul className="vch-card"><TaskCard t={task} i={n} locale={locale} mark={l(agencyTasks.mark)} plain /></ul>
        </div>
      </div>
    </div>
  );
}
