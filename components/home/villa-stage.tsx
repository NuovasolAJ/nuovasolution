"use client";

import { useEffect, useRef } from "react";
import { VILLA_BUDGET, VILLA_FRAMES, VILLA_MAP, VILLA_PHONE, VILLA_PHONE_SET, VILLA_PORTRAIT_FY, VILLA_SOURCE, VILLA_SPREAD, VILLA_STOPS, stopIndex, type VillaStop } from "@/lib/content/villa-ride";

/**
 * The villa ride's stage — Way 1 (the owner, 04.12. via Audit): one fixed, full-window canvas BEHIND the page; the sections scroll over
 * it as on /rundgang, nothing is pinned, no scroll distance is added. The scroll position is mapped through the stop table
 * (lib/content/villa-ride.ts) to a frame index; the frame is drawn cover-fit on one canvas from a passive scroll listener +
 * requestAnimationFrame, no React state per frame (as tour-stage.tsx does today). Both directions, exact, still the moment the scroll stops.
 *
 * Loading (draft §2): the current stop's held frame first, then every stop's held frame (they are the stills fallback), then the moving
 * frames inside a prefetch window (`prefetch` to each side) in order of distance, `inFlight` at a time; the plan is renewed at every stop
 * and whenever a scrub has moved a third of the window. The compressed files are kept for the visit (one request per frame), decoded
 * `ImageBitmap`s only in a window of `decodeWindow` frames around the current one (240 decoded 1080p frames would be ~2 GB).
 *
 * Stills mode (reduced motion, Save-Data, 2g/3g, or a frame that fails to load): only the held frames are drawn and they switch at the
 * middle of the move — every section and every action stays usable without the film (the owner's rule of 27.11.).
 *
 * SCAFFOLD (06.12.): with `VILLA_SOURCE.placeholder` the frame of a stop is one Rundgang still; where the ride would scrub between two
 * stops the stage crossfades the two stills on the canvas. The real frames replace this by the flag alone.
 *
 * The stage takes no pointer event and is aria-hidden; it writes `data-villa-frame`, `data-villa-stop`, `data-villa-t`, `data-villa-held`,
 * `data-villa-draw`/`data-villa-band` and `data-villa-mode` for the probes and dispatches `villa-stop` / `villa-held` on the window.
 * 08.12. (the owner): nothing stands over the ride any more — no rail, no chip; the sections alone tell the story.
 */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** a page span over one stop; `rideTo` (07.12.) = the span scrubs from this stop's first held frame to that stop's over its own height */
type Span = { stop: number; top: number; bottom: number; rideTo?: number };

