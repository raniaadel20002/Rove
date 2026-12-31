"use client";

import { motion, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";

import { useDestinationsQuery } from "@/src/features/categories/api/get-destinations";
import { DestinationCard } from "@/src/features/destinations/components/destination-card";
import { DestinationsHero } from "@/src/features/destinations/components/destinations-hero";
import { Link } from "@/src/i18n/navigation";

const gridVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: "easeOut" },
  },
};

function DestinationCardSkeleton() {
  return (
    <div className="h-[260px] sm:h-[300px] lg:h-[330px] w-full animate-pulse rounded-[18px] sm:rounded-[22px] bg-[#e1e6e3]" />
  );
}

export function DestinationsPage() {
  const { data: destinations, isLoading, isError } = useDestinationsQuery(false);
  const t = useTranslations("DestinationsPage");

  const sortedDestinations = [...(destinations ?? [])].sort((a, b) => {
    if (/hurghada/i.test(a.name) && !/hurghada/i.test(b.name)) return -1;
    if (/hurghada/i.test(b.name) && !/hurghada/i.test(a.name)) return 1;
    if (a.isFeatured === b.isFeatured) return a.name.localeCompare(b.name);
    return a.isFeatured ? -1 : 1;
  });

  return (
    <div className="min-h-screen bg-white">
      <DestinationsHero />

      <main className="mx-auto w-full max-w-[1392px] px-[18px] py-8 sm:px-[30px] sm:py-12 lg:px-12 lg:py-16">
        {/* Centered Breadcrumbs */}
        <motion.nav
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          aria-label={t("breadcrumb.ariaLabel")}
          className="mb-8 sm:mb-12 flex items-center justify-center text-xs sm:text-sm font-medium text-[#626d6b]"
        >
          <Link href="/" className="transition-colors hover:text-[#0b695d]">
            {t("breadcrumb.home")}
          </Link>
          <span className="mx-2 text-[#aabeba]">/</span>
          <span className="font-semibold text-[#0b695d]">
            {t("breadcrumb.destinations")}
          </span>
        </motion.nav>

        {isLoading && !destinations ? (
          <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[30px]">
            {Array.from({ length: 6 }).map((_, i) => (
              <DestinationCardSkeleton key={i} />
            ))}
          </div>
        ) : isError && !destinations ? (
          <p className="py-12 text-center text-[#626d6b]">{t("error")}</p>
        ) : sortedDestinations.length > 0 ? (
          <motion.div
            variants={gridVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3 lg:gap-[30px]"
          >
            {sortedDestinations.map((destination) => (
              <motion.div
                key={destination.id}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <DestinationCard destination={destination} variant="page" />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <p className="py-12 text-center text-[#626d6b]">{t("empty")}</p>
        )}
      </main>
    </div>
  );
}
