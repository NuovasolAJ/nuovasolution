"use client";

import { LazyMotion, MotionConfig, domAnimation, m, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode, type ElementType } from "react";
import { cn } from "@/lib/utils";

/**
 * 12.12. (found while rendering the Con/Sin stills, Audit's point 2 of 14:2x): with the system setting "reduce motion" on, framer-motion's
 * `useReducedMotion()` answered `true` in the FIRST client render while the server had rendered with `false` — `initial={reduce ? false :
 * {opacity: 0}}` then differed between the HTML and the client (React 418/423/425), React re-rendered the whole root and `<html>` lost
 * the class `js` the inline script had set, so every `html:not(.js)` fallback showed (both closing sentences of the compare block at
 * once). This hook answers `false` in the first render on both sides and the real value after mount; a change of the setting is
 * followed. Every component of the page reads it instead of framer-motion's hook.
 */
export function useReduce(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/**
 * The one animation provider of the home page (research 1103 §3: Motion's React API through the `framer-motion` package the
 * repo already ships; features loaded lazily, reduced motion honoured by `MotionConfig`). Every animated piece below the hero
 * uses `m` so one bundle serves the page.
 */
export function Motion({ children }: { children: ReactNode }) {
  // 12.12.: the `js` class is set again after mount — should a hydration ever fail again, the no-JS fallbacks do not stay on
  useEffect(() => { document.documentElement.classList.add("js"); }, []);
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

/**
 * A block that rises into place once, when it enters the window (owner review 02.11. §8: small position changes and clear state
 * changes instead of transparent fades only). Content is in the document and readable from the first paint: the block starts at
 * 0 opacity only when JavaScript runs and reduced motion is off; the `html:not(.js)` rule in globals.css keeps it visible otherwise.
 */
export function Rise({ children, className, delay = 0, as = "div", y = 18, once = true, amount = 0.12, ...rest }: { children: ReactNode; className?: string; delay?: number; as?: ElementType; y?: number; once?: boolean; amount?: number } & Record<string, unknown>) {
  const reduce = useReduce();
  const Tag = m[as as keyof typeof m] as typeof m.div;
  return (
    <Tag
      className={cn("mrise", className)}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1], delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Tells a child whether its box is in view (once), for animations that run on their own timers. */
export function useSeen(amount = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount });
  return { ref, seen };
}
