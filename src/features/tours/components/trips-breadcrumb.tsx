"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";

export function TripsBreadcrumb() {
  const t = useTranslations("TripsPage.breadcrumb");
  
  return (
    <nav
      aria-label={t("ariaLabel")}
      className="mb-8 sm:mb-12 flex items-center justify-center text-xs sm:text-sm font-medium text-[#626d6b]"
    >
      <Link
        href="/"
        className="transition-colors hover:text-[#0b695d]"
      >
        {t("home")}
      </Link>
      <span className="mx-2 text-[#aabeba]">/</span>
      <span className="font-semibold text-[#0b695d]">{t("explore")}</span>
    </nav>
  );
}
