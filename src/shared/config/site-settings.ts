import siteSettingsCatalog from "@/site-settings.keys.json";
import {
  FacebookIcon,
  InstagramIcon,
  TripAdvisorIcon,
  TikTokIcon,
  SnapchatIcon,
  WhatsAppIcon,
} from "@/src/shared/components/icons";
import type { ComponentType, SVGProps } from "react";
import type { SiteSetting } from "@/src/shared/config/site-settings-types";

export type SiteSettings = Readonly<Record<string, string>>;

const ALLOWED_SETTING_KEYS = new Set(
  siteSettingsCatalog.map((setting) => setting.key),
);

const DEFAULT_ROVE_SETTINGS: Record<string, string> = Object.fromEntries(
  siteSettingsCatalog
    .filter((setting) => setting.value.trim().length > 0)
    .map((setting) => [setting.key, setting.value]),
);

function isUnmigratedLegacySetting(key: string, value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;

  if (/zabar|bargad/i.test(trimmed)) return true;

  if (key === "site.brand.tagline" && trimmed === "Hurghada Tours") {
    return true;
  }

  if (
    (key.startsWith("site.contact.phones.") ||
      key === "site.contact.whatsappNumber") &&
    /201215178863|201111111111/.test(trimmed)
  ) {
    return true;
  }

  if (
    (key.startsWith("site.contact.address.") ||
      key === "site.contact.mapsUrl") &&
    /El\s*(?:%20|\+)?Kawthar/i.test(trimmed)
  ) {
    return true;
  }

  if (
    (key === "site.contact.geo.latitude" && trimmed === "27.2579") ||
    (key === "site.contact.geo.longitude" && trimmed === "33.8116")
  ) {
    return true;
  }

  if (
    (key === "site.social.facebookUrl" && trimmed.includes("1F6f2ijsEH")) ||
    (key === "site.social.tripAdvisorUrl" &&
      /^https?:\/\/(?:www\.)?tripadvisor\.com\/?$/i.test(trimmed))
  ) {
    return true;
  }

  return false;
}

export function parsePublicSiteSettingsResponse(body: unknown): SiteSettings {
  if (
    typeof body !== "object" ||
    body === null ||
    (body as Record<string, unknown>).success !== true ||
    !Array.isArray((body as Record<string, unknown>).data)
  ) {
    throw new Error("Public settings response has an invalid shape.");
  }

  const settings: Record<string, string> = {};

  for (const setting of (body as { data: unknown[] }).data) {
    if (
      typeof setting !== "object" ||
      setting === null ||
      typeof (setting as Record<string, unknown>).key !== "string" ||
      typeof (setting as Record<string, unknown>).value !== "string"
    ) {
      throw new Error("Public settings response contains an invalid entry.");
    }

    const { key, value } = setting as { key: string; value: string };

    if (!ALLOWED_SETTING_KEYS.has(key)) {
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(settings, key)) {
      throw new Error(`Public settings response contains duplicate key "${key}".`);
    }

    if (isUnmigratedLegacySetting(key, value)) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_ROVE_SETTINGS, key)) {
        settings[key] = DEFAULT_ROVE_SETTINGS[key];
      } else {
        settings[key] = "";
      }
      continue;
    }

    settings[key] = value;
  }

  for (const [key, fallbackValue] of Object.entries(DEFAULT_ROVE_SETTINGS)) {
    if (!settings[key]?.trim()) {
      settings[key] = fallbackValue;
    }
  }

  return settings;
}

export function getFormattedAddress(settings: SiteSettings | null): string | null {
  const fullAddress = getSiteSetting(settings, "site.contact.address.full");
  if (fullAddress) {
    return fullAddress;
  }

  const parts = [
    getSiteSetting(settings, "site.contact.address.street"),
    getSiteSetting(settings, "site.contact.address.city"),
    getSiteSetting(settings, "site.contact.address.region"),
    getSiteSetting(settings, "site.contact.address.country"),
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : null;
}

export function getGeoCoordinates(
  settings: SiteSettings | null,
): { latitude: number; longitude: number } | null {
  const latRaw = getSiteSetting(settings, "site.contact.geo.latitude");
  const lngRaw = getSiteSetting(settings, "site.contact.geo.longitude");
  if (!latRaw || !lngRaw) return null;

  const latitude = Number(latRaw);
  const longitude = Number(lngRaw);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }

  return { latitude, longitude };
}

export type SiteSocialLink = {
  name: "Facebook" | "Instagram" | "TikTok" | "Snapchat" | "TripAdvisor" | "WhatsApp";
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  hoverBg: string;
};

export function getSiteSetting(
  settings: SiteSettings | null,
  key: string,
): string | null {
  const value = settings?.[key]?.trim();

  return value && value !== "#" ? value : null;
}

export function getHttpUrl(value: string | null): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function getWhatsAppUrl(
  phoneNumber: string | null,
  message?: string,
): string | null {
  const digits = phoneNumber?.replace(/\D/g, "") ?? "";

  if (!/^\d{7,15}$/.test(digits)) {
    return null;
  }

  const url = new URL(`https://wa.me/${digits}`);

  if (message) {
    url.searchParams.set("text", message);
  }

  return url.toString();
}

export function getTelHref(phoneNumber: string | null): string | null {
  if (!phoneNumber) {
    return null;
  }

  const normalizedNumber = phoneNumber.replace(/[^\d+]/g, "");
  const digits = normalizedNumber.replace(/\D/g, "");

  return /^\+?\d+$/.test(normalizedNumber) && digits.length >= 7
    ? `tel:${normalizedNumber}`
    : null;
}

export function getMailtoHref(email: string | null): string | null {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return null;
  }

  return `mailto:${email}`;
}

export function getSiteSocialLinks(
  settings: SiteSettings | null,
): SiteSocialLink[] {
  const links: SiteSocialLink[] = [
    {
      name: "Facebook",
      href: getHttpUrl(getSiteSetting(settings, "site.social.facebookUrl")) ?? "",
      icon: FacebookIcon,
      hoverBg: "hover:bg-[#1877F2]",
    },
    {
      name: "Instagram",
      href: getHttpUrl(getSiteSetting(settings, "site.social.instagramUrl")) ?? "",
      icon: InstagramIcon,
      hoverBg: "hover:bg-[#E4405F]",
    },
    {
      name: "TikTok",
      href: getHttpUrl(getSiteSetting(settings, "site.social.tiktokUrl")) ?? "",
      icon: TikTokIcon,
      hoverBg: "hover:bg-[#111111]",
    },
    {
      name: "Snapchat",
      href: getHttpUrl(getSiteSetting(settings, "site.social.snapchatUrl")) ?? "",
      icon: SnapchatIcon,
      hoverBg: "hover:bg-[#FFFC00]",
    },
    {
      name: "TripAdvisor",
      href:
        getHttpUrl(getSiteSetting(settings, "site.social.tripAdvisorUrl")) ?? "",
      icon: TripAdvisorIcon,
      hoverBg: "hover:bg-[#00AA6C]",
    },
    {
      name: "WhatsApp",
      href:
        getWhatsAppUrl(
          getSiteSetting(settings, "site.contact.whatsappNumber"),
        ) ?? "",
      icon: WhatsAppIcon,
      hoverBg: "hover:bg-[#25D366]",
    },
  ];

  return links.filter((link) => Boolean(link.href));
}

export type { SiteSetting };
