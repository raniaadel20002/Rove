"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { RevealOnView } from "@/src/components/reveal-on-view";
import { useDestinationsQuery } from "@/src/features/categories/api/get-destinations";
import { useAllTripsQuery } from "@/src/features/tours/api/get-trips";
import { getPaginationItems } from "@/src/shared/utils/pagination";
import { TripsBreadcrumb } from "./trips-breadcrumb";
import { TripsGrid } from "./trips-grid";
import { TripsHero } from "./trips-hero";
import { TripsSidebar } from "./trips-sidebar";
import { TripsToolbar } from "./trips-toolbar";

function getMinPrice(value: string | null) {
  if (!value) return undefined;

  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? price : undefined;
}

function getAvailableWeekday(dateValue: string | null) {
  if (!dateValue) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue);
  if (!match) return null;

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  const tomorrow = new Date();
  tomorrow.setHours(0, 0, 0, 0);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (date < tomorrow) return null;

  return [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][date.getDay()];
}

export function TripsPage() {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const searchParams = useSearchParams();
  const t = useTranslations("TripsPage");
  const shouldReduceMotion = useReducedMotion();

  // Seed initial filter from URL query param (e.g. from Destinations page or Footer)
  const destParam = searchParams.get("destinationId");
  const destNameParam = searchParams.get("destination")?.trim().toLowerCase();
  const typeParam = searchParams.get("typeId") || searchParams.get("tripTypeId");
  const minPriceParam = searchParams.get("minPrice");
  const selectedWeekday = getAvailableWeekday(searchParams.get("date"));

  const { data: allDestinations } = useDestinationsQuery(false);
  const resolvedDestIdFromName =
    !destParam && destNameParam && allDestinations
      ? allDestinations.find((d) => d.name.trim().toLowerCase() === destNameParam)?.id
      : undefined;

  const initialDestinationId = destParam ? Number(destParam) : resolvedDestIdFromName;
  const initialTypeId = typeParam ? Number(typeParam) : undefined;
  const initialMinPrice = getMinPrice(minPriceParam);

  const urlFilterKey = `${destParam ?? ""}|${resolvedDestIdFromName ?? ""}|${typeParam ?? ""}|${minPriceParam ?? ""}`;
  const [prevUrlFilterKey, setPrevUrlFilterKey] = useState(urlFilterKey);

  // Filter state
  const [filters, setFilters] = useState<{
    destinationId?: number;
    minPrice?: number;
    maxPrice?: number;
    typeId?: number;
    searchItem?: string;
  }>({
    destinationId: initialDestinationId,
    minPrice: initialMinPrice,
    typeId: initialTypeId,
  });

  if (urlFilterKey !== prevUrlFilterKey) {
    setPrevUrlFilterKey(urlFilterKey);
    setFilters((prev) => ({
      ...prev,
      destinationId: initialDestinationId,
      minPrice: initialMinPrice,
      typeId: initialTypeId,
    }));
    setCurrentPage(1);
  }

  const handleSetFilters: React.Dispatch<
    React.SetStateAction<{
      destinationId?: number;
      minPrice?: number;
      maxPrice?: number;
      typeId?: number;
      searchItem?: string;
    }>
  > = (updater) => {
    setFilters(updater);
    setCurrentPage(1);
  };

  // Debounce the search input to avoid spamming the API
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters((prev) => ({ ...prev, searchItem: searchInput || undefined }));
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchInput]);

  const {
    data,
    isLoading,
    error,
  } = useAllTripsQuery({
    destinationId: filters.destinationId,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    typeId: filters.typeId,
    searchItem: filters.searchItem,
  });

  const trips = (data || []).filter((trip) =>
    selectedWeekday
      ? trip.availableDays.some(
          (day) => day.trim().toLowerCase() === selectedWeekday.toLowerCase(),
        )
      : true,
  );
  const totalPages = Math.ceil(trips.length / 9);
  const safeCurrentPage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const paginatedTrips = trips.slice(
    (safeCurrentPage - 1) * 9,
    safeCurrentPage * 9,
  );
  const paginationItems = getPaginationItems(safeCurrentPage, totalPages);

  const clearFilters = () => {
    setFilters({});
    setSearchInput("");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f4]/50">
      <TripsHero />

      <main className="mx-auto w-full max-w-[1680px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <RevealOnView>
          <TripsBreadcrumb />
        </RevealOnView>

        <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-8 xl:gap-10">
          {/* Desktop Sidebar (Sticky) */}
          <div className="hidden lg:block lg:sticky lg:top-28">
            <TripsSidebar
              filters={filters}
              setFilters={handleSetFilters}
              onClearFilters={clearFilters}
            />
          </div>

          {/* Mobile Filters Overlay */}
          <AnimatePresence initial={false}>
            {isMobileFiltersOpen && (
              <motion.div
                key="mobile-filters-overlay"
                initial={shouldReduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs lg:hidden"
              >
                <motion.div
                  initial={shouldReduceMotion ? false : { x: "100%" }}
                  animate={{ x: 0 }}
                  exit={shouldReduceMotion ? undefined : { x: "100%" }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.28,
                    ease: "easeInOut",
                  }}
                  className="h-full w-[85%] max-w-sm overflow-y-auto bg-white p-6 shadow-2xl"
                >
                  <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
                    <h2 className="text-lg font-extrabold text-[#1E232A]">
                      {t("mobileFilters.title")}
                    </h2>
                    <button
                      onClick={() => setIsMobileFiltersOpen(false)}
                      aria-label={t("mobileFilters.closeButton")}
                      className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-[#1E232A] transition-colors hover:bg-slate-200 cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <TripsSidebar
                    filters={filters}
                    setFilters={handleSetFilters}
                    onClearFilters={clearFilters}
                  />
                  <div className="mt-8">
                    <button
                      onClick={() => setIsMobileFiltersOpen(false)}
                      className="w-full rounded-full bg-[#182321] py-3.5 text-center text-sm font-bold text-white shadow-md transition-all hover:bg-[#0b695d] active:scale-98 cursor-pointer"
                    >
                      {t("mobileFilters.applyButton")}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Grid Content */}
          <div className="w-full min-w-0 lg:flex-1">
            <RevealOnView direction="right" delay={0.04}>
              <TripsToolbar
                searchItem={searchInput}
                setSearchItem={setSearchInput}
                onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
              />
            </RevealOnView>
            <TripsGrid
              trips={paginatedTrips}
              isLoading={isLoading}
              error={error}
              onResetFilters={clearFilters}
            />
            
            {/* Pagination */}
            {!isLoading && !error && trips.length > 0 && totalPages > 1 && (
              <RevealOnView delay={0.06}>
                <nav
                  aria-label="Pagination"
                  className="mt-12 flex flex-wrap items-center justify-center gap-2 pt-6"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 380, behavior: "smooth" });
                    }}
                    aria-label={t("pagination.previous")}
                    disabled={safeCurrentPage === 1}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-[#1E232A] shadow-xs transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {paginationItems.map((item, idx) =>
                      item === "ellipsis" ? (
                        <span
                          key={`ellipsis-${idx}`}
                          aria-hidden="true"
                          className="flex size-10 items-center justify-center text-xs font-bold text-[#626d6b] select-none"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setCurrentPage(item);
                            window.scrollTo({ top: 380, behavior: "smooth" });
                          }}
                          aria-current={safeCurrentPage === item ? "page" : undefined}
                          aria-label={t("pagination.goToPage", { page: item })}
                          className={`flex size-10 shrink-0 items-center justify-center rounded-full px-2 text-xs font-bold transition-all cursor-pointer ${
                            safeCurrentPage === item
                              ? "bg-[#182321] text-white shadow-md shadow-[#182321]/15"
                              : "border border-[#e1e6e3] bg-white text-[#182321] shadow-xs hover:border-[#0b695d] hover:bg-[#eef3ef]"
                          }`}
                        >
                          {item}
                        </button>
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 380, behavior: "smooth" });
                    }}
                    aria-label={t("pagination.next")}
                    disabled={safeCurrentPage === totalPages}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-[#1E232A] shadow-xs transition-colors hover:border-gray-300 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </nav>
              </RevealOnView>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
