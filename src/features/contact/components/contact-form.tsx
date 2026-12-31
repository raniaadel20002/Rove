"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, type Variants, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageSquare, Phone, User } from "lucide-react";

import { WhatsAppIcon } from "@/src/shared/components/icons";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getSiteSetting,
  getWhatsAppUrl,
} from "@/src/shared/config/site-settings";

const formVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export function ContactForm() {
  const [form, setForm] = useState({ name: "", whatsapp: "", message: "" });
  const t = useTranslations("ContactPage.form");
  const shouldReduceMotion = useReducedMotion();
  const settings = useSiteSettings();
  const brandName = getSiteSetting(settings, "site.brand.name") || "ROVE Egypt";
  const whatsappNumber = getSiteSetting(
    settings,
    "site.contact.whatsappNumber",
  );
  const whatsappHref = getWhatsAppUrl(whatsappNumber);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.whatsapp.trim() || !form.message.trim()) return;

    const message = t("whatsappMessage", {
      brand: brandName ?? "",
      name: form.name.trim(),
      whatsapp: form.whatsapp.trim(),
      message: form.message.trim(),
    });
    const href = getWhatsAppUrl(whatsappNumber, message);

    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
    }
  };

  if (!whatsappHref) {
    return null;
  }

  return (
    <motion.div
      variants={formVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate="show"
      className="overflow-hidden rounded-[26px] border border-[#e1e6e3] bg-white shadow-[0_14px_40px_rgba(24,35,33,0.05)]"
    >
      {/* Top Editorial Header Strip */}
      <div className="border-b border-[#e1e6e3] bg-[#f4f6f4] px-6 py-7 sm:px-9 sm:py-8">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0b695d]">
          <span className="size-2 rounded-full bg-[#0d8870]" />
          {t("eyebrow")}
        </span>
        <h2 className="font-heading mt-3 text-2xl font-bold tracking-[-0.04em] text-[#182321] sm:text-[32px]">
          {t("title")}
        </h2>
        <p className="mt-2.5 max-w-[560px] text-sm leading-relaxed text-[#626d6b] sm:text-base">
          {t("description")}
        </p>
      </div>

      {/* Form Body */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5 p-6 sm:p-9"
        noValidate
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Name Field */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-name"
              className="text-xs font-bold uppercase tracking-[0.1em] text-[#51635e]"
            >
              {t("fields.name.label")}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#626d6b]">
                <User size={17} />
              </span>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder={t("fields.name.placeholder")}
                className="w-full rounded-[14px] border border-[#e1e6e3] bg-[#f6f8f6] py-3.5 pl-11 pr-4 text-sm font-medium text-[#182321] outline-none transition-colors placeholder:text-[#626d6b]/70 focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
              />
            </div>
          </div>

          {/* WhatsApp Field */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="contact-whatsapp"
              className="text-xs font-bold uppercase tracking-[0.1em] text-[#51635e]"
            >
              {t("fields.whatsapp.label")}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#626d6b]">
                <Phone size={17} />
              </span>
              <input
                id="contact-whatsapp"
                name="whatsapp"
                type="tel"
                required
                value={form.whatsapp}
                onChange={handleChange}
                placeholder={t("fields.whatsapp.placeholder")}
                className="w-full rounded-[14px] border border-[#e1e6e3] bg-[#f6f8f6] py-3.5 pl-11 pr-4 text-sm font-medium text-[#182321] outline-none transition-colors placeholder:text-[#626d6b]/70 focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
              />
            </div>
          </div>
        </div>

        {/* Message Field */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-message"
            className="text-xs font-bold uppercase tracking-[0.1em] text-[#51635e]"
          >
            {t("fields.message.label")}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-4 text-[#626d6b]">
              <MessageSquare size={17} />
            </span>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              value={form.message}
              onChange={handleChange}
              placeholder={t("fields.message.placeholder")}
              className="w-full resize-none rounded-[14px] border border-[#e1e6e3] bg-[#f6f8f6] py-3.5 pl-11 pr-4 text-sm font-medium text-[#182321] outline-none transition-colors placeholder:text-[#626d6b]/70 focus:border-[#0b695d] focus:bg-white focus:ring-4 focus:ring-[#0b695d]/10"
            />
          </div>
        </div>

        {/* Submit Action */}
        <div className="pt-2">
          <button
            id="contact-submit-btn"
            type="submit"
            className="group flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#d4f83f] px-7 py-4 text-sm font-bold text-[#182321] transition-all hover:-translate-y-0.5 hover:bg-[#c4ee1e] active:scale-[0.99] cursor-pointer sm:w-auto sm:text-base"
          >
            <WhatsAppIcon className="size-4.5 text-[#182321]" />
            <span>{t("submit")}</span>
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </button>
        </div>
      </form>
    </motion.div>
  );
}
