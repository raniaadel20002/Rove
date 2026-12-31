"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/src/i18n/navigation";

export function ContactBreadcrumb() {
  const t = useTranslations("ContactPage.breadcrumb");
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.nav
      aria-label={t("ariaLabel")}
      className="mb-8 flex items-center gap-2 text-xs font-medium text-[#626d6b] sm:mb-10 sm:text-sm"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.5 }}
    >
      <Link href="/" className="transition-colors hover:text-[#0b695d]">
        {t("home")}
      </Link>
      <span aria-hidden="true" className="text-[#aabeba]">
        /
      </span>
      <span aria-current="page" className="font-semibold text-[#0b695d]">
        {t("contact")}
      </span>
    </motion.nav>
  );
}
