"use client";

import { AppImage } from "@/src/shared/components/app-image";
import { Trash2, MapPin, CalendarDays, Users, Clock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";

import type { CartItem } from "@/src/store/use-cart-store";
import { formatPrice } from "@/src/features/tours/utils/format-price";
import { formatTripDuration } from "@/src/features/tours/utils/format-trip-duration";
import { generateTripSlug } from "@/src/features/tours/utils/slugify";
import type { AppLocale } from "@/src/i18n/locales";

interface CartItemCardProps {
  item: CartItem;
  onRemove: (id: string) => void;
}

const dateLocaleByLocale: Record<AppLocale, string> = {
  en: "en-GB",
  de: "de-DE",
};

export function CartItemCard({ item, onRemove }: CartItemCardProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("CartPage.item");
  const primaryImage =
    item.trip.images.find((img) => img.isPrimary) ?? item.trip.images[0];
  
  // Format date nicely
  const [year, month, day] = item.date.split("-").map(Number);
  const localDate = new Date(year, month - 1, day);
  const formattedDate = localDate.toLocaleDateString(dateLocaleByLocale[locale] || "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const adultSubtotal = item.adultCount * item.trip.adultPrice;
  const childSubtotal = item.childCount * item.trip.childPrice;
  const total = adultSubtotal + childSubtotal;

  const tripUrl = `/trips/${generateTripSlug(item.trip.id, item.trip.name)}`;
  const destinationName =
    item.trip.destinationInfo?.name || item.trip.destination || "";

  return (
    <div className="flex flex-col gap-4 rounded-[22px] border border-[#e1e6e3] bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(24,35,33,0.04)] sm:flex-row sm:gap-6 transition-all hover:shadow-[0_12px_32px_rgba(24,35,33,0.08)]">
      {/* Thumbnail Image */}
      <Link
        href={tripUrl}
        className="group relative h-48 w-full shrink-0 overflow-hidden rounded-2xl sm:h-44 sm:w-48 lg:w-56 border border-[#e1e6e3] bg-[#eef3ef]"
      >
        <AppImage
          src={primaryImage?.imageUrl}
          alt={item.trip.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, 224px"
        />
      </Link>

      {/* Content Area */}
      <div className="flex flex-1 flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5 min-w-0">
            <Link
              href={tripUrl}
              className="font-heading text-lg sm:text-xl font-bold text-[#182321] hover:text-[#0b695d] transition-colors line-clamp-2 leading-snug"
            >
              {item.trip.name}
            </Link>

            <div className="flex items-center gap-2 flex-wrap text-xs">
              {/* Destination Pill */}
              {destinationName ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eef3ef] px-2.5 py-1 font-semibold text-[#0b695d] border border-[#e1e6e3]">
                  <MapPin size={11} />
                  <span>{destinationName}</span>
                </span>
              ) : null}

              {/* Duration Pill */}
              {item.trip.durationValue > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f6f4] px-2.5 py-1 font-semibold text-[#182321] border border-[#e1e6e3]">
                  <Clock size={11} />
                  <span>{formatTripDuration(item.trip.durationValue, item.trip.durationTypeName, locale)}</span>
                </span>
              )}
            </div>
          </div>

          {/* Remove Button */}
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={t("removeAria", { name: item.trip.name })}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e1e6e3] bg-white px-3 py-1.5 text-xs font-semibold text-[#626d6b] transition-all hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer shadow-2xs"
          >
            <Trash2 size={13} />
            <span className="hidden sm:inline">{t("remove")}</span>
          </button>
        </div>

        {/* Departure Date & Guest Breakdown */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#626d6b] py-2 border-y border-[#e1e6e3]">
          <div className="flex items-center gap-1.5 font-medium">
            <CalendarDays size={15} className="text-[#0b695d]" />
            <span>{formattedDate}</span>
          </div>

          <span className="text-[#e1e6e3]">•</span>

          <div className="flex items-center gap-1.5 font-medium">
            <Users size={15} className="text-[#0b695d]" />
            <span>
              {t("adultCount", { count: item.adultCount })}
              {item.childCount > 0
                ? `, ${t("childCount", { count: item.childCount })}`
                : ""}
            </span>
          </div>
        </div>

        {/* Pricing & Subtotal */}
        <div className="flex items-baseline justify-between sm:justify-end gap-3 pt-1">
          <span className="text-xs text-[#626d6b]">
            {item.trip.adultPrice === 0
              ? t("customPricing")
              : `${formatPrice(item.trip.adultPrice, item.trip.currencyName)} ${t("perPerson")}`}
          </span>

          <span className="font-heading text-2xl font-black text-[#0b695d]">
            {(item.trip.adultPrice === 0 && item.adultCount > 0) || (item.trip.childPrice === 0 && item.childCount > 0)
              ? total > 0
                ? t("priceWithCustom", {
                    price: formatPrice(total, item.trip.currencyName),
                    custom: t("custom"),
                  })
                : t("contactUs")
              : formatPrice(total, item.trip.currencyName)}
          </span>
        </div>
      </div>
    </div>
  );
}
