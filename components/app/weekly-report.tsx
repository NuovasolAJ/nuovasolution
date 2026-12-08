import type { Locale } from "@/lib/i18n/config";
import type { ReportChannel, WeeklyReport } from "@/lib/contracts/reports";
import { appWords } from "@/lib/content/app-words";
import { LabelChip } from "@/components/ui/status";
import { cn } from "@/lib/utils";

/**
 * The weekly report as the agency reads it in its login (master order 2026-10-10 §8; final order 2026-10-12 §8).
 * Three questions first, each with one figure and its meaning: what NuovaSolution handled, which chances came up, what to
 * do next. Then the details: by channel, the trend (only on enough data), the open actions, the period and the data
 * basis. A figure the backend did not send is "not measured", never zero. A trial or a smaller package sees only the
 * counts its functions can produce. Demonstration data is labelled above the figures, never after them.
 */
const SCOPE: Record<string, (keyof WeeklyReport["counts"])[]> = {
  essential: ["received", "answered", "viewings_requested", "viewings_confirmed", "valuations_requested", "tasks_closed", "tasks_open"],
  growth: ["received", "answered", "viewings_requested", "viewings_confirmed", "valuations_requested", "tasks_closed", "tasks_open", "proposals_sent"],
  scale: ["received", "answered", "viewings_requested", "viewings_confirmed", "valuations_requested", "tasks_closed", "tasks_open", "proposals_sent"],
};
const CHANNEL_SCOPE: Record<string, ReportChannel[]> = {
  essential: ["whatsapp", "email", "webform"],
  growth: ["whatsapp", "email", "webform"],
  scale: ["whatsapp", "email", "webform", "phone"],
};

export function fmtDate(locale: Locale, iso: string | null, withTime = false, timeZone = "Europe/Madrid"): string {
  if (!iso) return "";
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", { dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}), timeZone }).format(new Date(iso));
}
/**
 * F94 (2), Audit 49ea40af: the week's last day. The contract names `period.to` as Sunday 23:59:59 in the tenant's timezone
 * (REPORTS_CONTRACT_REQUEST_1010 §2); a backend that sends the instant in UTC (Sunday 23:59:59Z = Monday 00:59 in Madrid) or as an
 * exclusive end (Monday 00:00) made the page print the Monday.
 * API's answer (07.12., via Audit): the backend sends `period.last_day` = the Sunday as `YYYY-MM-DD` next to `to`
 * (`…T23:59:59+01:00`, summer +02:00) — so the day is shown as the backend names it, with no instant conversion. The guard below
 * stays for a report without `last_day` (API has not read the login report's own payload; `to_is_exclusive` is sent as true
 * although 23:59:59 is sent — contradictory): an end instant that falls in the first hours of a day names the day before it.
 */
export function fmtPeriodEnd(locale: Locale, iso: string | null, timeZone = "Europe/Madrid", lastDay: string | null = null): string {
  if (lastDay && /^\d{4}-\d{2}-\d{2}$/.test(lastDay)) return fmtDate(locale, `${lastDay}T12:00:00Z`, false, "UTC");
  if (!iso) return "";
  const t = new Date(iso);
  if (Number.isNaN(t.getTime())) return "";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone }).format(t));
  const day = hour < 12 ? new Date(t.getTime() - 24 * 3600 * 1000) : t;
  return fmtDate(locale, day.toISOString(), false, timeZone);
}
/** F94 (3): a sentence built from parts, only the measured ones; none measured = "not measured" */
export const joinMeasured = (parts: (string | null)[], sep: string, none: string): string => { const p = parts.filter((x): x is string => x !== null); return p.length ? p.join(sep) : none; };

