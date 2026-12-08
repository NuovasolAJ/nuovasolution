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
import type { Locale } from "@/lib/i18n/config";

export type VillaStop = {
  key: string;
  /** the first and last held (still) frame, 1-based, from 3D's table */
  held: [number, number];
  /** the last frame that still belongs to this stop (the move to the next stop ends here) */
  last: number;
  /** a card of the rail stands here (variant C): the agency task's key (lib/content/agency-tasks.ts) */
  card?: string;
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
};

/**
 * The nine held stops in ride order. The rail's four cards (the owner: C) stand at hall, room, balcony, pool — the draft's §1 table.
 * Which agency task stands at which stop is this table's business: the hall gets "Atiende por ti" (the enquiry arrives), the bedroom
 * "Cada mañana, el día claro", the pool "Reactiva tus contactos"; the balcony's card is the team-roles card the draft names, which has
 * no card on the site yet (Copy chooses its text and product view) — until then "Gana nuevos clientes" stands there as the WORKING
 * stand-in, marked. 3D's table says the left third is quiet only at stairs, gallery, room and pool — NOT at front, door, hall, balcony
 * and bird; the rail's side is one CSS variable (`--vr-side`), the owner decides on the real frames.
 */
export const VILLA_STOPS: VillaStop[] = [
  { key: "front", held: [1, 8], last: 21, focal: [55, 60], leftQuiet: false, placeholder: "/media/tour/s1-entrance" },
  { key: "door", held: [22, 28], last: 41, focal: [48, 45], leftQuiet: false, placeholder: "/media/tour/s2-door" },
  { key: "hall", held: [62, 68], last: 81, card: "atender", focal: [82, 65], leftQuiet: false, placeholder: "/media/tour/s3-hall" },
  { key: "stairs", held: [82, 88], last: 101, focal: [70, 60], leftQuiet: true, placeholder: "/media/tour/s5-stairs" },
  { key: "gallery", held: [102, 108], last: 121, focal: [65, 45], leftQuiet: true, placeholder: "/media/tour/s6-upper" },
  { key: "room", held: [122, 128], last: 141, card: "dia", focal: [52, 45], leftQuiet: true, placeholder: "/media/tour/s4-rooms" },
  { key: "balcony", held: [162, 168], last: 181, card: "captar", focal: [42, 68], leftQuiet: false, placeholder: "/media/tour/s7-balcony" },
  { key: "pool", held: [182, 188], last: 201, card: "reactivar", focal: [48, 60], leftQuiet: true, placeholder: "/media/tour/s8-pool" },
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
  [".closing", "bird"],
];

/** The rail shows from the first card stop to the last one and leaves in the pan (the owner's C: appears at the hall, leaves in the pan). */
/**
 * The rail's span (first and last card stop) and its variant, 07.12. — the owner saw the ride: "this window is open the whole time
 * and covers a lot". `mode`: "c" = as built on 389d929 (400 px, the last card stays open between stops); "a" = 280 px wide and, between
 * two stops, folded to the four heads; "b" = shown only while the ride holds at a stop, hidden between; "ab" = both (Audit's
 * recommendation to the owner; the owner decides on the before/after pictures). Phones keep the sheet in every mode.
 *
 * 08.12. (the owner, after the A+B pictures: "the card still covers headings, demonstrations and even the plans table"): "d" = NO fixed
 * panel at all — a compact chip IN the page flow at the end of the air gap before its stop's first section (components/home/villa-chip.tsx),
 * visible only while the ride holds, the card opens on request in the flow; "none" = no card and no chip, the sections alone tell it. The
 * villa page writes the mode on its root (`data-rail-mode`), the CSS shows the rail or the chips from that one attribute.
 */
export const VILLA_RAIL = { from: "hall", to: "pool", mode: "d" } as const satisfies { from: string; to: string; mode: "c" | "a" | "b" | "ab" | "d" | "none" };

/** The chip's toggle (variant D). WORKING TEXTS for Copy — "Ver menos"/"See less" is Copy's control wording from home-1103.ts, "Ver más"/"See more" its first state. */
export const VILLA_CHIP_WORDS: { more: Record<Locale, string>; less: Record<Locale, string> } = {
  more: { es: "Ver más", en: "See more" }, // WORKING
  less: { es: "Ver menos", en: "See less" }, // home-1103.ts compare.less (WORKING, Copy)
};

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

/** The engine's budget (draft §2): decoded bitmaps kept around the current frame, files prefetched to each side of it, parallel loads. */
export const VILLA_BUDGET = { decodeWindow: 32, prefetch: 48, inFlight: 6, maxDpr: 2 } as const;

export const stopIndex = (key: string) => VILLA_STOPS.findIndex((s) => s.key === key);
