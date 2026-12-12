import type { Locale } from "@/lib/i18n/config";
import { home1103 } from "@/lib/content/home-1103";
import { live } from "@/lib/claims";
import { cn } from "@/lib/utils";

/**
 * "Sin / Con NuovaSolution" without a switch (12.12.; the owner chose ideas 1 and 2 from the pictures in
 * C:\Users\Usuario\Desktop\villa-karte-abc-1207\consin-1212\, Audit 14:1x, Copy d61189a): on top the one night told twice (idea 2),
 * below the week in figures (idea 1) — both sides visible at once, Sin left / Con right on the desktop, Sin first on the phone.
 * Con carries a tick and the green of --status-positive, Sin a cross and the red of --signal-critical; every mark stands beside its word
 * or figure, so the block reads without colour. The marks in the chips are the size of the timeline's rings (the owner's point 3).
 * Gated like the switch it replaces (compare.keys: crm, replyOutOfHours + a reply channel): if any is off, nothing is rendered.
 * The figures are the example week's (compare.rows, only the four rows that differ); no €, no %, nothing invented.
 */
export function CompareStory({ locale, id = "cmps" }: { locale: Locale; id?: string }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const w = home1103.compare, s = home1103.compareStory;
  if (!live(w.keys) || !(live("replyWhatsapp") || live("replyEmail"))) return null;
  const rows = w.rows(locale).filter((r) => r.without !== r.with);
  const side = (k: "without" | "with") => (k === "with" ? l(w.with) : l(w.without));
  return (
    <section className="cmps" aria-labelledby={`${id}-h`} data-compare-story>
      <div className="cmps-part" data-compare-story-part="night">
        <p className="cmp-label">{l(s.markNight)}</p>
        <h3 id={`${id}-h`} className="cmps-h">{l(s.h2Night)}</h3>
        <div className="cmps-pair">
          {s.night(locale).map((card) => (
            <article key={card.side} className={cn("cmps-card", card.side === "with" ? "is-with" : "is-without")} aria-label={side(card.side)} data-compare-side={card.side}>
              <p className="cmps-head"><Mark kind={card.side === "with" ? "check" : "x"} ring />{side(card.side)}</p>
              <ol className="cmps-tl">
                {card.steps.map((st, i) => (
                  <li key={i} className={cn("cmps-step", st.wait && "is-wait", i === card.steps.length - 1 && "is-last")} data-compare-step={i + 1}>
                    <span className="cmps-time tnum">{st.time ?? ""}</span>
                    <span className={cn("cmps-dot", st.mark === "check" && "is-good", st.mark === "x" && "is-bad", st.mark === "dot" && "is-plain")} aria-hidden="true">{st.mark === "check" || st.mark === "x" ? <Mark kind={st.mark} /> : null}</span>
                    <span className={cn("cmps-text", st.wait && "cmps-wait", st.mute && "cmps-mute")}>
                      {st.box ? <span className={cn("cmps-chip", st.box === "good" ? "is-good" : "is-bad")}><Mark kind={st.box === "good" ? "check" : "x"} />{st.text}</span> : st.text}
                    </span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
      <div className="cmps-part" data-compare-story-part="week">
        <p className="cmp-label">{l(w.mark)}</p>
        <h3 className="cmps-h">{l(s.h2Week)}</h3>
        <div className="cmps-pair">
          {(["without", "with"] as const).map((k) => (
            <article key={k} className={cn("cmps-col", k === "with" ? "is-with" : "is-without")} aria-label={side(k)} data-compare-side={k}>
              <p className="cmps-head"><Mark kind={k === "with" ? "check" : "x"} ring />{side(k)}</p>
              <dl className="cmps-rows">
                {rows.map((r) => {
                  const v = r[k];
                  return (
                    <div key={r.k} className="cmps-row">
                      <dt className="cmps-k">{r.k}</dt>
                      <dd className={cn("cmps-v", k === "with" ? "is-good" : "is-bad", Number.isNaN(Number(v)) && "cmps-v-text")}><Mark kind={k === "with" ? "check" : "x"} /><span className="tnum">{v}</span></dd>
                    </div>
                  );
                })}
              </dl>
              <p className="cmps-close">{k === "with" ? l(s.weekCloseWith) : l(s.weekCloseWithout)}</p>
            </article>
          ))}
        </div>
      </div>
      <p className="cmps-assumption">{l(w.assumption)}</p>
    </section>
  );
}

/** the tick or the cross: 18 px as a ring (card heads), 12 px inside dots and chips */
function Mark({ kind, ring = false }: { kind: "check" | "x"; ring?: boolean }) {
  if (ring) {
    return (
      <svg className="cmps-mark cmps-mark-ring" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {kind === "check" ? <path d="M5.8 10.4l2.8 2.8 5.6-6.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}
      </svg>
    );
  }
  return (
    <svg className="cmps-mark" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
      {kind === "check" ? <path d="M2.5 6.3l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />}
    </svg>
  );
}
