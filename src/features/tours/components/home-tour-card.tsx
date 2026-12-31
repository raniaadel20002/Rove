"use client";

import { Heart, ShoppingCart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";

import { Link } from "@/src/i18n/navigation";
import type { AppLocale } from "@/src/i18n/locales";
import type { Trip } from "@/src/features/tours/types/trip";
import { formatTripDuration } from "@/src/features/tours/utils/format-trip-duration";
import { generateTripSlug } from "@/src/features/tours/utils/slugify";
import { AvailabilityModal } from "@/src/features/tours/components/single/availability-modal";
import { AppImage } from "@/src/shared/components/app-image";
import { useCartStore } from "@/src/store/use-cart-store";
import { useSavedTripsStore } from "@/src/store/use-saved-trips-store";
import styles from "@/src/features/home/styles/rove-home.module.css";

interface HomeTourCardProps {
  trip: Trip;
}

const emptySubscribe = () => () => {};
function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

function formatCardPrice(price: number, currencyName?: string | null) {
  const formattedNumber = price.toLocaleString("en-US");
  const code = (currencyName || "").trim().toUpperCase();
  const symbol = CURRENCY_SYMBOLS[code];
  if (symbol) return `${symbol}${formattedNumber}`;
  return code ? `${formattedNumber} ${code}` : formattedNumber;
}

export function HomeTourCard({ trip }: HomeTourCardProps) {
  const queryClient = useQueryClient();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("RoveHome.experiences");
  const tTours = useTranslations("Tours");

  const mounted = useIsHydrated();
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);

  const isSaved = useSavedTripsStore((state) => state.isTripSaved(trip.id));
  const toggleSaveTrip = useSavedTripsStore((state) => state.toggleSaveTrip);

  const cartItems = useCartStore((state) => state.items);
  const isInCart =
    mounted && cartItems.some((item) => item.trip.id === trip.id);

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

  const formattedPrice =
    trip.adultPrice > 0
      ? formatCardPrice(trip.adultPrice, trip.currencyName)
      : null;

  const durationLabel =
    trip.durationValue > 0 && trip.durationTypeName
      ? formatTripDuration(trip.durationValue, trip.durationTypeName, locale)
      : trip.tripTypeName?.trim() || "";

  const destinationLabel =
    trip.destinationInfo?.name?.trim() || trip.destination?.trim() || "";
  const tripTypeLabel = trip.tripTypeName?.trim() || "";

  return (
    <>
      <article className={styles.tripCard}>
        <Link
          href={tripUrl}
          onClick={seedTripCache}
          onMouseEnter={seedTripCache}
          aria-label={trip.name}
          className="absolute inset-0 z-10"
        />

        <div className={styles.tripPhoto}>
          <AppImage
            src={primaryImage?.imageUrl}
            alt={trip.name}
            fill
            sizes="(max-width: 580px) 100vw, (max-width: 880px) 50vw, 33vw"
            className={styles.tripImg}
          />

          <div className={styles.tripShade} aria-hidden="true" />

          <div className={styles.tripTop}>
            {durationLabel ? (
              <span className={styles.tripLabel}>
                <span className={styles.clockIcon} aria-hidden="true" />
                <span>{durationLabel}</span>
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={
                mounted && isSaved ? tTours("unsaveTrip") : tTours("saveTrip")
              }
              aria-pressed={mounted && isSaved}
              className={`${styles.heart} ${
                mounted && isSaved ? styles.heartSaved : ""
              }`}
            >
              <Heart
                size={18}
                strokeWidth={2.1}
                className={mounted && isSaved ? "fill-current" : ""}
              />
            </button>
          </div>

          <div className={styles.tripBody}>
            {(destinationLabel || tripTypeLabel) && (
              <div className={styles.tripMeta}>
                {destinationLabel ? (
                  <span className="truncate">{destinationLabel}</span>
                ) : null}
                {destinationLabel && tripTypeLabel ? (
                  <i aria-hidden="true" />
                ) : null}
                {tripTypeLabel ? (
                  <span className="truncate">{tripTypeLabel}</span>
                ) : null}
              </div>
            )}

            <h3 className="line-clamp-2 break-words [overflow-wrap:anywhere]">{trip.name}</h3>

            <p className="max-w-full truncate">
              {cleanDescription || tTours("defaultDescription")}
            </p>

            <div className={styles.tripFooter}>
              <span className={styles.price}>
                {formattedPrice ? (
                  <>
                    <small>{t("from")}</small>
                    <b>{formattedPrice}</b>
                    <small> / {t("perPerson")}</small>
                  </>
                ) : (
                  <b className="!text-base">{tTours("contactForPrice")}</b>
                )}
              </span>

              <div className={styles.tripActions}>
                <button
                  type="button"
                  onClick={handleCartClick}
                  aria-label={tTours("checkAvailability")}
                  title={tTours("checkAvailability")}
                  className={`${styles.cartActionBtn} ${
                    isInCart ? styles.cartActionActive : ""
                  }`}
                >
                  <ShoppingCart size={16} strokeWidth={2.1} />
                  {isInCart && (
                    <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-[#d4f83f] ring-2 ring-[#182321]" />
                  )}
                </button>

                <Link
                  href={tripUrl}
                  onClick={seedTripCache}
                  onMouseEnter={seedTripCache}
                  className={styles.detailBtn}
                >
                  {t("viewTrip")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>

      <AvailabilityModal
        trip={trip}
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
      />
    </>
  );
}
