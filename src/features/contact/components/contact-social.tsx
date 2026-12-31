"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, type Variants, useReducedMotion } from "framer-motion";

import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getSiteSetting,
  getSiteSocialLinks,
} from "@/src/shared/config/site-settings";

const socialContainerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const socialItemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.35, ease: "easeOut" } },
};

export function ContactSocial() {
  const t = useTranslations("ContactPage.social");
  const shouldReduceMotion = useReducedMotion();

  const settings = useSiteSettings();
  const brandName = getSiteSetting(settings, "site.brand.name");
  const socialLinks = getSiteSocialLinks(settings);

  if (socialLinks.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[24px] bg-[#182321] p-6 text-white sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {brandName ? (
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-[#b9ccc5]">
              <span className="size-2 rounded-full bg-[#d4f83f]" />
              <span>{brandName}</span>
            </span>
          ) : null}
          <h3 className="font-heading mt-2 text-xl font-bold tracking-[-0.03em] text-white">
            {brandName ? t("titleWithBrand", { brand: brandName }) : t("title")}
          </h3>
        </div>

        <motion.div
          variants={socialContainerVariants}
          initial={shouldReduceMotion ? false : "hidden"}
          animate="show"
          className="flex flex-wrap items-center gap-2.5"
        >
          {socialLinks.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.name} variants={socialItemVariants}>
                <Link
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(`links.${item.name.toLowerCase()}`)}
                  className="flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d4f83f] hover:bg-[#d4f83f] hover:text-[#182321]"
                >
                  <Icon className="size-4.5" />
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
