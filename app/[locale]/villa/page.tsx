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
import { VillaStage } from "@/components/home/villa-stage";
import { TourRail } from "@/components/home/tour-rail";
import { VillaChip } from "@/components/home/villa-chip";
import { home1103 } from "@/lib/content/home-1103";
import { VILLA_AIR, VILLA_CLOSING, VILLA_RAIL } from "@/lib/content/villa-ride";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  if (!isLocale(params.locale)) return {};
  const d = getDictionary(params.locale);
  // a local prototype route like /rundgang: never indexed, not in the sitemap, same title as the home
  return { title: { absolute: d.meta.title }, description: withChannels(d.meta.description, params.locale as Locale), robots: { index: false, follow: false } };
}

/**
 * The villa scroll ride — scaffold (the owner's order of 06.12., step 3: Way 1, variant C, placeholder frames, own branch). The SAME
 * eight sections as the home and /rundgang over one fixed canvas stage (components/home/villa-stage.tsx) with the chapter rail
 * (components/home/tour-rail.tsx). Its own route so /rundgang (stills) and the ride can be looked at side by side; once the owner takes
 * the ride, the stage moves to the home. Frames: none yet — the Rundgang stills stand in (lib/content/villa-ride.ts VILLA_SOURCE).
 */
export default function VillaPage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const s = resolveSwitches();
  return (
    <div data-style="v3" data-working-text={HOME_V3_WORKING_TEXT ? "true" : undefined} data-home="1103" data-tour="1127" data-villa="1206" data-closing={VILLA_CLOSING} data-air={VILLA_AIR} data-rail-mode={VILLA_RAIL.mode} data-display={s.display}>
      {!s.live && <PreviewSwitch locale={locale} switches={s} />}
      <VillaStage />
      <TourRail locale={locale} />
      <div className="tour-page">
        <Motion>
          {/* variant D (08.12.): the four chips stand IN the flow before the first section of their stop — hall (before the pain band, inside the
              hero's fragment), room, balcony, pool; CSS shows them only with data-rail-mode="d" */}
          <Hero locale={locale} stage slot={<VillaChip stop="hall" locale={locale} />} />
          <FlowStory locale={locale} />
          <Chapters locale={locale} />
          <AgencyTasks locale={locale} />
          <VillaChip stop="room" locale={locale} />
          <ReportStage locale={locale} />
          <VillaChip stop="balcony" locale={locale} />
          <Stage3d locale={locale} />
          <VillaChip stop="pool" locale={locale} />
          <PlansTable locale={locale} />
          <TrustFaqClose locale={locale} />
        </Motion>
      </div>
      <MobileCta href={localePath(locale, ESSENTIAL_HREF)} label={home1103.hero.ctaDemo[locale]} />
    </div>
  );
}
