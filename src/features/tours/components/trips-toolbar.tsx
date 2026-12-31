"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";

interface TripsToolbarProps {
  searchItem: string;
  setSearchItem: (val: string) => void;
  onOpenMobileFilters: () => void;
}

export function TripsToolbar({
  searchItem,
  setSearchItem,
  onOpenMobileFilters,
}: TripsToolbarProps) {
  const t = useTranslations("TripsPage.toolbar");
  
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Mobile Filter Button */}
      <button
        type="button"
        onClick={onOpenMobileFilters}
        className="flex items-center justify-center gap-2 rounded-2xl border border-[#e1e6e3] bg-white px-4 py-2.5 text-xs font-bold text-[#182321] shadow-xs transition-colors hover:border-[#0b695d] hover:text-[#0b695d] lg:hidden cursor-pointer active:scale-95"
      >
        <SlidersHorizontal size={15} className="text-[#0b695d]" />
        <span>{t("filter")}</span>
      </button>

      {/* Search Input */}
      <div className="relative w-full sm:w-[320px]">
        <Search
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#626d6b]"
        />
        <input
          type="text"
          aria-label={t("searchLabel")}
          placeholder={t("searchPlaceholder")}
          value={searchItem}
          onChange={(e) => setSearchItem(e.target.value)}
          className="w-full rounded-full border border-[#e1e6e3] bg-white py-2.5 pl-11 pr-10 text-xs sm:text-sm font-medium text-[#182321] shadow-xs outline-none transition-all placeholder:text-[#626d6b] focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
        />
        {searchItem && (
          <button
            type="button"
            onClick={() => setSearchItem("")}
            aria-label={t("clearSearch")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#626d6b] hover:text-[#182321] cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
