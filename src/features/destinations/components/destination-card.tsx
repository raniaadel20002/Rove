"use client";

import { useTranslations } from "next-intl";

import { AppImage } from "@/src/shared/components/app-image";
import { Link } from "@/src/i18n/navigation";
import type { ApiDestination } from "@/src/features/destinations/api/get-popular-destinations";

interface DestinationCardProps {
  destination: ApiDestination;
  variant?: "home" | "page";
}

export function DestinationCard({
  destination,
  variant = "page",
}: DestinationCardProps) {
  const t = useTranslations("DestinationsPage.card");
  const isPage = variant === "page";

  return (
    <Link
      href={`/trips?destinationId=${destination.id}`}
      className={`group relative block w-full overflow-hidden bg-[#192a27] text-white isolate select-none ${
        isPage
          ? "h-[260px] sm:h-[300px] lg:h-[330px] rounded-[18px] sm:rounded-[22px]"
          : "h-[220px] sm:h-[260px] rounded-[16px] sm:rounded-[22px]"
      }`}
    >
      <AppImage
        src={destination.imageUrl}
        alt={destination.name}
        fill
        sizes={
          isPage
            ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            : "(max-width: 640px) 50vw, 25vw"
        }
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
      />

      {/* Bottom ROVE gradient overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-[#0c282a]/85 via-[#10272d]/20 to-transparent"
      />

      {/* Bottom Text & Arrow Circle */}
      <div className="absolute bottom-[18px] left-4 right-4 sm:bottom-[25px] sm:left-[23px] sm:right-[20px] z-10 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-heading text-[20px] sm:text-[24px] font-extrabold leading-[1.2] tracking-[-0.025em] text-white line-clamp-1">
            {destination.name.trim()}
          </h3>
          <small className="mt-0.5 block text-xs sm:text-[13px] font-medium text-[#e2f0ea]">
            {t("exploreTours")}
          </small>
        </div>

        <span
          aria-hidden="true"
          className="grid size-[34px] sm:size-[40px] shrink-0 place-items-center rounded-full border border-white/55 bg-[#142c29]/40 backdrop-blur-xs text-lg sm:text-xl leading-none text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-[#d4f83f] group-hover:border-[#d4f83f] group-hover:text-[#182321]"
        >
          →
        </span>
      </div>
    </Link>
  );
}
