"use client";

import { CalendarDays, Users, ShieldCheck, Zap, Lock, ShoppingBag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/src/features/tours/utils/format-price";
import { useCartStore } from "@/src/store/use-cart-store";
import { AppImage } from "@/src/shared/components/app-image";
import type { AppLocale } from "@/src/i18n/locales";

interface CheckoutSummaryProps {
  discountEuro: number;
}

const dateLocaleByLocale: Record<AppLocale, string> = {
  en: "en-GB",
  de: "de-DE",
};

export function CheckoutSummary({
  discountEuro,
}: CheckoutSummaryProps) {
  const { items, getCartTotal } = useCartStore();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("CheckoutPage.summary");
  const cartT = useTranslations("CartPage.summary");

  if (items.length === 0) {
    return (
      <div className="flex w-full flex-col gap-4 rounded-3xl border border-[#dfe9e6] bg-white p-6 shadow-xs lg:w-[380px] lg:p-7">
        <p className="text-sm text-[var(--color-muted)]">{t("empty")}</p>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const finalTotal = Math.max(0, subtotal - discountEuro);
  const currencyName = items[0]?.trip.currencyName || "EUR";

  return (
    <div className="flex w-full flex-col gap-6 rounded-3xl border border-[#dfe9e6] bg-white p-6 shadow-[0_8px_30px_rgba(6,62,66,0.08)] sm:p-7 lg:w-[400px] xl:w-[420px]">
      <div className="flex items-center justify-between border-b border-[#e1e6e3] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eef3ef] text-[#0b695d]">
            <ShoppingBag size={17} />
          </div>
          <h2 className="font-heading text-lg font-extrabold text-[#182321]">{t("title")}</h2>
        </div>
        <span className="rounded-full bg-[#eef3ef] px-2.5 py-0.5 text-xs font-bold text-[#0b695d]">
          {cartT("itemCount", { count: items.length })}
        </span>
      </div>

      {/* Tour Items Preview */}
      <div className="flex flex-col gap-3.5">
        {items.map((item) => {
          const primaryImage =
            item.trip.images.find((img) => img.isPrimary) ?? item.trip.images[0];
          
          const [year, month, day] = item.date.split("-").map(Number);
          const localDate = new Date(year, month - 1, day);
          const formattedDate = localDate.toLocaleDateString(
            dateLocaleByLocale[locale] || "en-GB",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            },
          );

          const totalTravellers = item.adultCount + item.childCount;

          return (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4] p-3"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#e1e6e3] bg-[#eef3ef]">
                <AppImage
                  src={primaryImage?.imageUrl}
                  alt={item.trip.name}
                  fill
                  className="object-cover object-center"
                  sizes="56px"
                />
              </div>
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                <h3 className="line-clamp-1 text-xs font-bold text-[#182321] sm:text-sm">
                  {item.trip.name}
                </h3>
                <div className="flex items-center gap-3 text-[11px] text-[#626d6b]">
                  <div className="flex items-center gap-1">
                    <CalendarDays size={12} className="text-[#0b695d]" />
                    <span>{formattedDate}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Users size={12} className="text-[#0b695d]" />
                    <span>{totalTravellers}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Item Price Calculation */}
      <div className="flex flex-col gap-2.5 border-t border-[#dfe9e6] pt-2 text-xs sm:text-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted)]">
          {t("package")}
        </span>
        
        {items.map((item) => (
          <div key={`breakdown-${item.id}`} className="flex flex-col gap-1 text-[var(--color-muted)]">
            {item.adultCount > 0 && (
              <div className="flex items-center justify-between">
                <span>
                  {t("adult")}: {item.adultCount} ×{" "}
                  {item.trip.adultPrice === 0 ? "Custom" : formatPrice(item.trip.adultPrice, item.trip.currencyName)}
                </span>
                <span className="font-semibold text-[var(--color-deep-ocean)]">
                  {item.trip.adultPrice === 0 ? "Custom" : formatPrice(item.adultCount * item.trip.adultPrice, item.trip.currencyName)}
                </span>
              </div>
            )}

            {item.childCount > 0 && item.trip.childPrice > 0 && (
              <div className="flex items-center justify-between">
                <span>
                  {t("child")}: {item.childCount} ×{" "}
                  {formatPrice(item.trip.childPrice, item.trip.currencyName)}
                </span>
                <span className="font-semibold text-[var(--color-deep-ocean)]">
                  {formatPrice(item.childCount * item.trip.childPrice, item.trip.currencyName)}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="h-px w-full bg-[#dfe9e6]" />

      {/* Subtotal, Discount & Grand Total */}
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex items-center justify-between text-[var(--color-muted)]">
          <span>{t("subtotal")}</span>
          <span className="font-bold text-[var(--color-deep-ocean)]">
            {items.some(item => (item.trip.adultPrice === 0 && item.adultCount > 0) || (item.trip.childPrice === 0 && item.childCount > 0))
              ? subtotal > 0
                ? `${formatPrice(subtotal, currencyName)} + Custom`
                : "Contact us"
              : formatPrice(subtotal, currencyName)}
          </span>
        </div>

        {discountEuro > 0 && (
          <div className="flex items-center justify-between font-semibold text-rose-500">
            <span>{t("discount")}</span>
            <span>- {formatPrice(discountEuro, currencyName)}</span>
          </div>
        )}

        <div className="flex items-baseline justify-between border-t border-[#dfe9e6] pt-2">
          <div className="flex flex-col">
            <span className="text-base font-extrabold text-[var(--color-deep-ocean)]">{t("total")}</span>
            <span className="text-[11px] text-[var(--color-muted)]">All local fees included</span>
          </div>
          <span className="text-2xl font-black text-emerald-600">
            {items.some(item => (item.trip.adultPrice === 0 && item.adultCount > 0) || (item.trip.childPrice === 0 && item.childCount > 0))
              ? finalTotal > 0
                ? `${formatPrice(finalTotal, currencyName)} + Custom`
                : "Contact us"
              : formatPrice(finalTotal, currencyName)}
          </span>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#e1e6e3] bg-[#eef3ef] p-4 text-xs text-[#626d6b]">
        <div className="flex items-center gap-2">
          <Zap size={14} className="shrink-0 text-[#0b695d]" />
          <span>{cartT("trust.instantConfirmation")}</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-[#0b695d] shrink-0" />
          <span>{cartT("trust.freeCancellation")}</span>
        </div>
        <div className="flex items-center gap-2">
          <Lock size={14} className="shrink-0 text-[#0b695d]" />
          <span>{cartT("trust.secureCheckout")}</span>
        </div>
      </div>
    </div>
  );
}
