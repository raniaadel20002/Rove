"use client";

import { motion, type Variants, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";

import { AppImage } from "@/src/shared/components/app-image";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Euro,
  HeartHandshake,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { Link } from "@/src/i18n/navigation";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import { getFormattedAddress } from "@/src/shared/config/site-settings";

const heroContainerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const heroItemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

export function AboutPage() {
  const t = useTranslations("AboutPage");
  const shouldReduceMotion = useReducedMotion();
  const settings = useSiteSettings();
  const address = getFormattedAddress(settings);

  const storyFeatures = [
    {
      index: "01",
      icon: Compass,
      title: t("company.features.localKnowledge.title"),
      description: t("company.features.localKnowledge.description"),
    },
    {
      index: "02",
      icon: Euro,
      title: t("company.features.clearPrices.title"),
      description: t("company.features.clearPrices.description"),
    },
    {
      index: "03",
      icon: ShieldCheck,
      title: t("company.features.easyPlanning.title"),
      description: t("company.features.easyPlanning.description"),
    },
    {
      index: "04",
      icon: HeartHandshake,
      title: t("company.features.personalSupport.title"),
      description: t("company.features.personalSupport.description"),
    },
  ];

  const offerPillars = [
    {
      index: "01",
      image: "/images/rove/island.webp",
      title: t("offers.items.seaTrips.title"),
      description: t("offers.items.seaTrips.description"),
    },
    {
      index: "02",
      image: "/images/rove/desert.webp",
      title: t("offers.items.desertSafari.title"),
      description: t("offers.items.desertSafari.description"),
    },
    {
      index: "03",
      image: "/images/rove/luxor.webp",
      title: t("offers.items.historicalTours.title"),
      description: t("offers.items.historicalTours.description"),
    },
  ];

  return (
    <div className="bg-white text-[#182321]">
      {/* ─── 1. Full-Width Cover Heritage Hero ─── */}
      <section className="relative flex min-h-[360px] w-full items-center overflow-hidden bg-[#182321] sm:min-h-[420px] lg:min-h-[470px]">
        <AppImage
          src="/images/rove/heroes/hero-about.webp"
          alt={t("hero.imageAlt")}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#182321]/56 via-[#182321]/22 to-transparent"
        />

        <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <motion.div
            variants={heroContainerVariants}
            initial={shouldReduceMotion ? false : "hidden"}
            animate="show"
            className="max-w-[700px] text-left"
          >
            <motion.h1
              variants={heroItemVariants}
              className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[50px]"
            >
              {t("hero.title")}
            </motion.h1>

            <motion.p
              variants={heroItemVariants}
              className="mt-4 max-w-[580px] text-sm font-normal leading-relaxed text-[#f4f6f4] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-base lg:text-[17px]"
            >
              {t("hero.description")}
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ─── 2. Editorial Story & Dual-Frame Collage (ROVE Original) ─── */}
      <section className="py-10 sm:py-16 lg:py-24">
        <div className="mx-auto w-[calc(100%-32px)] max-w-[1330px] sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <nav
            aria-label={t("breadcrumb.ariaLabel")}
            className="mb-8 flex items-center gap-2 text-xs font-medium text-[#626d6b] sm:mb-12 sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-[#0b695d]">
              {t("breadcrumb.home")}
            </Link>
            <span className="text-[#aabeba]">/</span>
            <span className="font-semibold text-[#0b695d]">
              {t("breadcrumb.about")}
            </span>
          </nav>

          {/* Editorial Manifesto Headline */}
          <div className="grid grid-cols-1 items-end gap-6 border-b border-[#e1e6e3] pb-10 lg:grid-cols-[1.2fr_0.8fr] lg:pb-14">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#51635e]">
                <span className="size-2 rounded-full bg-[#0d8870]" />
                <span>{t("company.title")}</span>
              </div>
              <h2 className="font-heading text-[clamp(34px,4.2vw,58px)] font-bold leading-[1.04] tracking-[-0.048em] text-[#182321]">
                {t("intro.title")}
              </h2>
            </div>

            <p className="text-base leading-[1.7] text-[#626d6b] sm:text-[17px]">
              {t("intro.description")}
            </p>
          </div>

          {/* Story Narrative Left + Dual Overlapping Photography Right */}
          <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:mt-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div className="flex flex-col items-start">
              <p className="text-lg font-medium leading-[1.65] text-[#182321] sm:text-[20px]">
                {t("company.description.part1")}
              </p>

              <p className="mt-5 text-base leading-[1.75] text-[#626d6b]">
                {t("company.description.part2")}
              </p>

              {address && (
                <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-[#e1e6e3] bg-[#f4f6f4] px-4 py-2 text-xs font-bold text-[#182321]">
                  <MapPin className="size-4 text-[#0b695d]" />
                  <span>{address}</span>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/trips"
                  className="inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-[#182321] px-6 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#0b695d]"
                >
                  <span>{t("company.exploreButton")}</span>
                  <ArrowRight className="size-4 text-[#d4f83f]" />
                </Link>
                <Link
                  href="/contact-us"
                  className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#cad4ce] bg-white px-6 py-3.5 text-sm font-bold text-[#182321] transition-colors hover:border-[#182321] hover:bg-[#f4f6f4]"
                >
                  <span>{t("company.contactButton")}</span>
                </Link>
              </div>
            </div>

            {/* Dual Frame Editorial Collage */}
            <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-[1.25fr_0.75fr] sm:items-end">
              <div className="relative h-[300px] overflow-hidden rounded-[24px] bg-[#192a27] sm:h-[420px]">
                <AppImage
                  src="/images/rove/guide.webp"
                  alt={t("company.imageAlt")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#182321]/65 via-transparent to-transparent"
                />
                <div className="absolute right-4 bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#182321]/70 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                  <span className="size-2 shrink-0 rounded-full bg-[#d4f83f]" />
                  <span className="truncate">{t("company.imageCaption")}</span>
                </div>
              </div>

              <div className="relative hidden h-[300px] overflow-hidden rounded-[24px] bg-[#eef3ef] sm:block sm:mb-8">
                <AppImage
                  src="/images/rove/gouna.webp"
                  alt={t("offers.items.seaTrips.title")}
                  fill
                  sizes="25vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. 4-Column Numbered Value Strip (Sage Canvas) ─── */}
      <section className="border-y border-[#e1e6e3] bg-[#eef3ef] py-14 sm:py-20">
        <div className="mx-auto w-[calc(100%-32px)] max-w-[1330px] sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {storyFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.index}
                  className="group flex flex-col justify-between rounded-[22px] border border-[#dce4de] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0b695d]"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-[14px] bg-[#eef3ef] text-[#0b695d] transition-colors group-hover:bg-[#182321] group-hover:text-[#d4f83f]">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="font-heading text-sm font-bold tracking-wider text-[#626d6b]/60">
                      {feat.index}
                    </span>
                  </div>

                  <div className="mt-7">
                    <h3 className="font-heading text-lg font-bold tracking-[-0.025em] text-[#182321]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#626d6b]">
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 5. Editorial Mission & Vision Split + Final CTA ─── */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-[calc(100%-32px)] max-w-[1330px] sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <div className="grid grid-cols-1 divide-y divide-[#e1e6e3] rounded-[28px] border border-[#e1e6e3] bg-[#f4f6f4] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="p-8 sm:p-11 lg:p-14">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0b695d]">
                  <span className="size-2 rounded-full bg-[#0d8870]" />
                  <span>{t("mission.eyebrow")}</span>
                </span>
                <span className="font-heading text-3xl font-bold text-[#182321]/15">
                  01
                </span>
              </div>
              <h3 className="font-heading mt-5 text-2xl font-bold tracking-[-0.04em] text-[#182321] sm:text-[34px]">
                {t("mission.title")}
              </h3>
              <p className="mt-4 text-base leading-[1.7] text-[#626d6b] sm:text-[17px]">
                {t("mission.description")}
              </p>
            </div>

            <div className="p-8 sm:p-11 lg:p-14">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0b695d]">
                  <span className="size-2 rounded-full bg-[#0b695d]" />
                  <span>{t("vision.eyebrow")}</span>
                </span>
                <span className="font-heading text-3xl font-bold text-[#182321]/15">
                  02
                </span>
              </div>
              <h3 className="font-heading mt-5 text-2xl font-bold tracking-[-0.04em] text-[#182321] sm:text-[34px]">
                {t("vision.title")}
              </h3>
              <p className="mt-4 text-base leading-[1.7] text-[#626d6b] sm:text-[17px]">
                {t("vision.description")}
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[#0b695d] px-7 py-10 text-white sm:px-12 sm:py-12 lg:mt-12 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-heading max-w-[650px] text-[clamp(28px,3vw,44px)] font-bold leading-[1.1] tracking-[-0.04em]">
                {t("cta.title")}
              </h2>
              <p className="mt-2.5 text-base text-[#eaf2ef]/90">
                {t("cta.description")}
              </p>
            </div>

            <Link
              href="/trips"
              className="inline-flex min-h-[50px] shrink-0 items-center gap-3 rounded-full bg-[#d4f83f] px-7 py-3.5 text-sm font-bold text-[#182321] transition-all hover:-translate-y-0.5 hover:bg-[#c4ee1e]"
            >
              <span>{t("cta.button")}</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
