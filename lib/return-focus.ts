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
/** The correction in flight, if any: a new activation ends it (Back, then the other button tapped — the new button's own jump must win). */
let cancelActive: (() => void) | null = null;
const VISITOR = ["pointerdown", "touchmove", "wheel", "keydown"] as const;

export function returnFocusOnBack(trigger: HTMLElement) {
  cancelActive?.();
  pending = trigger;
  if (armed) return;
  armed = true;
  window.addEventListener("popstate", () => {
    armed = false;
    const t = pending;
    pending = null;
    if (!t || !t.isConnected) return;
    // whose focus is it (RV6, 27.11.): the element holding the focus at popstate is the one our own jump placed it on (the channel's tab, the
    // area's heading) — nothing can have intervened yet. The correction moves the focus only while it still sits there, on the body or on the
    // button itself; anything else means the visitor claimed it (a tap, a click, Tab, a screen-reader gesture), and then nothing is corrected
    const held = document.activeElement;
    const ours = () => { const a = document.activeElement; return a === null || a === held || a === document.body || a === t; };
    // two flags, kept apart: `off` = the visitor took over, and only that cancels a correction; the teardown of the listeners and timers never
    // sets it, so the correction after the restoration's scroll still runs before the listeners go
    let off = false;
    const bring = () => { if (off) return; if (!ours()) { abort(); return; } if (document.activeElement !== t) t.focus(); else t.scrollIntoView({ block: "nearest" }); };
    requestAnimationFrame(() => requestAnimationFrame(bring));
    let settle = 0;
    const teardown = () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(settle); for (const ev of VISITOR) window.removeEventListener(ev, onVisitor); if (cancelActive === abort) cancelActive = null; };
    const abort = () => { off = true; teardown(); };
    cancelActive = abort;
    // a pointer counts only when it is a mouse: on a phone a tap, and on Android the back gesture itself, deliver pointer events around the
    // traverse — there the sign of the visitor is a touch that MOVES (touchmove), a wheel, or a key
    const onVisitor = (e: Event) => { if (e.type === "pointerdown" && (e as PointerEvent).pointerType !== "mouse") return; abort(); };
    const onScroll = () => { if (off) return; window.clearTimeout(settle); settle = window.setTimeout(() => { teardown(); bring(); }, 100); };
    window.addEventListener("scroll", onScroll, { passive: true });
    // the first sign of the visitor — a moving touch, a wheel, a mouse button, a key — ends the correction at once, so it only ever corrects
    // the browser's own restoration and never pulls the page back from a scroll the visitor started, nor takes a focus he placed himself
    for (const ev of VISITOR) window.addEventListener(ev, onVisitor, { passive: true });
    window.setTimeout(teardown, 1500);
  }, { once: true });
}
