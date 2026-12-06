"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { PreviewSwitches } from "@/lib/view-query";
import { cn } from "@/lib/utils";

/**
 * The preview's switches (the owner's verdict of 06.11.2026) as plain links that set the page's search parameters; the middleware
 * remembers them in cookies (so they hold on every link of the site) and the server reads them (lib/view.ts). Rendered only on preview
 * builds, never on a live build. The notice line itself is the preview band's (Copy §14). The view group (target / public) left on
 * 23.11.2026 (the owner's brief — no gate, every build shows the finished product) and the palette group on 13.11.2026; the headline
 * face (Inter / Fraunces) is the one switch left.
 */
const WORDS = {
  es: { display: "Titulares", inter: "Inter", fraunces: "Fraunces", hint: "Solo en la vista previa" },
  en: { display: "Headlines", inter: "Inter", fraunces: "Fraunces", hint: "Preview only" },
};

export function PreviewSwitch({ locale, switches }: { locale: Locale; switches: PreviewSwitches }) {
  const w = WORDS[locale];
  const pathname = usePathname();
  // every link names its value outright (the middleware turns it into the cookie), so a choice can also be undone
  const link = (display: PreviewSwitches["display"]) => `${pathname}?display=${display}`;
  const Opt = ({ on, href, label, name }: { on: boolean; href: string; label: string; name: string }) => (
    <a href={href} className={cn("pv-opt", on && "is-on")} aria-current={on ? "true" : undefined} data-preview-switch={name}>{label}</a>
  );

  // H2 (09.11.): on a narrow window the row folds behind one small button, so the first screen is the page's own
  const [open, setOpen] = useState(false);
  return (
    <div className="pv" data-preview-switches data-display={switches.display} data-pv-open={open ? "true" : "false"}>
      <button type="button" className="pv-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)} data-pv-toggle>{w.hint} {open ? "−" : "+"}</button>
      <div className="container-default pv-row">
        <span className="pv-hint">{w.hint}</span>
        <span className="pv-group" role="group" aria-label={w.display}>
          <span className="pv-name">{w.display}</span>
          <Opt on={switches.display === "inter"} href={link("inter")} label={w.inter} name="display-inter" />
          <Opt on={switches.display === "fraunces"} href={link("fraunces")} label={w.fraunces} name="display-fraunces" />
        </span>
      </div>
    </div>
  );
}
