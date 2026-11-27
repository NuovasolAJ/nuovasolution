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

export function returnFocusOnBack(trigger: HTMLElement) {
  pending = trigger;
  if (armed) return;
  armed = true;
  window.addEventListener("popstate", () => {
    armed = false;
    const t = pending;
    pending = null;
    if (!t || !t.isConnected) return;
    const bring = () => { if (document.activeElement !== t) t.focus(); else t.scrollIntoView({ block: "nearest" }); };
    requestAnimationFrame(() => requestAnimationFrame(bring));
    let settle = 0;
    const stop = () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(settle); };
    const onScroll = () => { window.clearTimeout(settle); settle = window.setTimeout(() => { stop(); bring(); }, 100); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.setTimeout(stop, 1500);
  }, { once: true });
}