export function visibleCounts(report: WeeklyReport): (keyof WeeklyReport["counts"])[] {
  return (SCOPE[report.plan.code] ?? SCOPE.essential).filter((k) => k !== "by_channel");
}
export function visibleChannels(report: WeeklyReport): ReportChannel[] {
  const allowed = CHANNEL_SCOPE[report.plan.code] ?? CHANNEL_SCOPE.essential;
  return report.basis.channels.filter((c) => allowed.includes(c));
}
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export function WeeklyReportView({ locale, report }: { locale: Locale; report: WeeklyReport }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const w = appWords.report;
  const counts = visibleCounts(report);
  const channels = visibleChannels(report);
  const c = report.counts;
  const n = (v: number | null) => (v === null ? l(w.notMeasured) : v.toLocaleString(locale === "es" ? "es-ES" : "en-GB"));
  // W-1 (Copy 08.12., F94 (1) in a place the fix did not reach): the backend sent neither `tasks_open` nor open actions — the figure is
  // "not measured", not "0", and the open-actions box says that there is no data instead of "Nada pendiente"
  const openMeasured = c.tasks_open !== null || report.open_actions.length > 0;
  const openCount = c.tasks_open ?? report.open_actions.length;
  const missing = counts.filter((k) => (c[k] as number | null) === null).map((k) => l(w.counts[k as keyof typeof w.counts]));
  const tz = report.period.timezone || "Europe/Madrid";
  // the comparison needs both weeks' figures; with fewer than five enquiries it is only a note (never a trend)
  const prev = report.previous;
  const trend = prev && c.received !== null && prev.received !== null ? (c.received < 5 ? "thin" : c.answered !== null && prev.answered !== null ? "full" : "thin") : null;

  // F94 (1) + (3): a figure the backend did not send is "not measured", and a sentence is built only from the parts that were
  // measured — never "No medido acordadas por el equipo". The sentence parts are the existing wording (app-words.ts), split at its own separators.
  const handledParts = l(w.handled.line).split(/ de | out of /); // "{answered} consultas respondidas y registradas" · "{received} recibidas"
  const handledLine = c.answered === null ? l(w.notMeasured) : c.received === null ? fill(handledParts[0], { answered: n(c.answered) }) : fill(l(w.handled.line), { answered: n(c.answered), received: n(c.received) });
  const chancesParts = l(w.chances.line).split(/, | · /); // "{viewings} visitas pedidas" · "{confirmed} acordadas por el equipo" · "{valuations} valoraciones pedidas"
  const chancesLine = joinMeasured(
    [c.viewings_requested === null ? null : fill(chancesParts[0], { viewings: n(c.viewings_requested) }), c.viewings_confirmed === null || !counts.includes("viewings_confirmed") ? null : fill(chancesParts[1], { confirmed: n(c.viewings_confirmed) }), c.valuations_requested === null || !counts.includes("valuations_requested") ? null : fill(chancesParts[2], { valuations: n(c.valuations_requested) })],
    " · ",
    l(w.notMeasured),
  );
  const basisText = channels.length ? fill(l(w.basisLine), { channels: channels.map((ch) => l(w.channels[ch])).join(", ") }) : l(w.basisLine).replace(/:\s*\{channels\}\./, ".");

  const three = [
    { key: "handled", title: l(w.handled.title), value: n(c.answered), line: handledLine },
    { key: "chances", title: l(w.chances.title), value: n(c.viewings_requested), line: chancesLine },
    { key: "next", title: l(w.next.title), value: openMeasured ? String(openCount) : l(w.notMeasured), line: openMeasured ? fill(l(w.next.line), { open: openCount }) : "" },
  ];

  return (
    <div className="space-y-8" data-weekly-report data-report-plan={report.plan.code}>
      {/* The demonstration label stands ABOVE the figures (Reviewer F-R16-1). */}
      {report.stub && <p data-report-demo><LabelChip tone="attention">{l(w.demo)}</LabelChip></p>}

      <dl className="grid gap-4 md:grid-cols-3" data-report-meaning>
        {three.map((t, i) => (
          <div key={t.key} className={cn("stage p-6", i === 0 && "border-ink-950")} data-report-key={t.key}>
            <dt className="t-caption font-medium text-text-secondary">{t.title}</dt>
            <dd className="mt-2 tnum text-[2.5rem] font-semibold leading-none tracking-[-0.02em] text-text-primary">{t.value}</dd>
            <dd className="mt-2 t-body-s text-text-secondary">{t.line}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="rep-open" className="stage p-6">
        <h2 id="rep-open" className="t-heading-s text-text-primary">{l(w.openTitle)}</h2>
        {report.open_actions.length ? (
          <ul className="mt-3 space-y-3" data-report-open>
            {report.open_actions.map((o, i) => (
              <li key={i} className="flex items-start gap-3 t-body-s"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-pill bg-[color:var(--signal-attention)]" /><span><span className="font-medium text-text-primary">{o.who}</span> · <span className="text-text-secondary">{o.what}</span>{o.since && <span className="block t-caption text-text-muted">{l(w.since)} {fmtDate(locale, o.since, true, tz)}</span>}</span></li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 t-body-s text-text-secondary" data-report-open-state={openMeasured ? "empty" : "no-data"}>{openMeasured ? l(w.openEmpty) : l(w.openNoData)}</p>
        )}
      </section>

      <h2 className="t-heading-m text-text-primary">{l(w.detailsTitle)}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="stage p-5"><p className="t-caption text-text-muted">{l(w.period)}</p><p className="mt-1 t-body-m font-medium text-text-primary" data-report-period>{fmtDate(locale, report.period.from, false, tz)} – {fmtPeriodEnd(locale, report.period.to, tz, report.period.last_day)}</p><p className="t-caption text-text-muted">{report.period.timezone}</p></div>
        <div className="stage p-5"><p className="t-caption text-text-muted">{l(w.generated)}</p><p className="mt-1 t-body-m font-medium text-text-primary">{fmtDate(locale, report.generated_at, true, tz) || l(w.notMeasured)}</p></div>
        <div className="stage p-5"><p className="t-caption text-text-muted">{l(w.basis)}</p><p className="mt-1 t-body-s text-text-primary" data-report-basis={channels.length ? "channels" : "none"}>{basisText}</p></div>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" data-report-counts>
        {counts.map((k) => {
          const v = c[k] as number | null;
          return (
            <div key={k} className={cn("stage p-5", v === null && "opacity-80")} data-report-count={k} data-report-value={v ?? "null"}>
              <dt className="t-caption text-text-muted">{l(w.counts[k as keyof typeof w.counts])}</dt>
              <dd className="mt-1 tnum text-[1.75rem] font-semibold leading-none tracking-[-0.02em] text-text-primary">{v === null ? <span className="text-[1rem] font-medium text-text-muted">{l(w.notMeasured)}</span> : n(v)}</dd>
            </div>
          );
        })}
      </dl>

      <section aria-labelledby="rep-channels" className="stage p-6">
        {/* Audit register 704960b6 line 28 (API a00e5e30): no empty "Por canal" heading when the week names no channel */}
        {channels.length > 0 ? (
          <>
            <h2 id="rep-channels" className="t-heading-s text-text-primary">{l(w.byChannel)}</h2>
            <ul className="mt-3 divide-y divide-line-hairline border-y border-line-hairline">
              {channels.map((ch) => (
                <li key={ch} className="flex items-baseline justify-between gap-3 py-2.5 t-body-s"><span className="text-text-secondary">{l(w.channels[ch])}</span><span className="tnum font-semibold text-text-primary">{c.by_channel[ch] === undefined ? l(w.notMeasured) : n(c.by_channel[ch] ?? null)}</span></li>
              ))}
            </ul>
          </>
        ) : (
          <h2 id="rep-channels" className="sr-only">{l(w.byChannel)}</h2>
        )}
        {prev && trend && (
          <p className="mt-4 t-body-s text-text-secondary" data-report-trend={trend}>
            <span className="font-medium text-text-primary">{l(w.trend)}:</span> {trend === "thin" ? fill(l(w.trendThin), { prevReceived: n(prev.received) }) : fill(l(w.trendLine), { received: n(c.received), prevReceived: n(prev.received), answered: n(c.answered), prevAnswered: n(prev.answered) })}
          </p>
        )}
      </section>

      {missing.length > 0 && <p className="t-caption text-text-muted" data-report-missing>{fill(l(w.notMeasuredLine), { list: missing.join(", ") })}</p>}
      <p className="t-caption text-text-muted">{report.plan.trial ? l(w.trialScope) : l(w.scope)}</p>
    </div>
  );
}
