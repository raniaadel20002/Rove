"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

import { AppImage } from "@/src/shared/components/app-image";
import { ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { useQuestionsQuery } from "@/src/features/faq/api/get-questions";
import { WhatsAppIcon } from "@/src/shared/components/icons";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import {
  getSiteSetting,
  getWhatsAppUrl,
} from "@/src/shared/config/site-settings";

function FaqSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-[60px] animate-pulse rounded-2xl border border-[#e1e6e3] bg-[#f4f6f4]"
        />
      ))}
    </div>
  );
}

export function FaqPage() {
  const [openItems, setOpenItems] = useState<Set<number>>(() => new Set([1]));
  const [searchQuery, setSearchQuery] = useState("");
  const t = useTranslations("FaqPage");
  const tHomeHero = useTranslations("RoveHome.hero");
  const faqT = useTranslations("FAQ");
  const settings = useSiteSettings();
  const whatsappHref = getWhatsAppUrl(
    getSiteSetting(settings, "site.contact.whatsappNumber"),
    "Hello! I have a question about your tours and activities.",
  );
  const { data: questions, isLoading, isError } = useQuestionsQuery({ pageSize: 50 });

  const activeQuestions = questions ?? [];

  const filteredQuestions = activeQuestions.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      item.text.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q)
    );
  });

  function toggleItem(id: number) {
    setOpenItems((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-white text-[#182321]">
      <section className="relative flex min-h-[360px] w-full items-center overflow-hidden bg-[#182321] sm:min-h-[420px] lg:min-h-[470px]">
        <AppImage
          src="/images/rove/hero-v2.webp"
          alt={tHomeHero("imageAlt")}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#182321]/54 via-[#182321]/20 to-transparent"
        />

        <div className="relative z-10 mx-auto w-[calc(100%-32px)] max-w-[1330px] py-10 sm:w-[calc(100%-48px)] lg:w-[calc(100%-104px)]">
          <div className="max-w-[700px] text-left">
            <h1 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[50px]">
              {t("hero.title")}
            </h1>

            <p className="mt-4 max-w-[580px] text-sm font-normal leading-relaxed text-[#f4f6f4] drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] sm:text-base lg:text-[17px]">
              {t("hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      <main className="py-8 sm:py-12 lg:py-14">
        <div className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center justify-center gap-1.5 text-xs font-medium text-[#626d6b] sm:text-sm"
          >
            <Link href="/" className="transition-colors hover:text-[#0b695d]">
              {t("breadcrumb.home")}
            </Link>
            <ChevronRight size={14} className="text-[#b4c4bc]" />
            <span className="font-semibold text-[#182321]">
              {t("breadcrumb.faq")}
            </span>
          </nav>

          <div className="relative mx-auto mb-10 max-w-[560px]">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#626d6b]">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="w-full rounded-2xl border border-[#e1e6e3] bg-white py-3.5 pl-11 pr-11 text-sm text-[#182321] shadow-[0_8px_24px_rgba(24,35,33,0.06)] outline-none transition-all placeholder:text-[#626d6b] focus:border-[#0b695d] focus:ring-4 focus:ring-[#0b695d]/10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={t("search.clearSearch")}
                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3.5 text-[#626d6b] transition-colors hover:text-[#182321]"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="relative mx-auto max-w-[1200px]">
            <section className="relative z-10 mx-auto max-w-[820px]">
              <div className="mb-6 flex flex-col items-center gap-2 text-center">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0b695d]">
                  {t("list.eyebrow")}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <h2 className="font-heading text-2xl font-bold tracking-tight text-[#182321] sm:text-[28px]">
                    {t("list.title")}
                  </h2>
                  <span className="rounded-full border border-[#e1e6e3] bg-white px-3 py-1.5 text-xs font-bold text-[#626d6b]">
                    {t("list.answerCount", { count: filteredQuestions.length })}
                  </span>
                </div>
              </div>
              {isLoading && !questions ? (
                <FaqSkeleton />
              ) : isError && !questions ? (
                <div className="rounded-3xl border border-dashed border-[#cad4ce] bg-[#f4f6f4] p-8 text-center sm:p-12">
                  <p className="text-sm font-medium text-[#626d6b]">
                    {faqT("error")}
                  </p>
                </div>
              ) : activeQuestions.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#cad4ce] bg-[#f4f6f4] p-8 text-center sm:p-12">
                  <p className="text-sm font-medium text-[#626d6b]">
                    {faqT("empty")}
                  </p>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-[#cad4ce] bg-[#f4f6f4] p-8 text-center sm:p-12">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#626d6b] shadow-xs">
                    <Search size={22} />
                  </div>
                  <h3 className="text-base font-bold text-[#182321]">
                    {t("search.noResults")} &ldquo;{searchQuery}&rdquo;
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#182321] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0b695d]"
                  >
                    {t("search.clearSearch")}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredQuestions.map((item) => {
                    const isOpen = openItems.has(item.id);

                    return (
                      <article
                        key={item.id}
                        className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                          isOpen
                            ? "border-[#b4c4bc] shadow-[0_8px_28px_rgba(24,35,33,0.08)]"
                            : "border-[#e1e6e3] shadow-[0_2px_8px_rgba(24,35,33,0.03)] hover:border-[#b4c4bc]"
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-answer-${item.id}`}
                          onClick={() => toggleItem(item.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4.5 text-left sm:px-6"
                        >
                          <span
                            className={`text-left text-[15px] font-bold transition-colors sm:text-base ${
                              isOpen
                              ? "text-[#0b695d]"
                              : "text-[#182321] group-hover:text-[#0b695d]"
                            }`}
                          >
                            {item.text}
                          </span>
                          <ChevronDown
                            size={20}
                            strokeWidth={2.4}
                            className={`shrink-0 transition-transform duration-300 ${
                              isOpen
                                ? "rotate-180 text-[#0b695d]"
                                : "text-[#626d6b] group-hover:text-[#182321]"
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen ? (
                            <motion.div
                              id={`faq-answer-${item.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeOut" }}
                            >
                              <div className="border-t border-[#e1e6e3] bg-[#f4f6f4] px-5 pb-5 pt-4 sm:px-6">
                                <p className="text-sm font-normal leading-7 text-[#626d6b] sm:text-[14.5px]">
                                  {item.answer}
                                </p>
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {whatsappHref ? (
          <div className="relative mt-16 overflow-hidden rounded-3xl border border-[#e1e6e3] bg-[#eef3ef] p-6 shadow-[0_12px_35px_rgba(24,35,33,0.06)] sm:mt-20 sm:p-10 lg:p-12">
            <div className="relative flex flex-col items-center justify-between gap-6 sm:gap-8 lg:flex-row">
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-5 sm:text-left">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-md shadow-emerald-500/25">
                  <WhatsAppIcon className="size-7" />
                </div>
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#0b695d]">
                    {t("support.eyebrow")}
                  </p>
                  <h3 className="font-heading text-xl font-bold tracking-tight text-[#182321] sm:text-2xl">
                    {t("support.title")}
                  </h3>
                  <p className="mt-2 max-w-[620px] text-xs leading-relaxed text-[#626d6b] sm:text-sm">
                    {t("support.subtitle")}
                  </p>
                </div>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-[#1ebe5d] hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <WhatsAppIcon className="size-5" />
                <span>{t("support.button")}</span>
              </a>
            </div>
          </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
