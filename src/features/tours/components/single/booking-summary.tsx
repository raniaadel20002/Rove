import { AppImage } from "@/src/shared/components/app-image";
import { CalendarDays, AlertCircle, ShieldCheck, Zap } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Trip } from "@/src/features/tours/types/trip";
import { formatPrice } from "@/src/features/tours/utils/format-price";

interface BookingSummaryProps {
  trip: Trip;
  selectedDate: Date | null;
  adultCount: number;
  childCount: number;
}

export function BookingSummary({
  trip,
  selectedDate,
  adultCount,
  childCount,
}: BookingSummaryProps) {
  const locale = useLocale();
  const t = useTranslations("TripsPage.bookingModal.summary");
  const bookingT = useTranslations("TripsPage.bookingModal");
  const primaryImage =
    trip.images.find((img) => img.isPrimary) ?? trip.images[0];

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const adultSubtotal = adultCount * trip.adultPrice;
  const childSubtotal = childCount * trip.childPrice;
  const total = adultSubtotal + childSubtotal;

  return (
    <div className="flex flex-col gap-4 rounded-[22px] border border-[#e1e6e3] bg-[#f4f6f4] p-5">
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#51635e]">
        {t("title")}
      </h3>

      {/* Trip card row */}
      <div className="flex items-start gap-3">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[12px] border border-[#e1e6e3] bg-white shadow-xs">
          <AppImage
            src={primaryImage?.imageUrl}
            alt={trip.name}
            fill
            className="object-cover object-center"
            sizes="56px"
          />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <p className="line-clamp-2 text-sm font-bold leading-snug text-[#182321]">
            {trip.name}
          </p>
          {(trip.destinationInfo?.name || trip.destination) && (
            <span className="text-xs font-medium text-[#626d6b]">
              {trip.destinationInfo?.name || trip.destination}
            </span>
          )}
        </div>
      </div>

      {/* Date banner */}
      {formattedDate ? (
        <div className="flex items-center gap-2 rounded-[14px] border border-[#dce4de] bg-[#eef3ef] px-3.5 py-2 text-xs font-bold text-[#0b695d]">
          <CalendarDays size={14} className="shrink-0" />
          <span>{formattedDate}</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-[14px] border border-[#cad4ce] bg-white px-3.5 py-2 text-xs font-semibold text-[#182321]">
          <AlertCircle size={14} className="shrink-0 text-[#0b695d]" />
          <span>{t("selectDate")}</span>
        </div>
      )}

      {/* Package lines */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center justify-between text-xs text-[#626d6b] sm:text-sm">
          <span>
            {t("adultLine", {
              count: adultCount,
              price:
                trip.adultPrice === 0
                  ? t("freeCustom")
                  : formatPrice(trip.adultPrice, trip.currencyName),
            })}
          </span>
          <span className="font-bold text-[#182321]">
            {trip.adultPrice === 0
              ? bookingT("contactUs")
              : formatPrice(adultSubtotal, trip.currencyName)}
          </span>
        </div>

        {trip.childPrice > 0 && childCount > 0 && (
          <div className="flex items-center justify-between text-xs text-[#626d6b] sm:text-sm">
            <span>
              {t("childLine", {
                count: childCount,
                price: formatPrice(trip.childPrice, trip.currencyName),
              })}
            </span>
            <span className="font-bold text-[#182321]">
              {formatPrice(childSubtotal, trip.currencyName)}
            </span>
          </div>
        )}
      </div>

      <div className="h-px w-full bg-[#e1e6e3]" />

      {/* Total */}
      <div className="flex items-baseline justify-between">
        <span className="font-bold text-[#182321]">{t("totalDue")}</span>
        <div className="flex flex-col items-end">
          <span className="font-heading text-xl font-extrabold text-[#0b695d]">
            {(trip.adultPrice === 0 && adultCount > 0) || (trip.childPrice === 0 && childCount > 0)
              ? total > 0
                ? t("priceWithContact", {
                    price: formatPrice(total, trip.currencyName),
                  })
                : bookingT("contactUs")
              : formatPrice(total, trip.currencyName)}
          </span>
          <span className="text-[10px] text-[#626d6b]">{t("taxesFees")}</span>
        </div>
      </div>

      {/* Trust badges */}
      <div className="flex flex-col gap-1.5 border-t border-[#e1e6e3] pt-2.5 text-[11px] text-[#626d6b]">
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="shrink-0 text-[#0b695d]" />
          <span>{t("instantConfirmation")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={12} className="shrink-0 text-[#0d8870]" />
          <span>{t("freeCancellation")}</span>
        </div>
      </div>
    </div>
  );
}
