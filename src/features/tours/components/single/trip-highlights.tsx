import { Sparkles, Check } from "lucide-react";
import { useTranslations } from "next-intl";

interface TripHighlightsProps {
  highlights: string[];
}

export function TripHighlights({ highlights }: TripHighlightsProps) {
  const t = useTranslations("TripsPage.single");
  const parsedHighlights = highlights
    .flatMap((item) => item.split("•"))
    .map((item) => item.trim())
    .filter(Boolean);

  if (!parsedHighlights.length) return null;

  return (
    <section className="rounded-3xl border border-[#e1e6e3] bg-white p-6 shadow-[0_4px_25px_rgba(24,35,33,0.04)] sm:p-8">
      <div className="mb-6 flex items-center gap-3 border-b border-[#e1e6e3] pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef3ef] text-[#0b695d]">
          <Sparkles size={18} />
        </div>
        <h2 className="text-xl font-bold text-[#182321] sm:text-2xl">
          {t("highlightsTitle")}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {parsedHighlights.map((highlight, index) => (
          <div
            key={index}
            className="flex items-start gap-3 rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4] p-4 transition-all hover:bg-[#eef3ef]"
          >
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#182321] text-[#d4f83f] shadow-sm">
              <Check size={13} strokeWidth={3} />
            </div>
            <span className="text-sm font-medium leading-relaxed text-[#182321]">
              {highlight}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
