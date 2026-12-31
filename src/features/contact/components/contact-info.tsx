"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { motion, type Variants, useReducedMotion } from "framer-motion";
import type { ComponentType, SVGProps } from "react";

import { WhatsAppIcon } from "@/src/shared/components/icons";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getFormattedAddress,
  getHttpUrl,
  getMailtoHref,
  getSiteSetting,
  getTelHref,
  getWhatsAppUrl,
} from "@/src/shared/config/site-settings";

type ContactCard = {
  id: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  label: string;
  value: string;
  subValue?: string;
  href?: string;
};

const infoContainerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const infoCardVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export function ContactInfo() {
  const t = useTranslations("ContactPage.info");
  const shouldReduceMotion = useReducedMotion();
  const settings = useSiteSettings();
  const cards: ContactCard[] = [];

  const primaryPhone = getSiteSetting(
    settings,
    "site.contact.phones.primary",
  );
  const primaryPhoneDisplay = getSiteSetting(
    settings,
    "site.contact.phones.primaryDisplay",
  );
  const primaryPhoneHref = getTelHref(primaryPhone);

  if (primaryPhoneHref && primaryPhoneDisplay) {
    cards.push({
      id: "phone",
      icon: Phone,
      label: t("phone.label"),
      value: primaryPhoneDisplay,
      href: primaryPhoneHref,
    });
  }

  const secondaryPhone = getSiteSetting(
    settings,
    "site.contact.phones.secondary",
  );
  const secondaryPhoneDisplay = getSiteSetting(
    settings,
    "site.contact.phones.secondaryDisplay",
  );
  const secondaryPhoneHref = getTelHref(secondaryPhone);

  if (secondaryPhoneHref && secondaryPhoneDisplay) {
    cards.push({
      id: "phone-secondary",
      icon: Phone,
      label: t("phone.label"),
      value: secondaryPhoneDisplay,
      href: secondaryPhoneHref,
    });
  }

  const whatsappNumber = getSiteSetting(
    settings,
    "site.contact.whatsappNumber",
  );
  const whatsappHref = getWhatsAppUrl(whatsappNumber);

  if (whatsappHref && whatsappNumber) {
    cards.push({
      id: "whatsapp",
      icon: WhatsAppIcon,
      label: t("whatsapp.label"),
      value: whatsappNumber,
      href: whatsappHref,
    });
  }

  const primaryEmail = getSiteSetting(
    settings,
    "site.contact.emails.primary",
  );
  const primaryEmailHref = getMailtoHref(primaryEmail);

  if (primaryEmail && primaryEmailHref) {
    cards.push({
      id: "email",
      icon: Mail,
      label: t("email.label"),
      value: primaryEmail,
      href: primaryEmailHref,
    });
  }

  const secondaryEmail = getSiteSetting(
    settings,
    "site.contact.emails.secondary",
  );
  const secondaryEmailHref = getMailtoHref(secondaryEmail);

  if (secondaryEmail && secondaryEmailHref) {
    cards.push({
      id: "email-secondary",
      icon: Mail,
      label: t("email.label"),
      value: secondaryEmail,
      href: secondaryEmailHref,
    });
  }

  const address = getFormattedAddress(settings);
  const street = getSiteSetting(settings, "site.contact.address.street");
  const city = getSiteSetting(settings, "site.contact.address.city");
  const countryCode = getSiteSetting(settings, "site.contact.address.countryCode");
  const subLocation = [
    street,
    city,
    countryCode ? `(${countryCode})` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const mapsUrl = getHttpUrl(
    getSiteSetting(settings, "site.contact.mapsUrl"),
  );

  if (address) {
    cards.push({
      id: "location",
      icon: MapPin,
      label: t("location.label"),
      value: address,
      subValue: subLocation || undefined,
      href: mapsUrl ?? undefined,
    });
  }

  if (cards.length === 0) {
    return null;
  }

  const gridColsClass =
    cards.length === 1
      ? "lg:grid-cols-1 max-w-md"
      : cards.length === 2
        ? "lg:grid-cols-2"
        : cards.length === 3 || cards.length === 6
          ? "lg:grid-cols-3"
          : "lg:grid-cols-4";

  return (
    <motion.div
      variants={infoContainerVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="show"
      className={`mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${gridColsClass}`}
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const cardClass =
          "group relative flex min-h-[112px] flex-col justify-between overflow-hidden rounded-[20px] border border-[#dce4de] bg-[#eef3ef]/70 p-5 transition-all duration-200";

        if (!card.href) {
          return (
            <motion.div
              key={card.id}
              variants={infoCardVariants}
              className={cardClass}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#51635e]">
                  {card.label}
                </span>
                <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#0b695d]">
                  <Icon className="size-4" />
                </span>
              </div>
              <div className="mt-4">
                <span className="block break-words text-sm font-bold leading-snug text-[#182321]">
                  {card.value}
                </span>
                {card.subValue ? (
                  <span className="mt-1 block text-xs font-medium text-[#51635e]">
                    {card.subValue}
                  </span>
                ) : null}
              </div>
            </motion.div>
          );
        }

        const opensNewTab = card.href.startsWith("http");

        return (
          <motion.a
            key={card.id}
            variants={infoCardVariants}
            href={card.href}
            target={opensNewTab ? "_blank" : undefined}
            rel={opensNewTab ? "noopener noreferrer" : undefined}
            className={`${cardClass} hover:-translate-y-0.5 hover:border-[#0b695d] hover:bg-white hover:shadow-[0_14px_30px_rgba(24,35,33,0.07)]`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#51635e]">
                {card.label}
              </span>
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#0b695d] transition-colors group-hover:bg-[#182321] group-hover:text-[#d4f83f]">
                <Icon className="size-4" />
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <span className="block break-words text-sm font-bold leading-snug text-[#182321] transition-colors group-hover:text-[#0b695d]">
                  {card.value}
                </span>
                {card.subValue ? (
                  <span className="mt-1 block truncate text-xs font-medium text-[#51635e]">
                    {card.subValue}
                  </span>
                ) : null}
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-[#626d6b] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0b695d]"
              />
            </div>
          </motion.a>
        );
      })}
    </motion.div>
  );
}
