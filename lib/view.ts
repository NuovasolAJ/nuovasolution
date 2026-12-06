import { headers } from "next/headers";
import { integrationMode } from "@/lib/contracts/mode";
import { DISPLAY_DEFAULT, type PreviewSwitches } from "@/lib/view-query";

export { switchQuery, type DisplayFace, type Palette, type PreviewSwitches } from "@/lib/view-query";

/**
 * The preview switches of the owner's verdict of 06.11.2026, resolved once per request on the server. The middleware
 * (middleware.ts) reads them from the search parameters (`?display=fraunces`), remembers them in cookies so they hold across the
 * site's links, and hands the result to the request as headers; every page and the layout read those headers here. On a live build
 * nothing can be switched and nothing is read (the pages stay static): the display face is Inter. The palette switch left on 13.11.2026
 * (the owner chose D, now the one accent in globals.css); the view switch left on 23.11.2026 (the owner's brief: only the finished product).
 */
/* the display face's default is the one line DISPLAY_DEFAULT in lib/view-query.ts (the owner, 16.11. 14:00: Inter everywhere) */
export function resolveSwitches(): PreviewSwitches {
  const live = integrationMode() === "live";
  if (live) return { display: DISPLAY_DEFAULT, live };
  const h = headers();
  const d = h.get("x-nuova-display");
  return {
    display: d === "fraunces" ? "fraunces" : d === "inter" ? "inter" : DISPLAY_DEFAULT,
    live,
  };
}
