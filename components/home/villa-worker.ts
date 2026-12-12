/**
 * The villa ride's loader (11.12.): fetching and decoding happen HERE, off the page's thread. The stage (villa-stage.tsx) sends a plan —
 * the frame files it wants decoded, in priority order, and the files it wants fetched ahead — and receives finished `ImageBitmap`s
 * (transferred, no copy). The compressed files stay in this worker for the visit; a bitmap the stage has dropped is decoded again from
 * its file when the stage asks again, never fetched again. A new plan replaces the lists; a decode already running finishes and is
 * still delivered (the stage keeps or closes it).
 *
 * Measured reason (11.12., docs/website_redesign/evidence/villa_fluss_1211/): on the page's thread one 810×1440 WebP took 106 ms to decode
 * with a 4× throttled CPU (p90 288 ms) and the hero ride ran at 7–10 steps per second; the draw itself costs 0.0 ms.
 */
type Plan = { type: "plan"; decode: string[]; fetch: string[]; inFlight: number };

const blobs = new Map<string, Blob>();
const loading = new Map<string, Promise<Blob | null>>();
const failed = new Set<string>();
let decodeList: string[] = [];
let fetchList: string[] = [];
let maxInFlight = 6;
let inFlight = 0;

const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);

const load = (url: string): Promise<Blob | null> => {
  const have = blobs.get(url);
  if (have) return Promise.resolve(have);
  if (failed.has(url)) return Promise.resolve(null);
  const pending = loading.get(url);
  if (pending) return pending;
  inFlight++;
  const p = fetch(url, { cache: "force-cache" })
    .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
    .then((b) => { blobs.set(url, b); return b; })
    .catch(() => { failed.add(url); post({ type: "failed", url }); return null; })
    .finally(() => { inFlight--; loading.delete(url); pump(); });
  loading.set(url, p);
  return p;
};

/** decode the live list in order, `DECODERS` at a time (one at a time could not keep up with a fast scrub, measured 11.12.) */
const DECODERS = 3;
let decoders = 0;
const decodeOne = async () => {
  if (decoders >= DECODERS) return;
  decoders++;
  try {
    while (decodeList.length) {
      const url = decodeList.shift()!;
      const b = await load(url);
      if (!b) continue;
      try {
        const t0 = performance.now();
        const bm = await createImageBitmap(b);
        // 12.12. (`?ride=probe`): the decode time and the file size travel with the bitmap, the stage's on-device readout shows them
        post({ type: "bitmap", url, bitmap: bm, ms: performance.now() - t0, bytes: b.size }, [bm]);
      } catch {
        failed.add(url);
        post({ type: "failed", url });
      }
    }
  } finally {
    decoders--;
  }
};
const decodeNext = () => { for (let i = decoders; i < DECODERS && decodeList.length > i; i++) void decodeOne(); };

/** keep the fetch-ahead list moving within the in-flight budget */
const pump = () => {
  while (inFlight < maxInFlight && fetchList.length) {
    const url = fetchList.shift()!;
    if (!blobs.has(url) && !loading.has(url) && !failed.has(url)) void load(url);
  }
};

self.onmessage = (e: MessageEvent<Plan>) => {
  const m = e.data;
  if (m.type === "plan") {
    maxInFlight = m.inFlight;
    decodeList = m.decode.filter((u) => !failed.has(u));
    fetchList = m.fetch.filter((u) => !blobs.has(u) && !failed.has(u));
    decodeNext();
    pump();
  }
};

post({ type: "ready" });
