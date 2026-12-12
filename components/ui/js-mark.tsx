"use client";

import { useEffect } from "react";

/**
 * 12.12.: the inline script in the layout's <head> marks JavaScript with `html.js` before the first paint (the `html:not(.js)` fallbacks
 * in globals.css hang on it). Should React ever re-render the root from scratch (a failed hydration — seen with "reduce motion" on,
 * see components/ui/motion.tsx useReduce), `<html className>` loses that class; this sets it again after mount, on every route.
 */
export function JsMark() {
  useEffect(() => { document.documentElement.classList.add("js"); }, []);
  return null;
}
