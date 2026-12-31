"use client";

import { MapPin, Clock, Heart, ShoppingCart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppImage } from "@/src/shared/components/app-image";
import { Link } from "@/src/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

import type { Trip } from "@/src/features/tours/types/trip";
import { generateTripSlug } from "@/src/features/tours/utils/slugify";
import { useSavedTripsStore } from "@/src/store/use-saved-trips-store";
import { useCartStore } from "@/src/store/use-cart-store";
import { AvailabilityModal } from "@/src/features/tours/components/single/availability-modal";
import { formatTripDuration } from "@/src/features/tours/utils/format-trip-duration";
import type { AppLocale } from "@/src/i18n/locales";

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

function formatCardPrice(price: number, currencyName?: string): string {
  const code = (currencyName || "EUR").trim().toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code];
  return symbol ? `${symbol}${price}` : `${price} ${code}`;
}

interface TourCardProps {
  trip: Trip;
}

export function TourCard({ trip }: TourCardProps) {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Tours");

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

  const isSaved = useSavedTripsStore((state) => state.isTripSaved(trip.id));
  const toggleSaveTrip = useSavedTripsStore((state) => state.toggleSaveTrip);

  const cartItems = useCartStore((state) => state.items);
  const isInCart = mounted && cartItems.some((item) => item.trip.id === trip.id);

  const primaryImage =
    trip.images.find((img) => img.isPrimary) || trip.images[0];

  const tripUrl = `/trips/${generateTripSlug(trip.id, trip.name)}`;

  const cleanDescription = (trip.description || "")
    .replace(/[#*_`~>[\]]/g, "")
    .trim();

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaveTrip(trip);
  };

  const handleCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAvailabilityOpen(true);
  };

  const seedTripCache = () => {
    queryClient.setQueryData(["trip", locale, trip.id], trip);
  };

  const destinationName = trip.destinationInfo?.name || trip.destination || "";

  const formattedPrice =
    trip.adultPrice > 0
      ? formatCardPrice(trip.adultPrice, trip.currencyName)
      : null;

  return (
    <>
      <article className="group relative flex h-full w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[#e1e6e3] bg-white transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_12px_30px_rgba(24,35,33,0.08)]">
        <Link
          href={tripUrl}
          onClick={seedTripCache}
          onMouseEnter={seedTripCache}
          aria-label={trip.name}
          className="absolute inset-0 z-10"
        />

        {/* Top Image Container */}
        <div className="relative h-[240px] sm:h-[220px] lg:h-[248px] w-full shrink-0 overflow-hidden bg-[#dfe7e1]">
          <AppImage
            src={primaryImage?.imageUrl}
            alt={trip.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center"
          />

          {/* Top-left Pill Tag */}
          <div className="absolute top-[17px] left-[17px] z-10 pointer-events-none">
            <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-[7px] text-[11px] font-bold text-[#182321] shadow-xs backdrop-blur-xs">
              {trip.tripTypeName?.trim() || t("featuredTrip")}
            </span>
          </div>

          {/* Heart / Saved Toggle Button */}
          <button
            type="button"
            onClick={handleHeartClick}
            aria-label={
              mounted && isSaved ? t("unsaveTrip") : t("saveTrip")
            }
            className="absolute top-4 right-4 z-20 size-9 rounded-full bg-black/25 backdrop-blur-[2px] flex items-center justify-center text-white transition-all hover:bg-black/45 hover:scale-110 active:scale-95 cursor-pointer"
          >
            <Heart
              className={`size-[18px] transition-colors ${
                mounted && isSaved
                  ? "fill-red-500 text-red-500"
                  : "text-white fill-none stroke-[2.1]"
              }`}
            />
          </button>
        </div>

        {/* Content Area (.tourbody) */}
        <div className="flex min-w-0 flex-1 flex-col p-[19px] lg:p-[23px]">
          {/* Metadata Row */}
          {(destinationName || trip.durationValue > 0) && (
            <div className="mb-2 flex min-w-0 items-center gap-3 text-[13px] text-[#626d6b]">
              {destinationName && (
                <div className="flex min-w-0 items-center gap-1.5">
                  <MapPin className="size-3.5 shrink-0 text-[#0b695d]" />
                  <span className="truncate">{destinationName}</span>
                </div>
              )}
              {trip.durationValue > 0 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <Clock className="size-3.5 shrink-0 text-[#0b695d]" />
                  <span>
                    {formatTripDuration(trip.durationValue, trip.durationTypeName, locale)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Trip Title */}
          <h3 className="font-heading mb-2 text-[17px] lg:text-[19px] font-extrabold leading-[1.32] tracking-[-0.02em] text-[#182321] line-clamp-2 break-words [overflow-wrap:anywhere] group-hover:text-[#0b695d] transition-colors">
            {trip.name}
          </h3>

          {/* Description snippet */}
          <p className="mb-5 text-sm leading-relaxed text-[#626d6b] line-clamp-2 break-words [overflow-wrap:anywhere]">
            {cleanDescription || t("defaultDescription")}
          </p>

          {/* Bottom Row */}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-3 border-t border-[#e1e6e3] pt-5">
            <div className="min-w-0">
              <small className="block text-[11px] leading-[1.4] text-[#626d6b]">
                {t("from")}
              </small>
              <div className="flex flex-wrap items-baseline gap-x-1">
                {formattedPrice ? (
                  <>
                    <strong className="font-heading text-[26px] lg:text-[31px] font-extrabold leading-[1.1] tracking-[-0.05em] text-[#0b695d]">
                      {formattedPrice}
                    </strong>
                    <span className="text-[11px] text-[#626d6b]">
                      {t("perPerson")}
                    </span>
                  </>
                ) : (
                  <strong className="font-heading text-lg font-extrabold text-[#0b695d] leading-tight">
                    {t("contactForPrice")}
                  </strong>
                )}
              </div>
            </div>

            <div className="relative z-20 flex shrink-0 items-center gap-2">
              {/* Add to Cart Icon Button */}
              <button
                type="button"
                onClick={handleCartClick}
                aria-label={t("checkAvailability")}
                title={t("checkAvailability")}
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer active:scale-95 ${
                  isInCart
                    ? "border-[#182321] bg-[#eef3ef] text-[#0b695d]"
                    : "border-[#e1e6e3] bg-white text-[#182321] hover:border-[#0b695d] hover:text-[#0b695d] hover:bg-[#eef3ef]"
                }`}
              >
                <ShoppingCart size={17} />
                {isInCart && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#d4f83f] ring-2 ring-[#182321]" />
                )}
              </button>

              {/* Book Now Link */}
              <Link
                href={tripUrl}
                onClick={seedTripCache}
                onMouseEnter={seedTripCache}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#d4f83f] px-4 sm:px-[18px] py-2.5 text-xs sm:text-sm font-bold text-[#182321] transition-all duration-200 hover:bg-[#c4ee1e] active:scale-95 cursor-pointer"
              >
                <span>{t("bookNow")}</span>
                <span className="text-base leading-none" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </article>

      {/* Availability Modal Triggered from Card */}
      <AvailabilityModal
        trip={trip}
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
      />
    </>
  );
}
