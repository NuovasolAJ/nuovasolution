import "server-only";
import { integrationMode } from "./mode";
import { sessionToken } from "./server";
import { BackendRefusal, tenantApi, type Json } from "./supabase";

/**
 * The weekly agency report (master order 2026-10-10 §8), read side.
 *
 *   browser → this server (session cookie) → tenant-api op `reports.weekly` with the user's own JWT
 *
 * No report contract exists yet on the backend (this repository, searched 2026-10-10: no route, no fixture, no
 * read model; reports.nuovasolution.com is not in any repository the website can see). This module names the
 * fields the page needs, in the shape proposed to API/Reporting in docs/website_redesign/REPORTS_CONTRACT_REQUEST_1010.md,
 * and reduces the backend's answer to exactly those. Until the op exists, a staging build renders the
 * "awaiting contract" state; nothing is ever shown as zero when it is simply not there.
 *
 * Every figure is a count of records NuovaSolution itself keeps. Nothing here is a revenue, a time saving or a
 * "best source": those claims need a measurement first (CLAIMS_MATRIX R-13, R-14 rejected).
 */
export type ReportChannel = "whatsapp" | "email" | "webform" | "phone";

export interface WeeklyReport {
  /** `last_day`: the week's last calendar day as `YYYY-MM-DD` (API, 07.12. via Audit: sent next to `to`; shown as is, no instant conversion). */
  period: { from: string; to: string; last_day: string | null; timezone: string; label: string | null };
  generated_at: string | null;
  basis: { channels: ReportChannel[]; source: string };
  counts: {
    /** F94 (Audit 49ea40af, 07.12.): a count the backend did not send is `null` and reads "not measured" — never 0 (the page's own lead sentence) */
    received: number | null;
    answered: number | null;
    by_channel: Partial<Record<ReportChannel, number>>;
    viewings_requested: number | null;
    viewings_confirmed: number | null;
    valuations_requested: number | null;
    tasks_closed: number | null;
    tasks_open: number | null;
    proposals_sent: number | null;
  };
  previous: { received: number | null; answered: number | null; tasks_closed: number | null } | null;
  open_actions: { who: string; what: string; since: string | null }[];
  /** The plan the figures are scoped to: a trial shows only what the trial package can produce. */
  plan: { code: string; trial: boolean };
  stub: boolean;
}

export type WeeklyReportResult = { kind: "report"; report: WeeklyReport } | { kind: "awaiting_contract" } | { kind: "not_entitled" };

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const iso = (v: unknown): string | null => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null);
const str = (v: unknown, max = 200): string | null => (typeof v === "string" && v.trim() ? v.slice(0, max) : null);
/** a calendar day `YYYY-MM-DD` and nothing else (no instant, no offset) */
const day = (v: unknown): string | null => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) ? v : null);
const CHANNELS: ReportChannel[] = ["whatsapp", "email", "webform", "phone"];

function reduce(raw: Json, stub: boolean): WeeklyReport {
  const p = (raw.period ?? {}) as Json;
  const c = (raw.counts ?? {}) as Json;
  const bc = (c.by_channel ?? {}) as Json;
  const by: Partial<Record<ReportChannel, number>> = {};
  for (const k of CHANNELS) { const n = num(bc[k]); if (n !== null) by[k] = n; }
  const prev = raw.previous && typeof raw.previous === "object" ? (raw.previous as Json) : null;
  const plan = (raw.plan ?? {}) as Json;
  return {
    period: { from: iso(p.from) ?? "", to: iso(p.to) ?? "", last_day: day(p.last_day), timezone: str(p.timezone, 40) ?? "Europe/Madrid", label: str(p.label, 60) },
    generated_at: iso(raw.generated_at),
    basis: { channels: (Array.isArray((raw.basis as Json)?.channels) ? ((raw.basis as Json).channels as unknown[]) : []).filter((x): x is ReportChannel => CHANNELS.includes(x as ReportChannel)), source: str((raw.basis as Json)?.source, 80) ?? "nuova_records" },
    counts: {
      received: num(c.received),
      answered: num(c.answered),
      by_channel: by,
      viewings_requested: num(c.viewings_requested),
      viewings_confirmed: num(c.viewings_confirmed),
      valuations_requested: num(c.valuations_requested),
      tasks_closed: num(c.tasks_closed),
      tasks_open: num(c.tasks_open),
      proposals_sent: num(c.proposals_sent),
    },
    previous: prev ? { received: num(prev.received), answered: num(prev.answered), tasks_closed: num(prev.tasks_closed) } : null,
    open_actions: (Array.isArray(raw.open_actions) ? (raw.open_actions as Json[]) : []).slice(0, 12).map((o) => ({ who: str(o.who, 80) ?? "", what: str(o.what, 160) ?? "", since: iso(o.since) })).filter((o) => o.who || o.what),
    plan: { code: str(plan.code, 20) ?? "essential", trial: plan.trial === true },
    stub,
  };
}

