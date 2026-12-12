/**
 * The villa scroll ride — the one table the stage and the rail read (the owner's decisions of 04.12. via Audit: variant C on Way 1;
 * docs/website_redesign/REDESIGN_TO_AUDIT_1204_VILLA_SCROLL_ENTWURF_v1.md §6, §7).
 *
 * Stops: 3D's halt table `nuova-3d/docs/villa/halt_tabelle_desktop.csv` (06.12. 21:07, 3D's commit 6f6b41c, all nine rows with focal
 * point and "left third quiet"). Frames 1–240, 1920 × 1080; at every stop the first ~7 frames stand still (held), the rest
 * of its range moves to the next stop; the three "durchgang" rows of the CSV are the moving ranges between two stops and need no row
 * here — the engine passes through them on the way from one held frame to the next.
 *
 * FRAMES (07.12.): `public/media/villa/{960,1366,1920}/f-NNN.webp`, written by `scripts/villa-frames.mjs` from 3D's desktop set
 * (1920 x 1080 PNG, 16 bit -> 8 bit sRGB, in colour since 07.12. evening — the black-and-white treatment was Redesign's choice and the
 * owner wants natural colours; `--grey` in the script restores it — WebP q78). The pipeline works per frame number and is
 * idempotent, so a re-render replaces only its own frames. `placeholder: true` switches the licensed Rundgang stills back in as stand-ins
 * (the scaffold state of 06.12.); the engine then crossfades between stills where it would scrub frames.
 */
export type VillaStop = {
  key: string;
  /** the first and last held (still) frame, 1-based, from 3D's table */
  held: [number, number];
  /** the last frame that still belongs to this stop (the move to the next stop ends here) */
  last: number;
  /** the portrait crop's centre until the portrait set lands (x %, y % of the desktop frame; 3D's table, null = not delivered yet) */
  focal: [number, number] | null;
  /** 3D: is the left third of the frame quiet during the hold (the rail stands there) — "ja" / "nein" from the table, null = open */
  leftQuiet: boolean | null;
  /** scaffold only: the Rundgang still that stands in for this stop */
  placeholder: string;
};

export const VILLA_FRAMES = { total: 240, width: 1920, height: 1080 } as const;

/** Where the frames come from. `widths` are the derived web sizes (Monday's pipeline); `placeholder` switches the stand-ins on. */
export const VILLA_SOURCE = {
  placeholder: false, // 07.12.: the 240 frames are in public/media/villa (scripts/villa-frames.mjs, 3D's desktop set of 06.12., SHA256 checked)
  widths: [960, 1366, 1920] as const,
  src: (width: number, frame: number) => `/media/villa/${width}/f-${String(frame).padStart(3, "0")}.webp`,
  placeholderWidths: [960, 1280, 1920] as const,
  placeholderSrc: (base: string, width: number) => `${base}-${width}.webp`,
  /** 10.12.: 3D's portrait set (mobile_1080x1920, the same time axis and stop table as the desktop set, portrait cameras; 3D's acceptance
   *  of 10.12. 20:04, SHA256SUMS_mobile_hk.txt) through the same pipeline into `public/media/villa-m/{540,810,1080}/f-NNN.webp`. */
  phone: {
    widths: [540, 810, 1080] as const,
    frame: { width: 1080, height: 1920 } as const,
    src: (width: number, frame: number) => `/media/villa-m/${width}/f-${String(frame).padStart(3, "0")}.webp`,
    /** 12.12.: 3D's adaptive set (scripts/villa-adaptiv.mjs from `mobile_1080x1920_adaptiv/scroll_map.csv`): `map` lists every picture with
     *  its position in the 240 count (`entries: [name, pos240][]`, sorted); the stage draws the picture nearest to the scroll position.
     *  Read only with `?ride=map` until the owner's line; the stop table stays in the 240 count. */
    map: "/media/villa-ma/map.json",
    mapSrc: (width: number, name: string) => `/media/villa-ma/${width}/f-${name}.webp`,
  },
};

