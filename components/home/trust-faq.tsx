import Link from "next/link";
import { CreditCard, Database, FileText, Handshake } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/config";
import { home1103 } from "@/lib/content/home-1103";
import { entryAction } from "@/lib/claims";
import { Accordion } from "@/components/ui/accordion";
import { Rise } from "@/components/ui/motion";
import { Behind } from "./behind";

/**
 * The way in, trust, the short FAQ and the close (Copy 1105 v3 §20 and §13 N-1; the owner's point 14 of 06.11.): "14 días gratis,
 * en 3 pasos" with its line, the small line and the entry action; the trust points, the questions of §20, the close. The public
 * variants of 06.11. ("Cómo empezar" in two steps, "Acceso por invitación.") left on 06.12. (W1). No testimonials, no logos, no
 * figures (CLAUDE.md: only real proof). No status word.
 */
/**
 * `closingView` (08.12., the villa ride, the owner's §5): a free run before the closing block — on phones the stage draws the final
 * picture (the pool with the logo) as a full-width 4:5 picture while this spacer passes, and the words and the button arrive UNDER it in
 * the page flow. An empty, aria-hidden element; `display: none` everywhere but the villa page's phone layout (CSS .closing-view).
 */
export function TrustFaqClose({ locale, closingView = false }: { locale: Locale; closingView?: boolean }) {
  const l = <T,>(x: Record<Locale, T>) => x[locale];
  const e = home1103.entry;
  const t = home1103.trust;
  const f = home1103.faq;
  const c = home1103.close;
  const p = (path: string) => localePath(locale, path);
  const entry = entryAction(locale);
  // 13.11. (Copy 1113 §6): the free pilot in 3 steps
  const icons = [Handshake, CreditCard, Database, FileText];
  const steps = e.steps(locale);
  const points = t.points; // Copy 441ba1c §8: four points, no quotes
  const core = home1103.phoneCore; // Copy 441ba1c §10: the phone's core and proof lines
  const faqItems = f.items(locale).slice(0, 4); // 16.11. evening (the owner's point 4): four questions on the home page, "Más preguntas" leads to /faq

  return (
    <>
      <section id="start" aria-labelledby="trust-h" className="trust" data-trust>
        <div className="container-default">
          <div className="trust-grid">
            <Rise className="trust-words">
              <h2 id="trust-h" className="t-display-m text-text-primary">{l(t.h2)}</h2>
            </Rise>
            <div className="trust-right">
              {/* the way in (§20) */}
              <div className="entry" data-entry={entry.kind}>
                <p className="entry-title">{l(e.title)}</p>
                <p className="m-only sec-core" data-phone-core="entry">{l(core.entry.core)}</p>
                <p className="m-only sec-proof">{l(core.entry.proof)}</p>
                <ol className="trust-steps m-hide" data-trust-steps>
                  {steps.map((s, i) => (
                    <Rise as="li" key={s.b} delay={i * 0.1} className="trust-step" data-trust-step={i + 1}>
                      <span className="trust-step-no tnum" aria-hidden="true">{i + 1}</span>
                      <span><strong>{s.b}</strong>{s.t ? ` ${s.t}` : ""}</span>
                    </Rise>
                  ))}
                </ol>
                <p className="entry-line m-hide" data-entry-line>{l(e.line)}</p>
                {/* the owner, 20.11. 09:05 (1) + Copy 1120 §4.3: with the mailbox connection off, step 3's small line is the PX-s, not left out */}
                <p className="entry-small" data-entry-small="live">{l(e.small)}</p>
                <p className="trust-entry">
                  <Link href={p(entry.href)} className="trust-entry-cta" data-trust-cta={entry.kind} data-pilot-cta="entry">{entry.label}</Link>
                </p>
              </div>
              <ol className="trust-lines">
                {points.map((pt, i) => {
                  const Icon = icons[i];
                  return (
                    <Rise as="li" key={l(pt.t)} delay={i * 0.1} className="trust-line" data-trust-line={i + 1}>
                      <span className="trust-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.9} /></span>
                      <span><strong className="trust-line-t">{l(pt.t)}</strong> {l(pt.l)}</span>
                    </Rise>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Copy 1108 §3: "Quién está detrás" between the way in and the questions */}
      <Behind locale={locale} />

      <section id="faq" aria-labelledby="faq-h" className="faqs" data-faq>
        <div className="container-default">
          <div className="faqs-grid">
            <Rise className="faqs-words">
              <h2 id="faq-h" className="t-display-m text-text-primary">{l(f.h2)}</h2>
              <p className="mt-4"><Link href={p("/faq")} className="faqs-all">{l(f.all)}</Link></p>
            </Rise>
            <Rise className="faqs-list" delay={0.08}>
              <Accordion items={faqItems.map((it, i) => ({ id: `home-faq-${i + 1}`, question: it.q, answer: it.a }))} />
            </Rise>
          </div>
        </div>
      </section>

      {closingView && <div className="closing-view" data-closing-view aria-hidden="true" />}
      <section aria-labelledby="close-h" className="closing" data-closing>
        <div className="container-default">
          <Rise className="closing-panel" y={24}>
            <h2 id="close-h" className="closing-h2">{l(c.h2)}</h2>
            <p className="closing-line m-hide">{l(c.line())}</p>
            <p className="m-only closing-line" data-phone-core="close">{l(core.close.proof)}</p>
            <div className="closing-ctas">
              {/* Copy 1108 H-1: the close's main action is the demo request */}
              {/* 13.11.: one button, one offer (Copy 1113 §0 B-1); the second button would repeat it */}
              <Link href={p(entry.href)} className="closing-cta-main lift" data-closing-main="pilot" data-pilot-cta="close">{entry.label}</Link>
            </div>
            <p className="closing-small" data-closing-small>{l(c.small)}</p>
          </Rise>
        </div>
      </section>
    </>
  );
}