/**
 * LOCAL STUB for the design preview: the week of the home page story, labelled on the page. `variant` (stub mode only, from the
 * page's `?stub=` query) picks the plan and the empty week so the three F94 contexts can be looked at locally:
 * `growth` (default) · `essential` · `trial` (Essential in the trial) · each with `-empty` = a week the backend sent without any
 * count, channel, previous week or open action — e.g. `trial-empty` — and with `-clear` (08.12., RV6's F94 note) = the full week
 * in which the open tasks WERE counted and there are none: `tasks_open: 0` and no open action, the page's "empty" open-state.
 * The period is written as the contract names it (REPORTS_CONTRACT_REQUEST_1010 §2): Monday 00:00 to Sunday 23:59:59 IN the
 * tenant's timezone (F94 (2): the earlier UTC form rendered the Sunday as the Monday in Madrid).
 */
function stubReport(variant = ""): WeeklyReport {
  const [planWord, modeWord] = variant.split("-");
  const empty = modeWord === "empty";
  const clear = modeWord === "clear"; // counted, and nothing open
  const plan = planWord === "trial" ? { code: "essential", trial: true } : planWord === "essential" ? { code: "essential", trial: false } : { code: "growth", trial: false };
  // `-utc` and `-excl`: the two encodings of the week's end that made the page print the Monday (the fault state, for the probe) —
  // both WITHOUT `last_day`, so the guard path is what the probe sees. `-ld`: `last_day` next to a `to` the guard would read as the
  // Monday (precedence check: the day the backend names wins). Default and `-empty`: `to` + `last_day` as API sends them (07.12.).
  const to = modeWord === "utc" ? "2026-10-11T23:59:59Z" : modeWord === "excl" ? "2026-10-12T00:00:00+02:00" : modeWord === "ld" ? "2026-10-12T15:00:00+02:00" : "2026-10-11T23:59:59+02:00";
  const last_day = modeWord === "utc" || modeWord === "excl" ? undefined : "2026-10-11";
  const period = empty
    ? { from: "2026-11-30T00:00:00+01:00", to: "2026-12-06T23:59:59+01:00", last_day: "2026-12-06", timezone: "Europe/Madrid", label: null }
    : { from: "2026-10-05T00:00:00+02:00", to, last_day, timezone: "Europe/Madrid", label: null };
  return reduce(
    empty
      ? { period, generated_at: "2026-12-07T06:00:00+01:00", basis: { channels: [], source: "nuova_records" }, counts: {}, previous: null, open_actions: [], plan }
      : {
          period,
          generated_at: "2026-10-12T08:00:00+02:00",
          basis: { channels: ["whatsapp", "email"], source: "nuova_records" }, // COPY_1019 R-10: only the channels that exist
          counts: { received: 23, answered: 23, by_channel: { whatsapp: 13, email: 10 }, viewings_requested: 6, viewings_confirmed: 4, valuations_requested: 2, tasks_closed: clear ? 13 : 11, tasks_open: clear ? 0 : 2, proposals_sent: 4 },
          previous: { received: 19, answered: 19, tasks_closed: 9 },
          open_actions: clear
            ? []
            : [
                { who: "Propietarios de Elviria", what: "Valoración de una villa en Elviria · falta proponer la visita", since: "2026-10-06T11:24:00+02:00" },
                { who: "Maria G.", what: "Alquiler de larga temporada en Fuengirola · esperando su respuesta", since: "2026-10-06T11:31:00+02:00" },
              ],
          plan,
        },
    true,
  );
}

/** Read the signed-in agency's weekly report. The session decides the tenant; no client id is sent. `stubVariant` counts in stub mode only. */
export async function getWeeklyReport(stubVariant?: string): Promise<WeeklyReportResult> {
  if (integrationMode() === "stub") return { kind: "report", report: stubReport(typeof stubVariant === "string" ? stubVariant.slice(0, 20) : "") };
  try {
    const raw = await tenantApi<Json>(sessionToken(), "reports.weekly");
    if (!raw || raw.ok === false) {
      const reason = typeof raw?.reason === "string" ? raw.reason : "";
      if (reason === "not_entitled") return { kind: "not_entitled" };
      if (reason === "unknown_op" || reason === "invalid_input" || reason === "") return { kind: "awaiting_contract" };
      throw new BackendRefusal("server_error", 502);
    }
    return { kind: "report", report: reduce(raw, false) };
  } catch (e) {
    // An op the backend does not know yet is the expected state until the contract lands.
    if (e instanceof BackendRefusal && (e.code === "invalid_input" || e.code === "not_found" || e.status === 404 || e.status === 400)) return { kind: "awaiting_contract" };
    throw e;
  }
}
