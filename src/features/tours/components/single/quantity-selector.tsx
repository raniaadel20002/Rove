import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatPrice } from "@/src/features/tours/utils/format-price";

interface QuantitySelectorProps {
  label: string;
  sublabel?: string;
  unitPrice: number;
  currency: string;
  count: number;
  min?: number;
  max?: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function QuantitySelector({
  label,
  sublabel,
  unitPrice,
  currency,
  count,
  min = 0,
  max = 50,
  onIncrement,
  onDecrement,
}: QuantitySelectorProps) {
  const t = useTranslations("TripsPage.bookingModal");
  const subtotal = count * unitPrice;

  return (
    <div className="flex items-center justify-between rounded-[18px] border border-[#e1e6e3] bg-[#f4f6f4] px-5 py-4">
      {/* Label */}
      <div className="flex flex-col">
        <span className="text-sm font-bold text-[#182321]">{label}</span>
        {sublabel && (
          <span className="text-xs text-[#626d6b]">{sublabel}</span>
        )}
      </div>

      {/* Price + Controls */}
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="min-w-[64px] text-right text-sm font-bold text-[#0b695d]">
          {unitPrice === 0
            ? t("contactUs")
            : formatPrice(subtotal, currency)}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDecrement}
            disabled={count <= min}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#cad4ce] bg-white text-[#182321] shadow-xs transition-all hover:border-[#182321] hover:text-[#0b695d] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:w-9"
            aria-label={t("quantity.decrease")}
          >
            <Minus size={15} strokeWidth={2.5} />
          </button>

          <span className="font-heading w-6 text-center text-base font-extrabold text-[#182321]">
            {count}
          </span>

          <button
            type="button"
            onClick={onIncrement}
            disabled={count >= max}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#182321] text-[#d4f83f] shadow-xs transition-all hover:bg-[#0b695d] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
            aria-label={t("quantity.increase")}
          >
            <Plus size={15} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
