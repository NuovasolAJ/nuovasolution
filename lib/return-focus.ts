/**
 * Back after an in-page detail button (RV6, 27.11.): the focus returns to the button the visitor came from and brings it into view, so the
 * keyboard and the screen reader continue where the eye is. The view's state is NOT undone (the opened area stays open, the demonstration
 * stays on its channel) — Back restores the address and the position, as after a native fragment jump.
 *
 * Why not a fixed delay: the browser restores its saved scroll position AFTER popstate, and a focus scroll before that is overridden; on a
 * slow phone the restoration can take longer than any number chosen here. So the focus is asserted twice — two frames after popstate, and
 * once more when the scroll the restoration causes has settled (no scroll event for a few frames) — and gives up after 1.5 s.
 *
 * One listener, the LATEST activation wins: card 2 then card 3 then Back returns the focus to card 3's button (the one the visitor came
 * from), never to card 2's; a second Back is a plain restoration with no focus move.
 */
let pending: HTMLElement | null = null;
let armed = false;
const VISITOR = ["pointerdown", "touchstart", "wheel", "keydown"] as const;

export function returnFocusOnBack(trigger: HTMLElement) {
  pending = trigger;
  if (armed) return;
  armed = true;
  window.addEventListener("popstate", () => {
    armed = false;
    const t = pending;
    pending = null;
    if (!t || !t.isConnected) return;
    let off = false;
    const bring = () => { if (off) return; if (document.activeElement !== t) t.focus(); else t.scrollIntoView({ block: "nearest" }); };
    requestAnimationFrame(() => requestAnimationFrame(bring));
    let settle = 0;
    const stop = () => { off = true; window.removeEventListener("scroll", onScroll); window.clearTimeout(settle); for (const ev of VISITOR) window.removeEventListener(ev, stop); };
    const onScroll = () => { if (off) return; window.clearTimeout(settle); settle = window.setTimeout(() => { const run = !off; stop(); if (run) bring(); }, 100); };
    window.addEventListener("scroll", onScroll, { passive: true });
    // the first sign of the visitor — a touch, a wheel, a pointer, a key — ends the correction at once, so it only ever corrects the browser's
    // own restoration and never pulls the page back from a scroll the visitor started (RV6, 27.11.)
    for (const ev of VISITOR) window.addEventListener(ev, stop, { passive: true, once: true });
    window.setTimeout(stop, 1500);
  }, { once: true });
}
