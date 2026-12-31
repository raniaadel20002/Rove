"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
import { MapPin, Star, Clock, Compass, Heart, ShieldCheck, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Trip } from "@/src/features/tours/types/trip";
import { useSavedTripsStore } from "@/src/store/use-saved-trips-store";
import { formatTripDuration } from "@/src/features/tours/utils/format-trip-duration";

interface TripTitleProps {
  trip: Trip;
  averageRating: number;
  totalReviews: number;
}

export function TripTitle({ trip, averageRating, totalReviews }: TripTitleProps) {
  const locale = useLocale();
  const t = useTranslations("TripsPage.single.title");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const isSaved = useSavedTripsStore((state) => state.isTripSaved(trip.id));
  const toggleSaveTrip = useSavedTripsStore((state) => state.toggleSaveTrip);

  const destinationName = trip.destinationInfo?.name || trip.destination || "";

  return (
    <div className="flex flex-col gap-6">
      {/* Top Meta Badges + Save Button */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Destination Pill */}
          {destinationName && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e6e3] bg-[#eef3ef] px-3.5 py-1.5 text-xs font-semibold text-[#0b695d]">
              <MapPin size={13} className="text-[#0b695d]" />
              <span>{destinationName}, {t("country")}</span>
            </div>
          )}

          {/* Tour Type Pill */}
          {trip.tripTypeName && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e1e6e3] bg-[#f4f6f4] px-3.5 py-1.5 text-xs font-semibold text-[#182321]">
              <Compass size={13} className="text-[#0b695d]" />
              <span>{trip.tripTypeName}</span>
            </div>
          )}

          {/* Instant Confirmation Pill */}
          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200/60">
            <Zap size={12} className="text-emerald-600" />
            <span>{t("instantConfirmation")}</span>
          </div>
        </div>

        {/* Wishlist / Save Button */}
        <button
          type="button"
          onClick={() => toggleSaveTrip(trip)}
          aria-label={mounted && isSaved ? t("removeSaved") : t("save")}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm ${
            mounted && isSaved
              ? "border-[#dfe9e6] bg-[#f0f6f3] text-[var(--color-ocean)]"
              : "border-[#dfe9e6] bg-white text-[var(--color-muted)] hover:border-[var(--color-ocean)] hover:bg-[#f0f6f3] hover:text-[var(--color-ocean)]"
          }`}
        >
          <Heart
            size={16}
            className={`transition-colors ${
              mounted && isSaved
                ? "fill-[var(--color-ocean)] text-[var(--color-ocean)]"
                : "fill-none text-[#8ba9a5] group-hover:text-[var(--color-ocean)]"
            }`}
          />
          <span>{mounted && isSaved ? t("saved") : t("save")}</span>
        </button>
      </div>

      {/* Main Title Heading */}
      <h1 className="text-xl font-extrabold leading-tight tracking-tight text-[var(--color-deep-ocean)] break-words [overflow-wrap:anywhere] sm:text-2xl lg:text-[32px]">
        {trip.name}
      </h1>

      {/* Rating & Fast Info Line */}
      <div className="flex flex-wrap items-center gap-4 border-b border-[#e1e6e3] pb-2 text-sm text-[var(--color-muted)]">
        <div className="flex items-center gap-1.5">
          {totalReviews > 0 ? (
            <>
              <Star
                size={17}
                className="fill-[#0f9a74] text-[#0f9a74]"
              />
              <span className="font-bold text-[var(--color-deep-ocean)]">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-[var(--color-muted)]">
                ({t("reviewCount", { count: totalReviews })})
              </span>
            </>
          ) : (
            <>
              <Star size={17} className="fill-slate-200 text-slate-300" />
              <span className="font-medium text-[var(--color-muted)]">
                {t("noReviews")}
              </span>
            </>
          )}
        </div>

        <span className="text-[#cad4ce]">•</span>

        <div className="flex items-center gap-1.5 font-medium text-[var(--color-deep-ocean)]">
          <Clock size={16} className="text-[#0b695d]" />
          <span>{formatTripDuration(trip.durationValue, trip.durationTypeName, locale)}</span>
        </div>

        <span className="text-[#cad4ce]">•</span>

        <div className="flex items-center gap-1.5 font-medium text-[var(--color-deep-ocean)]">
          <ShieldCheck size={16} className="text-[#0b695d]" />
          <span>{t("freeCancellation")}</span>
        </div>
      </div>
    </div>
  );
}
