import { ChevronRight, ArrowLeft, Home } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";

interface TripHeaderProps {
  tripName: string;
  destinationName?: string;
  destinationId?: number;
}

export function TripHeader({ tripName, destinationName, destinationId }: TripHeaderProps) {
  const t = useTranslations("TripsPage.single.header");

  return (
    <nav className="sticky top-0 z-30 border-b border-[#e1e6e3] bg-white/90 py-3.5 shadow-sm backdrop-blur-md transition-all" aria-label={t("ariaLabel")}>
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Breadcrumbs */}
        <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-0.5 text-xs font-medium text-[var(--color-muted)] no-scrollbar sm:text-sm">
          <Link
            href="/"
            className="flex items-center gap-1.5 transition-colors hover:text-[var(--color-ocean)]"
          >
            <Home size={14} className="text-[#626d6b]" />
            <span>{t("home")}</span>
          </Link>
          
          <ChevronRight size={14} className="shrink-0 text-[#b4c4bc]" />
          
          <Link
            href="/trips"
            className="transition-colors hover:text-[var(--color-ocean)]"
          >
            {t("tours")}
          </Link>
          
          {destinationName ? (
            <>
              <ChevronRight size={14} className="shrink-0 text-[#b4c4bc]" />

              <Link
                href={
                  destinationId
                    ? `/trips?destinationId=${destinationId}`
                    : `/trips?destination=${encodeURIComponent(destinationName.toLowerCase())}`
                }
                className="whitespace-nowrap transition-colors hover:text-[var(--color-ocean)]"
              >
                {destinationName}
              </Link>
            </>
          ) : null}

          <ChevronRight size={14} className="shrink-0 text-[#b4c4bc]" />

          <span className="truncate max-w-[160px] font-semibold text-[var(--color-deep-ocean)] sm:max-w-[260px] lg:max-w-[380px]">
            {tripName}
          </span>
        </div>

        {/* Right: Quick Back Link */}
        <Link
          href="/trips"
          className="hidden shrink-0 items-center gap-2 rounded-full border border-[#e1e6e3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--color-deep-ocean)] shadow-sm transition-all hover:border-[var(--color-ocean)] hover:bg-[#eef3ef] hover:text-[var(--color-ocean)] sm:inline-flex"
        >
          <ArrowLeft size={14} />
          <span>{t("backToTours")}</span>
        </Link>
      </div>
    </nav>
  );
}
