"use client";

import { motion, type Variants, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";

import { AppImage } from "@/src/shared/components/app-image";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function TripsHero() {
  const t = useTranslations("TripsPage.hero");
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[360px] w-full items-center overflow-hidden bg-[#182321] sm:min-h-[420px] lg:min-h-[470px]">
      <AppImage
        src="/images/rove/heroes/hero-trips.webp"
        alt={t("imageAlt")}
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
      />

      {/* Light directional scrim so photography remains vivid while left copy stays readable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#182321]/54 via-[#192a27]/22 to-transparent"
      />

      <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
        <motion.div
          variants={containerVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate="show"
          className="max-w-[700px] text-left"
        >
          <motion.h1
            variants={itemVariants}
            className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[50px]"
          >
            {t("title")}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-4 max-w-[580px] text-sm font-normal leading-relaxed text-[#f4f6f4] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-base lg:text-[17px]"
          >
            {t("subtitle")}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
