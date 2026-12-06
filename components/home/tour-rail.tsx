"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { agencyTasks } from "@/lib/content/agency-tasks";
import { TaskCard } from "@/components/home/agency-tasks";
import { VILLA_RAIL, VILLA_STOPS, stopIndex } from "@/lib/content/villa-ride";

/**
 * The chapter rail — variant C, the owner's choice of 04.12. (via Audit, d8c68d09) with his note: the collapsed heads small so that as
 * much villa as possible stays visible. One light panel stands over the ride from the hall to the pool with the four heads 01–04; the
 * current one is open as the full card (the agency task card's own markup, `TaskCard`, same texts, same actions), the passed ones are
 * ticked, the coming ones wait below. Heads only change state; the open card crossfades (all four are in the same grid cell, opacity
 * only), so nothing reflows. Desktop: closed heads 13 px / 36 px, the rail no wider than the open card (≤ 400 px), anchored on the side
 * `--vr-side` names (left by default; 3D's table says the left third is not quiet at every card stop — the owner decides on the real
 * frames). Phone: the open card above the fixed bar, the four heads as one slim row of short labels under it.
 *
 * The rail is a duplicate over the picture for the ride only: aria-hidden, its links unfocusable (`noFocus`), the agency-tasks section
 * on the page stays the real, focusable content. It appears at the first card stop and leaves after the last (the pan); it reads the
 * stage's `villa-stop` event and nothing else.
 */
export function TourRail({ locale }: { locale: Locale }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const cardStops = VILLA_STOPS.filter((s) => s.card);
  const tasks = cardStops.map((s) => agencyTasks.tasks.find((t) => t.key === s.card)!).filter(Boolean);
  const [stop, setStop] = useState<number>(-1);
  useEffect(() => {
    const on = (e: Event) => setStop((e as CustomEvent<{ index: number }>).detail.index);
    window.addEventListener("villa-stop", on);
    return () => window.removeEventListener("villa-stop", on);
  }, []);
  const from = stopIndex(VILLA_RAIL.from), to = stopIndex(VILLA_RAIL.to);
  const shown = stop >= from && stop <= to;
  // the open card: the last card stop reached (between two card stops the previous card stays open)
  let open = -1;
  cardStops.forEach((s, i) => { if (stopIndex(s.key) <= stop) open = i; });
  const mark = l(agencyTasks.mark);
  return (
    <aside className="vr" data-villa-rail data-rail={shown ? "shown" : "hidden"} data-rail-open={open >= 0 ? cardStops[open].key : "none"} aria-hidden="true">
      <ol className="vr-heads">
        {tasks.map((t, i) => (
          <li key={t.key} className="vr-head" data-state={i < open ? "done" : i === open ? "open" : "next"}>
            <span className="vr-no tnum">{String(i + 1).padStart(2, "0")}</span>
            <span className="vr-title">{l(t.title)}</span>
            <span className="vr-tick" aria-hidden="true" />
          </li>
        ))}
      </ol>
      <ul className="vr-cards">
        {tasks.map((t, i) => (
          <li key={t.key} className="vr-card" data-state={i === open ? "open" : "closed"}>
            {/* the same card as on the page (markup, texts, actions); not focusable here */}
            <ul className="vr-card-inner"><TaskCard t={t} i={i} locale={locale} mark={mark} noFocus /></ul>
          </li>
        ))}
      </ul>
    </aside>
  );
}
