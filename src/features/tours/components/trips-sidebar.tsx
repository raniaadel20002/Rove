"use client";

import { useSyncExternalStore } from "react";
import { ChevronDown, MapPin, SlidersHorizontal, Tags } from "lucide-react";

const emptySubscribe = () => () => {};
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { useDestinationsQuery } from "@/src/features/categories/api/get-destinations";
import { useTripTypesQuery } from "@/src/features/tours/api/get-trip-types";

interface TripsSidebarProps {
  filters: {
    destinationId?: number;
    minPrice?: number;
    maxPrice?: number;
    typeId?: number;
  };
  setFilters: React.Dispatch<
    React.SetStateAction<{
      destinationId?: number;
      minPrice?: number;
      maxPrice?: number;
      typeId?: number;
      searchItem?: string;
    }>
  >;
  onClearFilters: () => void;
}

export function TripsSidebar({
  filters,
  setFilters,
  onClearFilters,
}: TripsSidebarProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  // Fetch all destinations (not just featured)
  const { data: destinations } = useDestinationsQuery(false);
  const { data: tripTypes } = useTripTypesQuery();
  const t = useTranslations("TripsPage.sidebar");

  const hasActiveFilters = Boolean(
    filters.destinationId ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.typeId
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="flex w-full flex-col gap-0 rounded-3xl border border-[#e1e6e3] bg-white p-5 shadow-[0_8px_24px_rgba(24,35,33,0.05)] lg:w-[290px] lg:shrink-0"
    >
      <div className="flex items-center justify-between border-b border-[#e1e6e3] pb-5">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-xl bg-[#eef3ef] text-[#0b695d]">
            <SlidersHorizontal size={15} />
          </span>
          <h2 className="text-base font-bold text-[#182321]">{t("filterTitle")}</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs font-bold text-[#0b695d] transition-colors hover:text-[#182321] cursor-pointer"
          >
            {t("clearAll")}
          </button>
        )}
      </div>

      {/* Destination Select */}
      <div className="flex flex-col gap-2 border-b border-[#e1e6e3] py-5">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#626d6b]">
          <MapPin size={14} className="text-[#0b695d]" />
          <span>{t("destination")}</span>
        </label>
        <div className="relative">
          <select
            suppressHydrationWarning
            value={filters.destinationId || ""}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                destinationId: e.target.value
                  ? Number(e.target.value)
                  : undefined,
              }))
            }
            className="w-full appearance-none rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4] py-3 pl-4 pr-10 text-sm font-medium text-[#182321] outline-none transition-all focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10 cursor-pointer"
          >
            <option value="">{t("anyDestination")}</option>
            {mounted &&
              destinations?.map((dest) => (
                <option key={dest.id} value={dest.id}>
                  {dest.name.trim()}
                </option>
              ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
        </div>
      </div>

      {/* Price Range */}
      <div className="flex flex-col gap-2 border-b border-[#e1e6e3] py-5">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#626d6b]">
          <Tags size={14} className="text-[#0b695d]" />
          <span>{t("priceRange")}</span>
        </label>
        <div className="flex items-center gap-2.5">
          <div className="relative w-full">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#626d6b]">
              €
            </span>
            <input
              type="number"
              placeholder={t("min")}
              value={filters.minPrice || ""}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  minPrice: e.target.value ? Number(e.target.value) : undefined,
                }))
              }
              className="w-full rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4] py-2.5 pl-8 pr-3 text-sm font-medium text-[#182321] outline-none transition-all focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
            />
          </div>
          <span className="text-xs font-semibold text-[#626d6b]">{t("to")}</span>
          <div className="relative w-full">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#626d6b]">
              €
            </span>
            <input
              type="number"
              placeholder={t("max")}
              value={filters.maxPrice || ""}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  maxPrice: e.target.value ? Number(e.target.value) : undefined,
                }))
              }
              className="w-full rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4] py-2.5 pl-8 pr-3 text-sm font-medium text-[#182321] outline-none transition-all focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
            />
          </div>
        </div>
      </div>

      {/* Trips Types */}
      <div className="flex flex-col gap-2.5 pt-5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#626d6b]">
          {t("tripsTypes")}
        </span>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, typeId: undefined }))}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              !filters.typeId
                ? "bg-[#182321] text-white"
                : "text-[#626d6b] hover:bg-[#f4f6f4] hover:text-[#182321]"
            }`}
          >
            <span>{t("allTrips")}</span>
            {!filters.typeId && (
              <span className="size-2 rounded-full bg-[#d4f83f]" />
            )}
          </button>

          {mounted &&
            tripTypes?.map((type) => {
              const isSelected = filters.typeId === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, typeId: type.id }))}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#182321] text-white"
                      : "text-[#626d6b] hover:bg-[#f4f6f4] hover:text-[#182321]"
                  }`}
                >
                  <span className="truncate pr-2">{type.name.trim()}</span>
                  {isSelected && (
                    <span className="size-2 shrink-0 rounded-full bg-[#d4f83f]" />
                  )}
                </button>
              );
            })}
        </div>
      </div>
    </motion.div>
  );
}