/**
 * Which frames the phone draws (10.12.). "portrait" = 3D's portrait set under 1024 px (the hero's cover fills the phone window natively,
 * the 4:5 band at every stop is cut from the portrait frame's height around `VILLA_PORTRAIT_FY`); "landscape" = the state of 09.12.: the
 * desktop frames, the band cut from their width around the stop's focal x. One line, so the owner can compare both from pictures.
 */
export const VILLA_PHONE_SET: "portrait" | "landscape" = "portrait";

/** The 4:5 band's vertical anchor in the portrait frame, in % of its height (50 = the middle; 3D's cameras centre the subject). */
export const VILLA_PORTRAIT_FY = 50;

/**
 * The nine held stops in ride order (3D's table). 08.12., the owner (OWNER_REDESIGN_ENTSCHEIDUNG_0812_v1 §1): NO card over the ride any
 * more — the rail (C), its small variants (A, B) and the flow chips (D) are gone with their `card` keys; the four themes stand once, in
 * the agency-tasks section. `leftQuiet` stays as 3D's reading of the frames (it says where a panel could stand, should one ever return).
 */
export const VILLA_STOPS: VillaStop[] = [
  { key: "front", held: [1, 8], last: 21, focal: [55, 60], leftQuiet: false, placeholder: "/media/tour/s1-entrance" },
  { key: "door", held: [22, 28], last: 41, focal: [48, 45], leftQuiet: false, placeholder: "/media/tour/s2-door" },
  { key: "hall", held: [62, 68], last: 81, focal: [82, 65], leftQuiet: false, placeholder: "/media/tour/s3-hall" },
  { key: "stairs", held: [82, 88], last: 101, focal: [70, 60], leftQuiet: true, placeholder: "/media/tour/s5-stairs" },
  { key: "gallery", held: [102, 108], last: 121, focal: [65, 45], leftQuiet: true, placeholder: "/media/tour/s6-upper" },
  { key: "room", held: [122, 128], last: 141, focal: [52, 45], leftQuiet: true, placeholder: "/media/tour/s4-rooms" },
  { key: "balcony", held: [162, 168], last: 181, focal: [42, 68], leftQuiet: false, placeholder: "/media/tour/s7-balcony" },
  { key: "pool", held: [182, 188], last: 201, focal: [48, 60], leftQuiet: true, placeholder: "/media/tour/s8-pool" },
  // bird: 3D 6f6b41c — the logo lies at 36–65 % x / 45–55 % y, the left third is busy (loungers, lawn, palm): closing words below or right
  { key: "bird", held: [220, 240], last: 240, focal: [50, 50], leftQuiet: false, placeholder: "/media/tour/s8-pool" },
];

/**
 * Way 1: which page section rides over which stop (the same shape as `MAP` in tour-stage.tsx). The held frame stands while the section
 * is read; over the section's last part (today's crossfade zone) the ride moves to the next stop's first held frame, passing the
 * in-between frames. Consecutive sections on the same stop merge into one span.
 */
export const VILLA_MAP: [string, string, string?][] = [
  // 07.12. evening (the owner: "the door opens too late — from the first scroll the camera should go in, the door open early, headline
  // and buttons fade"): the hero RIDES from the front to the hall — frames 1..62 (front, door, the way in) run over the hero's own
  // scroll distance, the third field names the stop the ride arrives at. The page sections after it hold at the hall. Works with the
  // frames as delivered and with 3D's re-render (door already opening in 11–27): the mapping is scroll → frame number only.
  [".hf", "front", "hall"],
  ["#pain", "hall"],
  ["#demo", "hall"],
  [".flow", "hall"],
  ["#functions", "stairs"],
  ["#strengths", "gallery"],
  ["#report", "room"],
  ["#model-3d", "balcony"],
  ["#plans", "pool"],
  ["#start", "pool"],
  ["#faq", "pool"],
  // 08.12. (the owner's §5): on phones an empty spacer before the closing block carries the pan to the bird's-eye view, so the final
  // picture stands free (the logo whole, in a full-width 4:5 picture) before the words and the button arrive under it; the spacer is
  // display: none on the desktop (the stage skips an element without a box) and the closing block itself carries the stop as before
  [".closing-view", "bird"],
  [".closing", "bird"],
];

