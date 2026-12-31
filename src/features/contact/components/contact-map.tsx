"use client";

import { ArrowUpRight, MapPin } from "lucide-react";
import { motion, type Variants, useReducedMotion } from "framer-motion";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getFormattedAddress,
  getGeoCoordinates,
  getHttpUrl,
  getSiteSetting,
} from "@/src/shared/config/site-settings";

const mapVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function ContactMap() {
  const shouldReduceMotion = useReducedMotion();
  const settings = useSiteSettings();
  const address = getFormattedAddress(settings);
  const countryCode = getSiteSetting(settings, "site.contact.address.countryCode");
  const coords = getGeoCoordinates(settings);
  const mapsUrl = getHttpUrl(
    getSiteSetting(settings, "site.contact.mapsUrl"),
  );
  const brandName = getSiteSetting(settings, "site.brand.name");

  if (!address && !coords) {
    return null;
  }

  const embedQuery = coords
    ? `${coords.latitude},${coords.longitude}`
    : encodeURIComponent(address ?? "");
  const displayAddress = [address, countryCode].filter(Boolean).join(" · ");

  return (
    <motion.div
      variants={mapVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="show"
      className="flex flex-1 flex-col overflow-hidden rounded-[24px] border border-[#e1e6e3] bg-white"
    >
      <div className="relative min-h-[340px] flex-1">
        <iframe
          id="contact-map"
          title={displayAddress}
          src={`https://maps.google.com/maps?q=${embedQuery}&z=13&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0, display: "block", minHeight: "360px" }}
          allowFullScreen
          loading="eager"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {mapsUrl ? (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-3 border-t border-[#e1e6e3] bg-[#f4f6f4] px-5 py-4 transition-colors hover:bg-[#182321] hover:text-white"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#182321] text-[#d4f83f] transition-colors group-hover:bg-[#d4f83f] group-hover:text-[#182321]">
              <MapPin size={13} />
            </span>
            <span className="truncate text-xs font-bold text-[#182321] transition-colors group-hover:text-white">
              {brandName ? `${brandName} · ` : ""}
              {displayAddress}
            </span>
          </span>
          <ArrowUpRight className="size-4 shrink-0 text-[#0b695d] transition-colors group-hover:text-[#d4f83f]" />
        </a>
      ) : (
        <div className="flex items-center gap-2.5 border-t border-[#e1e6e3] bg-[#f4f6f4] px-5 py-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#182321] text-[#d4f83f]">
            <MapPin size={13} />
          </span>
          <span className="truncate text-xs font-bold text-[#182321]">
            {brandName ? `${brandName} · ` : ""}
            {displayAddress}
          </span>
        </div>
      )}
    </motion.div>
  );
}
