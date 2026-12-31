"use client";

import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { AppImage } from "@/src/shared/components/app-image";
import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Compass, Trash2, ArrowRight } from "lucide-react";

import { useSavedTripsStore } from "@/src/store/use-saved-trips-store";
import { TourCard } from "@/src/features/tours/components/tour-card";

const subscribeToSavedTripsHydration = (onStoreChange: () => void) =>
  useSavedTripsStore.persist.onFinishHydration(onStoreChange);

const getSavedTripsHydrationSnapshot = () =>
  useSavedTripsStore.persist.hasHydrated();

const getServerSavedTripsHydrationSnapshot = () => false;

function SavedTripsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col h-[420px] rounded-[24px] bg-white border border-gray-100 p-5 shadow-xs animate-pulse"
        >
          <div className="h-[230px] w-full rounded-2xl bg-gray-200" />
          <div className="mt-5 h-5 w-3/4 rounded-md bg-gray-200" />
          <div className="mt-3 h-4 w-1/2 rounded-md bg-gray-200" />
          <div className="mt-auto h-10 w-full rounded-full bg-gray-100" />
        </div>
      ))}
    </div>
  );
}

export function SavedTripsPage() {
  const t = useTranslations("SavedTripsPage");
  const tHomeHero = useTranslations("RoveHome.hero");
  const { savedTrips, clearSavedTrips } = useSavedTripsStore();

  const ready = useSyncExternalStore(
    subscribeToSavedTripsHydration,
    getSavedTripsHydrationSnapshot,
    getServerSavedTripsHydrationSnapshot
  );

  return (
    <div className="min-h-screen bg-white">
      {/* ─── Hero Header Section (Full-Width Red Sea Cover) ─── */}
      <section className="relative flex min-h-[360px] w-full items-center overflow-hidden bg-[#182321] sm:min-h-[420px] lg:min-h-[470px]">
        <AppImage
          src="/images/rove/hero.webp"
          alt={tHomeHero("imageAlt")}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#182321]/54 via-[#192a27]/20 to-transparent"
        />

        <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <div className="max-w-[700px] text-left">
            <h1 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[50px]">
              {t("hero.title")}
            </h1>

            <p className="mt-4 max-w-[580px] text-sm font-normal leading-relaxed text-[#f4f6f4] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-base lg:text-[17px]">
              {t("hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      {/* ─── Main Content Section ─── */}
      <main className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center justify-center text-xs font-medium text-[#626d6b] sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-[#0b695d]">
            {t("breadcrumb.home")}
          </Link>
          <span className="mx-2 text-[#626d6b]/50">/</span>
          <span className="font-semibold text-[#0b695d]">
            {t("breadcrumb.savedTrips")}
          </span>
        </nav>
        {!ready ? (
          <SavedTripsSkeleton />
        ) : savedTrips.length === 0 ? (
          /* Empty Wishlist State */
          <div className="mx-auto max-w-xl text-center rounded-[24px] border border-[#e1e6e3] bg-[#f4f6f4] p-8 sm:p-14">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0b695d] border border-[#e1e6e3]">
              <Heart size={32} className="stroke-[2.2]" />
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#182321]">
              {t("empty.title")}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#626d6b]">
              {t("empty.description")}
            </p>
            <div className="mt-8">
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 rounded-full bg-[#d4f83f] px-7 py-3.5 text-sm font-bold text-[#182321] shadow-xs transition-all hover:bg-[#c4ee1e] active:scale-95"
              >
                <Compass size={17} />
                <span>{t("empty.button")}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          /* Populated State with Action Bar & Cards Grid */
          <div>
            {/* Toolbar */}
            <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#e1e6e3] pb-5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <Heart size={16} className="fill-red-500" />
                </div>
                <span className="font-heading text-base sm:text-lg font-bold text-[#182321]">
                  {t("actions.savedCount", { count: savedTrips.length })}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/trips"
                  className="rounded-full border border-[#e1e6e3] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#182321] shadow-2xs hover:border-[#0b695d] hover:text-[#0b695d] transition-colors"
                >
                  {t("actions.exploreMore")}
                </Link>

                <button
                  type="button"
                  onClick={clearSavedTrips}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-red-600 shadow-2xs hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>{t("actions.clearAll")}</span>
                </button>
              </div>
            </div>

            {/* Saved Trips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              <AnimatePresence>
                {savedTrips.map((trip) => (
                  <motion.div
                    key={trip.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.3 }}
                  >
                    <TourCard trip={trip} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

