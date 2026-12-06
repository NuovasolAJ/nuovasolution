import type { Metadata } from "next";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { HOME_V3_WORKING_TEXT } from "@/lib/content/home-v3";
import { ESSENTIAL_HREF, withChannels } from "@/lib/claims";
import { resolveSwitches } from "@/lib/view";
import { Motion } from "@/components/ui/motion";
import { PreviewSwitch } from "@/components/site/preview-switch";
import { Hero } from "@/components/home/hero";
import { FlowStory } from "@/components/home/flow-story";
import { Chapters } from "@/components/home/chapters";
import { AgencyTasks } from "@/components/home/agency-tasks";
import { ReportStage } from "@/components/home/report-stage";
import { Stage3d } from "@/components/home/stage-3d";
import { PlansTable } from "@/components/home/plans-table";
import { TrustFaqClose } from "@/components/home/trust-faq";
import { MobileCta } from "@/components/site/mobile-cta";
import { home1103 } from "@/lib/content/home-1103";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const d = getDictionary(params.locale);
  return { title: { absolute: d.meta.title }, description: withChannels(d.meta.description, params.locale as Locale), alternates: { canonical: `/${params.locale}`, languages: { en: "/en", es: "/es" } } };
}

/**
 * Home (the owner's order of 03.11.2026: one build for the whole page; the verdict of 06.11.: the design stays, colour and the
 * fifteen points change; Copy 1105 v3 §14–§23 for every sentence; research in docs/website_redesign/RESEARCH_1103.md):
 *
 *   1 Hero       the 3D lane's picture behind one sentence and the main action; the brand moment travels into the header's logo
 *   2 Demo       one conversation, the four channels on their own surfaces, the record filling field by field
 *   3 Flow       Consulta → NuovaSolution → Ficha → Tu equipo, four connected fields that fill on scroll
 *   4 Functions  the scenes in three chapters on a pinned stage, one connected rail as the progress
 *   5 Report     the week as the agency reads it, with the block "Sin / Con NuovaSolution"
 *   6 3D         one stage, the steps by scroll
 *   7 Plans      three plans, the register's rows, ✓ / — per cell
 *   8 The way in, trust, FAQ, close
 *
 * The preview's switch (lib/view.ts) is resolved once here from the request's headers (set by middleware.ts from the search
 * parameters and the cookies): the headline face; a live build ignores it. The claims view (target / public) left on 23.11. (the
 * owner's brief: only the finished product) and its dead branches on 06.12. (W1). The style foundation v3 (tokens in globals.css)
 * applies to every document that contains [data-style="v3"]; the face follows [data-display] the same way.
 */
export default function HomePage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const s = resolveSwitches();
  return (
    <div data-style="v3" data-working-text={HOME_V3_WORKING_TEXT ? "true" : undefined} data-home="1103" data-display={s.display}>
      {!s.live && <PreviewSwitch locale={locale} switches={s} />}
      <Motion>
        <Hero locale={locale} />
        <FlowStory locale={locale} />
        <Chapters locale={locale} />
        {/* (16) "Todo lo que hace por tu agencia" — the owner's E2 order of 24.11.: four agency tasks as stacked cards with one proof and one
            action each instead of the seven text cards (components/home/strengths.tsx stays in the tree as the previous state) */}
        <AgencyTasks locale={locale} />
        <ReportStage locale={locale} />
        <Stage3d locale={locale} />
        <PlansTable locale={locale} />
        <TrustFaqClose locale={locale} />
      </Motion>
      {/* A3 (07.11.): the phone's fixed bar; the owner's brief of 20.11. + Copy stage 1 §0: "Prueba Essential gratis" → the Essential trial request */}
      <MobileCta href={localePath(locale, ESSENTIAL_HREF)} label={home1103.hero.ctaDemo[locale]} />
    </div>
  );
}