export function VillaStage() {
  const root = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, canvas = canvasRef.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
    // 12.12. (the owner's iPhone 11, "voll laggy"): `?ride=stills` switches the same build to the light version — one held frame per stop, a
    // cut instead of the move — so the owner compares both on the same device; nothing else differs between the two
    // 12.12. (Audit, preview 3): `?ride=` takes a comma list of switches for the owner's comparison on one device — `stills` (above),
    // `probe` (a small readout on the page: frames per second, ms per draw and per decode, frames not decoded at draw, the file drawn),
    // `dpr1` (the canvas at device pixel ratio 1 while the page moves, sharp again at rest), `half` (every second frame on the move).
    // All of them are inert without the query; the public page never sets one.
    const rideFlags = new Set((new URLSearchParams(window.location.search).get("ride") ?? "").split(",").map((s) => s.trim()).filter(Boolean));
    const lightByQuery = rideFlags.has("stills"), probeOn = rideFlags.has("probe"), dpr1On = rideFlags.has("dpr1"), halfOn = rideFlags.has("half");
    let stills = lightByQuery || reduce || !!nav.connection?.saveData || /(^|\b)(2g|3g)\b/.test(nav.connection?.effectiveType ?? "");
    const setMode = () => el.setAttribute("data-villa-mode", stills ? "stills" : VILLA_SOURCE.placeholder ? "placeholder" : "film");
    setMode();

    // ---------- which file for which frame ----------
    const stopOf = (frame: number): number => {
      // the stop whose range [held[0], last] holds the frame; frames inside a "durchgang" belong to the stop they move away from
      for (let i = VILLA_STOPS.length - 1; i >= 0; i--) if (frame >= VILLA_STOPS[i].held[0]) return i;
      return 0;
    };
    const pickWidth = (list: readonly number[], need: number) => list.find((w) => w >= need) ?? list[list.length - 1];
    const baseDpr = Math.min(VILLA_BUDGET.maxDpr, window.devicePixelRatio || 1);
    let dpr = baseDpr; // `?ride=dpr1`: 1 while the page moves (see `paint`), `baseDpr` at rest
    const needW = () => Math.ceil(window.innerWidth * baseDpr);
    // `?ride=half`: between the stops only every second frame is asked for and drawn (the odd ones; a stop's held frame always itself)
    const snapHalf = (f: number) => (halfOn && f % 2 === 0 && !VILLA_STOPS.some((s) => s.held[0] === f || s.held[1] === f) ? Math.max(1, f - 1) : f);
    // 10.12.: under 1024 px the phone draws 3D's portrait set (VILLA_PHONE_SET "portrait"); the caches are keyed by URL, so a window that
    // crosses 1024 px simply loads the other set
    const portrait = () => VILLA_PHONE_SET === "portrait" && window.innerWidth < 1024;
    // 12.12. (the owner's iPhone 11, "voll laggy"; Audit's attempt list): while the phone scrolls, the picture is the smallest set (540 wide — at
    // DPR 2 `needW` would pick 810, a 2.25× bigger bitmap per frame); once the scroll has rested ~¼ s the frame at rest is sharpened to the set
    // `needW` picks, one file, through the worker's plan. Prefetch, decode window and trim all work on the small set; the sharp frame comes extra.
    const LOW_W = VILLA_SOURCE.phone.widths[0];
    let lastScrollAt = 0;
    const moving = () => performance.now() - lastScrollAt < 220;
    const urlFor = (frame: number): string => {
      frame = snapHalf(frame);
      if (VILLA_SOURCE.placeholder) return VILLA_SOURCE.placeholderSrc(VILLA_STOPS[stopOf(frame)].placeholder, pickWidth(VILLA_SOURCE.placeholderWidths, needW()));
      if (portrait()) return VILLA_SOURCE.phone.src(LOW_W, frame);
      return VILLA_SOURCE.src(pickWidth(VILLA_SOURCE.widths, needW()), frame);
    };
    /** the sharp file of a frame on the phone (null where the small set already is the right one, or off the phone) */
    const sharpUrl = (frame: number): string | null => {
      if (VILLA_SOURCE.placeholder || !portrait()) return null;
      const w = pickWidth(VILLA_SOURCE.phone.widths, needW());
      return w === LOW_W ? null : VILLA_SOURCE.phone.src(w, snapHalf(frame));
    };
    // ---------- `?ride=probe`: the on-device readout ----------
    // Numbers the owner's iPhone can give without a debugger: paints and draws per second, CPU time of a draw (the GPU's part is not
    // visible from here), the worker's decode time and file size, how often the frame asked for was not decoded at draw time, the file on
    // the canvas. Reset every tick except the running totals marked Σ.
    const stats = { paints: 0, draws: 0, drawMs: 0, drawMax: 0, missTotal: 0, miss: 0, decN: 0, decMs: 0, decMax: 0, rafN: 0, file: "", bytes: 0 };
    const bytesOf = new Map<string, number>();
    let hud: HTMLDivElement | null = null, hudTimer = 0, hudRaf = 0;
    if (probeOn) {
      hud = document.createElement("div");
      hud.setAttribute("data-villa-probe", "");
      hud.style.cssText = "position:fixed;left:8px;top:calc(var(--header-h,60px) + 8px);z-index:2147483000;pointer-events:none;font:11px/1.35 ui-monospace,Menlo,monospace;color:#fff;background:rgba(14,14,15,.78);padding:6px 8px;border-radius:6px;white-space:pre;max-width:calc(100vw - 16px)";
      document.body.appendChild(hud);
      const tickRaf = () => { stats.rafN++; hudRaf = requestAnimationFrame(tickRaf); };
      hudRaf = requestAnimationFrame(tickRaf);
      let lastTick = performance.now();
      hudTimer = window.setInterval(() => {
        const now = performance.now(), dt = Math.max(0.001, (now - lastTick) / 1000); lastTick = now;
        const per = (n: number) => (n / dt).toFixed(0);
        const canvasEl = canvasRef.current;
        const lines = [
          `fps ${per(stats.rafN)} · paints ${per(stats.paints)}/s · draws ${per(stats.draws)}/s`,
          `draw cpu ${stats.draws ? (stats.drawMs / stats.draws).toFixed(1) : "–"} ms avg · ${stats.drawMax.toFixed(1)} max`,
          `decode ${stats.decN ? (stats.decMs / stats.decN).toFixed(0) : "–"} ms avg · ${stats.decMax.toFixed(0)} max · ${per(stats.decN)}/s`,
          `not decoded at draw: ${stats.miss} now · Σ ${stats.missTotal}`,
          `file ${stats.file || "–"} · ${stats.bytes ? Math.round(stats.bytes / 1024) + " kB" : "–"}`,
          `canvas ${canvasEl?.width ?? 0}×${canvasEl?.height ?? 0} · dpr ${dpr} (device ${(window.devicePixelRatio || 1).toFixed(2)}) · bitmaps ${bitmaps.size}`,
          `flags ${Array.from(rideFlags).join(",") || "–"} · ${el.getAttribute("data-villa-mode")} · ${el.getAttribute("data-villa-loader")}`,
        ];
        hud!.textContent = lines.join("\n");
        stats.paints = stats.draws = stats.drawMs = stats.drawMax = stats.miss = stats.decN = stats.decMs = stats.decMax = stats.rafN = 0;
      }, 500);
    }
    // Two caches, keyed by URL (in placeholder mode every frame of a stop is the same file): the compressed files (`blobs`, fetched
    // once per visit, ~25–60 kB each — the whole set is 4–11 MB depending on the width) and the decoded bitmaps (`bitmaps`, only a window
    // around the current frame plus the stops' held frames; a decoded 1080p frame is ~8 MB). 07.12.: the first measured build fetched
    // all 240 frames at the first paint and fetched a frame again every time it left the decode window — now the plan is a prefetch
    // window and a dropped bitmap is decoded again from its blob, never fetched again.
    // 11.12. (the owner's iPhone, "total laggy"; measured in docs/website_redesign/evidence/villa_fluss_1211/): fetching and decoding run in
    // a worker (villa-worker.ts) — on the page's thread one 810×1440 frame took 106 ms to decode with a 4× throttled CPU and the hero ride
    // ran at 7–10 steps per second. The page keeps only the decoded bitmaps it receives; the worker keeps the files. Without a worker
    // (or when it fails) the page-thread path below still works.
    const blobs = new Map<string, Blob>();
    const bitmaps = new Map<string, ImageBitmap>();
    const loading = new Map<string, Promise<void>>();
    const decoding = new Map<string, Promise<ImageBitmap | null>>();
    const failed = new Set<string>();
    let inFlight = 0;
    let curFrame = VILLA_STOPS[0].held[0];
    const queue: number[] = [];
    const isStopFrame = (f: number) => VILLA_STOPS.some((s) => s.held[0] === f);
    const inWindow = (f: number) => Math.abs(f - curFrame) <= VILLA_BUDGET.decodeWindow / 2;
    let worker: Worker | null = null;
    try {
      if (typeof Worker !== "undefined") worker = new Worker(new URL("./villa-worker.ts", import.meta.url));
    } catch {
      worker = null;
    }
    if (worker) {
      worker.onmessage = (e: MessageEvent<{ type: "bitmap"; url: string; bitmap: ImageBitmap; ms?: number; bytes?: number } | { type: "failed"; url: string } | { type: "ready" }>) => {
        const m = e.data;
        if (m.type === "bitmap") {
          const old = bitmaps.get(m.url);
          if (old && old !== lastBm) old.close();
          bitmaps.set(m.url, m.bitmap);
          if (probeOn) { stats.decN++; stats.decMs += m.ms ?? 0; stats.decMax = Math.max(stats.decMax, m.ms ?? 0); if (m.bytes) bytesOf.set(m.url, m.bytes); }
          schedule();
        } else if (m.type === "failed") {
          failed.add(m.url);
          el.setAttribute("data-villa-failed", String(failed.size));
        }
      };
      worker.onerror = () => { worker?.terminate(); worker = null; el.setAttribute("data-villa-loader", "page"); plan(curFrame); };
    }
    el.setAttribute("data-villa-loader", worker ? "worker" : "page");
    const decode = (url: string): Promise<ImageBitmap | null> => {
      if (bitmaps.has(url)) return Promise.resolve(bitmaps.get(url)!);
      if (decoding.has(url)) return decoding.get(url)!;
      const b = blobs.get(url);
      if (!b) return Promise.resolve(null);
      const p = createImageBitmap(b)
        .then((bm) => { bitmaps.set(url, bm); return bm; })
        .catch(() => { failed.add(url); el.setAttribute("data-villa-failed", String(failed.size)); return null; })
        .finally(() => decoding.delete(url));
      decoding.set(url, p);
      return p;
    };
    /** fetch a frame's file once; decode it at once when it is a stop frame or inside the decode window */
    const load = (f: number): Promise<void> => {
      const url = urlFor(f);
      if (blobs.has(url) || failed.has(url)) return Promise.resolve();
      if (loading.has(url)) return loading.get(url)!;
      inFlight++;
      const p = fetch(url, { cache: "force-cache" })
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((b) => { blobs.set(url, b); if (isStopFrame(f) || inWindow(f)) return decode(url).then(() => undefined); })
        .catch(() => { failed.add(url); el.setAttribute("data-villa-failed", String(failed.size)); })
        .finally(() => { inFlight--; loading.delete(url); pump(); });
      loading.set(url, p);
      return p;
    };
    /** the bitmap for a frame: decoded, or asked for now (the worker, or decoded from its blob / fetched on the page) — `null` while it is not there yet */
    const ensure = (f: number): ImageBitmap | null => {
      const url = urlFor(f);
      const bm = bitmaps.get(url);
      if (bm) return bm;
      if (worker) { if (planned !== f) plan(f); return null; }
      if (blobs.has(url)) decode(url).then(() => schedule());
      else if (!loading.has(url) && !failed.has(url)) load(f).then(() => schedule());
      return null;
    };
    const pump = () => {
      while (inFlight < VILLA_BUDGET.inFlight && queue.length) {
        const f = queue.shift()!;
        const url = urlFor(f);
        if (!blobs.has(url) && !loading.has(url) && !failed.has(url)) load(f).then(() => schedule());
      }
    };
    // the loading order around a frame: the held frames of every stop first (stills fallback), then the prefetch window by distance
    let planned = -1e9, planDir = 1;
    const plan = (frame: number) => {
      if (Number.isFinite(planned) && frame !== planned) planDir = frame > planned ? 1 : -1; // the scroll direction gets its frames first
      planned = frame;
      if (worker) {
        // the worker's lists: decode = the frame, the decode window around it (direction first), every stop's held frame; fetch = the
        // rest of the prefetch window. Only what the page does not hold decoded.
        const seen = new Set<string>();
        const decodeL: string[] = [], fetchL: string[] = [];
        const want = (f: number, list: string[]) => { if (f < 1 || f > VILLA_FRAMES.total) return; const u = urlFor(f); if (seen.has(u)) return; seen.add(u); if (!bitmaps.has(u)) list.push(u); };
        // 12.12.: the phone at rest asks for the sharp file of the frame it stands on, before everything else
        const su = !moving() ? sharpUrl(frame) : null;
        if (su && !bitmaps.has(su)) { seen.add(su); decodeL.push(su); }
        want(frame, decodeL);
        if (!stills) for (let d = 1; d <= VILLA_BUDGET.decodeWindow / 2; d++) { want(frame + d * planDir, decodeL); want(frame - d * planDir, decodeL); }
        for (const s of VILLA_STOPS) want(s.held[0], decodeL);
        if (!stills) for (let d = VILLA_BUDGET.decodeWindow / 2 + 1; d <= VILLA_BUDGET.prefetch; d++) { want(frame + d * planDir, fetchL); want(frame - d * planDir, fetchL); }
        worker.postMessage({ type: "plan", decode: decodeL, fetch: fetchL, inFlight: VILLA_BUDGET.inFlight });
        return;
      }
      queue.length = 0;
      const seen = new Set<number>();
      const push = (f: number) => { if (f >= 1 && f <= VILLA_FRAMES.total && !seen.has(f)) { seen.add(f); queue.push(f); } };
      push(frame);
      for (const s of VILLA_STOPS) push(s.held[0]);
      if (!stills) for (let d = 1; d <= VILLA_BUDGET.prefetch; d++) { push(frame + d * planDir); push(frame - d * planDir); }
      pump();
    };
    // the decode window: drop bitmaps whose frames are farther than the window (held frames of the stops stay — they are the fallback);
    // their blobs stay, so coming back decodes again without a request
    const trim = (frame: number) => {
      if (VILLA_SOURCE.placeholder) return; // nine files in total
      const keep = new Set<string>(VILLA_STOPS.map((s) => urlFor(s.held[0])));
      for (let f = frame - VILLA_BUDGET.decodeWindow / 2; f <= frame + VILLA_BUDGET.decodeWindow / 2; f++) if (f >= 1 && f <= VILLA_FRAMES.total) keep.add(urlFor(f));
      const su = sharpUrl(frame); if (su) keep.add(su); // 12.12.: the sharp file of the frame at rest stays; older sharp files go with the window
      // the last drawn bitmap stays (11.12.: it is what the canvas holds while the next frame is not there yet — never the ground)
      bitmaps.forEach((bm, url) => { if (!keep.has(url) && bm !== lastBm) { bm.close(); bitmaps.delete(url); } });
      if (worker) return; // the worker decodes the window from the plan
      // and decode what is in the window already fetched, so a scrub finds its frames ready
      for (let f = frame - VILLA_BUDGET.decodeWindow / 2; f <= frame + VILLA_BUDGET.decodeWindow / 2; f++) { const u = f >= 1 && f <= VILLA_FRAMES.total ? urlFor(f) : ""; if (u && blobs.has(u) && !bitmaps.has(u)) decode(u).then(() => schedule()); }
    };

    // ---------- scroll -> frame ----------
    let spans: Span[] = [];
    const measure = () => {
      const y = window.scrollY;
      const raw: Span[] = [];
      for (const [sel, key, rideKey] of VILLA_MAP) {
        const s = document.querySelector(sel);
        const idx = stopIndex(key);
        if (!s || idx < 0) continue;
        const rideTo = rideKey ? stopIndex(rideKey) : -1;
        const r = s.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue; // an element without a box (display: none on this layout, e.g. .closing-view on the desktop)
        const last = raw[raw.length - 1];
        if (last && last.stop === idx && last.rideTo === undefined && rideTo < 0) last.bottom = r.bottom + y;
        else raw.push({ stop: idx, top: r.top + y, bottom: r.bottom + y, rideTo: rideTo >= 0 ? rideTo : undefined });
      }
      // 08.12. ("air" between the sections): a span reaches to the next section's top, so a scroll gap between two sections belongs to
      // the ride from the first stop to the second — the move happens in the gap, where nothing stands over the picture
      for (let k = 0; k + 1 < raw.length; k++) if (raw[k + 1].top > raw[k].bottom) raw[k].bottom = raw[k + 1].top;
      spans = raw;
      el.setAttribute("data-villa-spans", String(spans.length));
    };
    /** the frame for the scroll position, and the crossfade state for the placeholder/stills modes */
    const frameAt = (): { frame: number; stop: VillaStop; stopIdx: number; next: VillaStop | null; t: number; ride: number } => {
      const y = window.scrollY, h = window.innerHeight;
      const focal = y + h * 0.34; // the reader's eye after a scroll: upper third, under the header (as tour-stage.tsx)
      // where a move has to be finished (viewport y): the focal line — or, with the phone's 4:5 band (VILLA_PHONE "band"), the band's
      // lower edge, so the camera has arrived while the next section's top is still under the picture and the picture stands whole
      const bandBottom = headerPx() / dpr + window.innerWidth * 1.25 + 16;
      const arrive = VILLA_PHONE === "band" && window.innerWidth < 1024 && bandBottom < h * 0.8 ? bandBottom : h * 0.34;
      let i = spans.findIndex((sp) => focal < sp.bottom);
      if (i < 0) i = spans.length - 1;
      const cur = spans[i], nxt = spans[i + 1];
      if (cur.rideTo !== undefined) {
        // a riding span (07.12., the hero): its own scroll distance drives the frames from this stop's first held frame to the target
        // stop's first held frame — the camera moves from the first scrolled pixel, the door and the way in happen inside the hero.
        // The distance ends where the arrival line leaves the span, so the next span takes over exactly at the target's held frame.
        const dist = Math.max(1, cur.bottom - cur.top - arrive);
        let p = clamp01((y - cur.top) / dist);
        if (stills) p = p < 0.5 ? 0 : 1;
        const a = VILLA_STOPS[cur.stop].held[0], b = VILLA_STOPS[cur.rideTo].held[0];
        const frame = Math.max(1, Math.min(VILLA_FRAMES.total, Math.round(a + (b - a) * p)));
        const si = stopOf(frame);
        return { frame, stop: VILLA_STOPS[si], stopIdx: si, next: p < 1 ? VILLA_STOPS[cur.rideTo] : null, t: p, ride: p };
      }
      const stop = VILLA_STOPS[cur.stop];
      const next = nxt ? VILLA_STOPS[nxt.stop] : null;
      // 12.12. (VILLA_SPREAD, the owner's point 2): on phones the move is spread linearly over the whole span — t runs 0 → 1 from the
      // section's top at the arrival line to the next section's top at it; the desktop keeps the end zone with the held frame before it
      const spread = VILLA_SPREAD === "phone" && window.innerWidth < 1024 && !!nxt;
      const zone = nxt ? (spread ? Math.max(1, nxt.top - cur.top) : Math.min(h * 0.7, (cur.bottom - cur.top) * 0.5)) : 0;
      let t = nxt ? clamp01((y + arrive - (nxt.top - zone)) / zone) : 0;
      if (stills) t = t < 0.5 ? 0 : 1;
      // held frame while the section is read; over the zone the ride moves from the stop's last held frame to the next stop's first
      const from = stop.held[1], to = next ? next.held[0] : stop.held[1];
      const frame = next ? Math.round(from + (to - from) * (spread ? t : easeOut(t))) : from;
      return { frame: Math.max(1, Math.min(VILLA_FRAMES.total, frame)), stop, stopIdx: cur.stop, next, t, ride: 1 };
    };

    // ---------- draw ----------
    const fit = (): boolean => {
      const w = Math.ceil(window.innerWidth * dpr), h = Math.ceil(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
      return false;
    };
    // 08.12., the owner's §5 (phones): at the end of the ride the picture settles into a full-width 4:5 picture under the header — the whole
    // pool logo inside (3D: 36–65 % x of the frame; a 4:5 crop of the 16:9 frame shows ~45 % of its width on a 390 px phone) — and the
    // page's ground fills the rest of the window; the closing block stands under the picture in the flow and pushes it up when it reaches
    // it. `band` runs 0 (cover, as everywhere) → 1 (the 4:5 picture) over the pan into the bird's-eye view.
    const GROUND = "#f8f8f9"; // --ivory, the closing section's ground on phones
    const headerPx = () => (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 60) * dpr;
    let lastBand = "";
    // `fx` (08.12., the owner's §3, VILLA_PHONE "band"): the focal point's x in % of the frame — the 4:5 band shows ~45 % of the frame's
    // width, cut around it (50 = centred, as the closing's logo)
    const cover = (bm: ImageBitmap, alpha = 1, band = 0, closingTop = Infinity, fx = 50) => {
      const cw = canvas.width, ch = canvas.height;
      const s0 = Math.max(cw / bm.width, ch / bm.height);
      let s = s0, x = (cw - bm.width * s0) / 2, y = (ch - bm.height * s0) / 2, clip: [number, number] | null = null;
      if (band > 0) {
        const bh = Math.round(cw * 1.25), s1 = Math.max(cw / bm.width, bh / bm.height);
        // 09.12. (RV6 2af7f00 B-5, Audit's order): the band never leaves the header — at the end of the scroll path `.closing` used to push
        // it up under the fixed header (63–88 px of the logo covered at frame 240). Now the band's top stays at the header and `.closing`
        // covers the band from below instead, clipped 16 px above it; the logo (45–55 % of the frame's height) stays whole at every stop.
        const top = headerPx();
        const visible = Math.max(0, Math.min(bh, closingTop * dpr - 16 * dpr - top));
        // landscape frames: the band shows ~45 % of the frame's width, cut around the stop's focal x. Portrait frames (10.12., 3D's
        // set 9:16): the frame fills the band's width, the band shows 70 % of its height, cut around VILLA_PORTRAIT_FY (50 = the middle)
        const x1 = Math.min(0, Math.max(cw - bm.width * s1, cw / 2 - (fx / 100) * bm.width * s1));
        const y1 = bm.height > bm.width ? top + Math.min(0, Math.max(bh - bm.height * s1, bh / 2 - (VILLA_PORTRAIT_FY / 100) * bm.height * s1)) : top + (bh - bm.height * s1) / 2;
        const e = easeOut(band);
        s = s0 + (s1 - s0) * e; x += (x1 - x) * e; y += (y1 - y) * e;
        ctx.fillStyle = GROUND; ctx.fillRect(0, 0, cw, ch);
        if (band >= 1) clip = [top, visible];
      }
      if (clip) { ctx.save(); ctx.beginPath(); ctx.rect(0, clip[0], cw, clip[1]); ctx.clip(); }
      ctx.globalAlpha = alpha;
      ctx.drawImage(bm, x, y, bm.width * s, bm.height * s);
      ctx.globalAlpha = 1;
      if (clip) ctx.restore();
      // for the probes: where the frame is drawn, in CSS px (x, y, w, h), while the band is on
      const b = band > 0 ? `${Math.round(x / dpr)},${Math.round(y / dpr)},${Math.round((bm.width * s) / dpr)},${Math.round((bm.height * s) / dpr)}` : "";
      if (b !== lastBand) { lastBand = b; if (b) el.setAttribute("data-villa-band", b); else el.removeAttribute("data-villa-band"); el.setAttribute("data-villa-draw", b ? "band" : "cover"); }
    };
    let lastStop = -1, lastDrawn = "", lastHeld: boolean | null = null, lastRide = "";
    // 11.12.: the bitmap on the canvas right now and its frame. A browser that drops the canvas's content (iOS under memory pressure, a tab
    // switch) gets it back at the next wake-up or the 1 s keep-alive; and while the requested frame is not decoded yet the LAST drawn
    // picture stays, never the stop's still, never the ground.
    let lastBm: ImageBitmap | null = null, drawnFrame = -1;
    // 12.12. (the owner's iPhone 11): the canvas is NOT redrawn when neither the bitmap nor the crop changed — on a phone a draw is a
    // full-window backing store (780×1690 px at DPR 2) handed to the compositor on every scroll step; the 1 s keep-alive, a wake-up and a
    // resize still force a draw (`force`), so a dropped canvas comes back as before
    let force = false;
    const heroContent = document.querySelector<HTMLElement>(".hf .hf-content"), heroEdge = document.querySelector<HTMLElement>(".hf .hf-edge");
    // 12.12. (the owner's phone look of 11.12., point 7): the caption on the picture ("Visita en curso · 11:40", outside .hf-content) leaves with the edge
    const heroMark = document.querySelector<HTMLElement>(".hf .hf-mark");
    const paint = () => {
      if (!spans.length) return;
      // `?ride=dpr1`: the backing store at 1 device pixel per CSS pixel while the page moves (a quarter of the pixels at DPR 2), the
      // device's ratio again once the scroll has rested (the settle timer paints once more)
      const wantDpr = dpr1On && moving() ? 1 : baseDpr;
      if (wantDpr !== dpr) dpr = wantDpr;
      if (fit()) force = true;
      const r0 = frameAt();
      const frame = snapHalf(r0.frame), { stop, stopIdx, next, t, ride } = r0;
      curFrame = frame;
      stats.paints++;
      const url = urlFor(frame);
      const bm = ensure(frame);
      // the phone's final picture (see `cover`): 0 everywhere, the pan's progress into the bird's-eye view, 1 while it holds there
      // VILLA_PHONE "band" (08.12., the owner's §3): the band at every stop once the hero's ride has arrived; the crop follows the focal
      // point of the stop (and slides to the next stop's over the move)
      const phone = window.innerWidth < 1024;
      const band = !phone ? 0 : VILLA_PHONE === "band" ? Math.min(1, ride) : stop.key === "bird" ? 1 : next?.key === "bird" ? t : 0;
      const closingTop = band > 0 ? (document.querySelector(".closing")?.getBoundingClientRect().top ?? Infinity) : Infinity;
      const fx0 = stop.focal?.[0] ?? 50, fx1 = next?.focal?.[0] ?? fx0;
      const fx = VILLA_PHONE === "band" && band > 0 ? Math.round(fx0 + (fx1 - fx0) * easeOut(t)) : 50;
      const drawKey = band > 0 ? `${url}|b${band.toFixed(3)}|${Math.round(closingTop)}|${fx}` : url;
      // placeholder mode: a move between two stops is a crossfade of their two stills; film mode: the frame itself
      if (VILLA_SOURCE.placeholder && next && t > 0 && t < 1) {
        const a = ensure(stop.held[1]), b = ensure(next.held[0]);
        if (a) cover(a);
        if (b) cover(b, easeOut(t));
        else if (!a && bm) cover(bm);
        lastDrawn = `${url}|${t.toFixed(2)}`;
      } else {
        // the requested frame, or — not decoded yet — the last drawn picture, or (first paint only) the nearest held frame that is there
        // 12.12.: at rest the phone draws the sharp file of the frame when it is there (asked for by `plan`), otherwise the small one
        const sharp = bm && !moving() ? sharpUrl(frame) : null;
        const sbm = sharp ? bitmaps.get(sharp) ?? null : null;
        const use = sbm ?? bm ?? lastBm ?? bitmaps.get(urlFor(stop.held[0])) ?? bitmaps.get(urlFor(VILLA_STOPS[0].held[0])) ?? null;
        if (!bm && !VILLA_SOURCE.placeholder) { stats.miss++; stats.missTotal++; }
        if (use) {
          if (force || use !== lastBm || drawKey !== lastDrawn) {
            const d0 = probeOn ? performance.now() : 0;
            cover(use, 1, band, closingTop, fx);
            if (probeOn) { const d = performance.now() - d0; stats.draws++; stats.drawMs += d; stats.drawMax = Math.max(stats.drawMax, d); }
          }
          if (use !== lastBm) { lastBm = use; drawnFrame = bm ? frame : use === bitmaps.get(urlFor(stop.held[0])) ? stop.held[0] : VILLA_STOPS[0].held[0]; }
          lastDrawn = drawKey;
          el.setAttribute("data-villa-drawn", String(drawnFrame));
          el.setAttribute("data-villa-sharp", sbm ? "yes" : "no");
          if (probeOn) { const u = sbm ? sharp! : bm ? url : ""; stats.file = `${u.replace(/^.*\/media\/villa(-m)?\//, "").replace(".webp", "")} ${use.width}×${use.height}`; stats.bytes = bytesOf.get(u) ?? 0; }
        }
        force = false;
      }
      el.setAttribute("data-villa-frame", String(frame));
      el.setAttribute("data-villa-t", t.toFixed(2));
      // 07.12.: the hero's ride progress (0 at rest, 1 arrived at the hall) as a CSS variable — the hero's words and buttons fade on it
      const rideStr = ride.toFixed(3);
      // 11.12. (trace, evidence/villa_fluss_1211/): set on <html>, every step of the hero ride re-resolved the style of the WHOLE document
      // (UpdateLayoutTree 1.874 s over 42 steps at 4× CPU, 93 ms per step); set on the two subtrees that read it — the stage (the veil)
      // and the hero section (.hf-content, .hf-edge) — the same ride costs 31 ms per step
      // 11.12. second step (Audit's point 3): the hero's words and edge get their opacity/transform directly (two elements), no variable in
      // the hero subtree at all — the same values as the CSS rules under [data-villa] (.hf-content, .hf-edge), which stay as the no-JS state
      if (rideStr !== lastRide) {
        lastRide = rideStr; el.setAttribute("data-villa-ride", ride.toFixed(2)); el.style.setProperty("--villa-ride", rideStr);
        if (heroContent) { heroContent.style.opacity = String(clamp01(1 - ride * 1.8)); heroContent.style.transform = `translateY(${(-28 * ride).toFixed(1)}px)`; }
        if (heroEdge) heroEdge.style.opacity = String(clamp01(1 - ride * 3));
        if (heroMark) heroMark.style.opacity = String(clamp01(1 - ride * 3));
      }
      // 07.12.: "held" = the ride stands at a stop (its held frame, or the next stop's first frame already reached); between the two the
      // ride moves. Written for the probes (the rail that read it is gone since 08.12.).
      const held = t <= 0 || t >= 1;
      if (held !== lastHeld) {
        lastHeld = held;
        el.setAttribute("data-villa-held", held ? "yes" : "no");
        window.dispatchEvent(new CustomEvent("villa-held", { detail: { held } }));
      }
      // a new stop, or a scrub that moved a third of the prefetch window: plan the loads around the new frame and trim the decoded set
      if (stopIdx !== lastStop || Math.abs(frame - planned) > VILLA_BUDGET.prefetch / 3) {
        if (stopIdx !== lastStop) {
          lastStop = stopIdx;
          el.setAttribute("data-villa-stop", stop.key);
          window.dispatchEvent(new CustomEvent("villa-stop", { detail: { stop: stop.key, index: stopIdx, frame } }));
        }
        plan(frame);
        trim(frame);
      }
    };
    let raf = 0;
    const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
    const onResize = () => { measure(); schedule(); };

    // first paint: the first stop's held frame at the viewport width, then the plan (with the worker the plan itself brings the frame)
    measure();
    if (worker) { plan(frameAt().frame); schedule(); }
    else { load(VILLA_STOPS[0].held[0]).then(() => { measure(); paint(); plan(frameAt().frame); }); schedule(); }
    const t1 = setTimeout(onResize, 600), t2 = setTimeout(onResize, 2000);
    const ro = new ResizeObserver(onResize); ro.observe(document.body);
    // 12.12.: the scroll stamps `lastScrollAt` (the phone's small/sharp choice) and, once it has rested, re-plans so the sharp frame is asked for
    let settle = 0;
    const onScroll = () => {
      lastScrollAt = performance.now();
      schedule();
      if (portrait() || dpr1On) { window.clearTimeout(settle); settle = window.setTimeout(() => { plan(curFrame); schedule(); }, 240); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // 11.12.: the canvas is painted again when the page comes back into view, after a back/forward return, on focus, and once a second
    // while visible — a dropped canvas never stays empty (12.12.: these are the forced draws, every other paint draws only on a change)
    const wake = () => { force = true; schedule(); };
    document.addEventListener("visibilitychange", wake); window.addEventListener("pageshow", wake); window.addEventListener("focus", wake);
    const keep = setInterval(() => { if (document.visibilityState === "visible") wake(); }, 1000);
    // a failing frame set falls back to the stills (the held frames) for the rest of the visit
    const onFail = () => { if (failed.size >= 3 && !stills) { stills = true; setMode(); } };
    const fo = new MutationObserver(onFail); fo.observe(el, { attributes: true, attributeFilter: ["data-villa-failed"] });
    return () => {
      clearTimeout(t1); clearTimeout(t2); clearInterval(keep); window.clearTimeout(settle); ro.disconnect(); fo.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", wake); window.removeEventListener("pageshow", wake); window.removeEventListener("focus", wake);
      if (raf) cancelAnimationFrame(raf);
      if (hudRaf) cancelAnimationFrame(hudRaf); if (hudTimer) window.clearInterval(hudTimer); hud?.remove();
      worker?.terminate();
      bitmaps.forEach((bm) => bm.close());
    };
  }, []);

  return (
    <div ref={root} className="villa" data-villa-stage aria-hidden="true">
      <canvas ref={canvasRef} className="villa-canvas" />
      <div className="villa-veil" />
    </div>
  );
}
