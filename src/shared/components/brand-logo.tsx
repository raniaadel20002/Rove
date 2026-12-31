"use client";

import { Link } from "@/src/i18n/navigation";
import { useSiteSetting } from "@/src/shared/components/site-settings-provider";
import styles from "@/src/features/layout/styles/rove-layout.module.css";

interface BrandLogoProps {
  variant?: "light" | "dark";
  href?: string;
  className?: string;
}

/**
 * ROVE Egypt geometric emblem paired with the configured brand wordmark.
 */
export function BrandLogo({
  variant = "light",
  href = "/",
  className = "",
}: BrandLogoProps) {
  const isDark = variant === "dark";
  const configuredBrandName = useSiteSetting("site.brand.name");
  const configuredTagline = useSiteSetting("site.brand.tagline");
  const brandName = configuredBrandName || "ROVE";
  const brandTagline = configuredBrandName
    ? configuredTagline
    : configuredTagline || "EGYPT";
  const normalizedTagline = brandTagline?.trim() || "";
  const trimmedBrand = brandName.trim();
  const hasTrailingTagline =
    normalizedTagline.length > 0 &&
    trimmedBrand.toLowerCase().endsWith(` ${normalizedTagline.toLowerCase()}`);
  const wordmarkText = hasTrailingTagline
    ? trimmedBrand.slice(0, trimmedBrand.length - normalizedTagline.length).trim()
    : trimmedBrand;
  const isLongBrand = wordmarkText.length > 5;
  const accessibleName = hasTrailingTagline
    ? trimmedBrand
    : [wordmarkText, normalizedTagline].filter(Boolean).join(" — ");

  return (
    <Link
      href={href}
      className={`group inline-flex min-w-[100px] sm:min-w-[128px] shrink-0 items-center gap-[6px] sm:gap-[9px] whitespace-nowrap font-[family-name:var(--font-manrope),Arial,sans-serif] leading-[0.76] transition-transform hover:scale-[1.01] ${
        isDark ? "text-white" : "text-[#182321]"
      } ${className}`}
      aria-label={accessibleName || undefined}
    >
      <span className={styles.mark} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>

      <span className="block">
        <span
          className={`block font-bold leading-[0.82] ${
            isLongBrand
              ? "text-[24px] sm:text-[29px] tracking-[-0.045em]"
              : "text-[31px] sm:text-[37px] tracking-[-3px] leading-[0.76]"
          }`}
        >
          {wordmarkText.toLowerCase()}
          <span
            className={isDark ? "text-[#d4f83f]" : "text-[#189f79]"}
            aria-hidden="true"
          >
            .
          </span>
        </span>
        {normalizedTagline ? (
          <small
            className={`mt-[7px] ml-[2px] block text-[8px] sm:text-[9px] font-bold uppercase tracking-[3.2px] leading-none ${
              isDark ? "text-[#b9c9c1]" : "text-[#182321]"
            }`}
          >
            {normalizedTagline}
          </small>
        ) : null}
      </span>
    </Link>
  );
}