/**
 * The closing block on the final picture (the owner, 07.12.: "the dark offer card must disappear completely"). Two proposals, the owner
 * chooses from pictures: "glass" = a light translucent panel over the whole width (hides the pool logo), "glass-right" = the same glass,
 * narrow and on the right so the logo stays free (Redesign's recommendation), "none" = words and buttons directly on the picture with a
 * soft white halo, right of the pool logo (3D: the logo lies at 36–65 % x). "dark" = today's panel. Read by app/[locale]/villa/page.tsx
 * as `data-closing`; CSS in globals.css.
 */
export const VILLA_CLOSING: "dark" | "glass" | "glass-right" | "none" = "glass-right";

/**
 * "Air" between the sections (08.12., the owner: the villa should stay as free as possible during the ride). With "on", every section
 * after the hero gets a scroll gap before it (42vh desktop / 36vh phone) in which no panel stands over the picture; the stage extends each
 * span to the next section's top, so the move between two stops happens IN the gap — the villa is fully visible while the camera moves,
 * and the panel arrives with the held frame. "off" = the sections follow each other as on the home. Read as `data-air` on the villa page.
 */
export const VILLA_AIR: "on" | "off" = "on";

/**
 * The phone's picture (08.12., the owner's §3: "test first with full-width 4:5 picture areas" before 3D renders a portrait camera).
 * "cover" = today's crop: the 16:9 frame fills the whole phone window, so a 390 px phone sees ~20 % of the frame's width behind the
 * sections. "band" = at every stop the frame stands as a full-width 4:5 picture under the header (the band of the closing, now for the
 * whole ride), cropped around the stop's focal point (3D's table), the page's ground below it; the sections scroll over it as before.
 * The hero keeps the cover while its ride runs (the words stand on the dark veil) and the band settles in as the ride arrives.
 * Desktop unaffected. Read by villa-stage.tsx; the owner chooses from pictures.
 */
export const VILLA_PHONE: "cover" | "band" = "band";

/**
 * 12.12. (the owner's phone look of 11.12., point 2 — "text, then scroll scroll scroll, then something comes"; RV6's count on ef8367c at
 * 390×844: the drawn picture stood still over 1 800–4 500 px per section, e.g. 3 100 px at the hall over #pain, #demo and .flow):
 * "phone" = on phones the move from a stop's held frame to the next stop's first held frame is spread linearly over the WHOLE span
 * (section + gap) instead of running in the end zone only — the camera creeps while the section is read, one frame step every
 * ~140–320 px of scroll, and no still stretch is longer than one step. "off" = the held frame stands while the section is read and the
 * move runs in the end zone (the 07.12. design, unchanged on the desktop). Read by villa-stage.tsx (`frameAt`).
 */
export const VILLA_SPREAD: "off" | "phone" = "phone";

/** The engine's budget (draft §2): decoded bitmaps kept around the current frame, files prefetched to each side of it, parallel loads. */
// 12.12. (the owner's iPhone 11, "voll laggy"; Audit's attempt list): decode window 32 → 16 — half the decoded bitmaps held around the frame
// (an 810×1440 bitmap is ~4.7 MB; 32 of them plus the nine held frames were ~190 MB on a phone that drops canvases under memory pressure)
export const VILLA_BUDGET = { decodeWindow: 16, prefetch: 48, inFlight: 6, maxDpr: 2 } as const;

export const stopIndex = (key: string) => VILLA_STOPS.findIndex((s) => s.key === key);
