"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getSiteSetting,
  getWhatsAppUrl,
} from "@/src/shared/config/site-settings";
import { ContactBreadcrumb } from "./contact-breadcrumb";
import { ContactForm } from "./contact-form";
import { ContactHero } from "./contact-hero";
import { ContactInfo } from "./contact-info";
import { ContactMap } from "./contact-map";
import { ContactSocial } from "./contact-social";

export function ContactSection() {
  const settings = useSiteSettings();
  const hasWhatsapp = Boolean(
    getWhatsAppUrl(getSiteSetting(settings, "site.contact.whatsappNumber")),
  );
  const t = useTranslations("ContactPage.form");
  const navT = useTranslations("Navigation");

  return (
    <div className="min-h-screen bg-white text-[#182321]">
      <ContactHero />

      <main className="mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] sm:py-14 lg:w-[calc(100%-104px)] lg:py-16">
        <ContactBreadcrumb />

        {/* Horizontal Quick-Reach Channels Strip */}
        <ContactInfo />

        {/* Asymmetric Split: Writing Canvas + Dark Concierge & Map */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
          <div>
            {hasWhatsapp ? (
              <ContactForm />
            ) : (
              <div className="flex h-full flex-col justify-between rounded-[26px] border border-[#e1e6e3] bg-[#f4f6f4] p-7 sm:p-10">
                <div>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0b695d]">
                    <span className="size-2 rounded-full bg-[#0d8870]" />
                    <span>{t("eyebrow")}</span>
                  </span>
                  <h2 className="font-heading mt-3 text-2xl font-bold tracking-[-0.04em] text-[#182321] sm:text-3xl">
                    {t("title")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#626d6b] sm:text-base">
                    {t("unavailableDescription")}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/trips"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#d4f83f] px-6 py-3 text-sm font-bold text-[#182321] transition-colors hover:bg-[#c4ee1e]"
                  >
                    {navT("trips")} →
                  </Link>
                  <Link
                    href="/faq"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#cad4ce] bg-white px-6 py-3 text-sm font-bold text-[#182321] transition-colors hover:bg-[#182321] hover:text-white"
                  >
                    {navT("faq")}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <ContactSocial />
            <ContactMap />
          </div>
        </div>
      </main>
    </div>
  );
}
