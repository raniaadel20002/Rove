"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { useQuestionsQuery } from "@/src/features/faq/api/get-questions";
import styles from "@/src/features/home/styles/rove-home.module.css";

function FaqSkeleton() {
  return (
    <div className={styles.accordion}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-[62px] animate-pulse rounded-[15px] border border-[#e4e8e4] bg-[#f8faf8] p-[19px]"
        >
          <div className="h-5 w-3/4 rounded bg-[#e4e8e4]" />
        </div>
      ))}
    </div>
  );
}

export function FaqSection() {
  const t = useTranslations("RoveHome.faq");
  const tFaq = useTranslations("FAQ");
  const { data: questions, isLoading, isError } = useQuestionsQuery({
    pageSize: 6,
  });
  const accordionRef = useRef<HTMLDivElement>(null);

  function handleDetailsToggle(currentId: number, isOpen: boolean) {
    if (!isOpen || !accordionRef.current) return;
    const allDetails = accordionRef.current.querySelectorAll("details");
    allDetails.forEach((el) => {
      if (el.dataset.faqId !== String(currentId) && el.open) {
        el.open = false;
      }
    });
  }

  return (
    <section
      id="faq"
      className={`${styles.section} ${styles.wrap} ${styles.faq}`}
    >
      <div>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span>{t("eyebrow")}</span>
        </p>

        <h2>
          {t("titlePrefix")} <em>{t("titleHighlight")}</em>
        </h2>

        <p className={styles.faqIntroLead}>{t("subtitle")}</p>

        <Link href="/contact-us" className={`${styles.btn} ${styles.outline}`}>
          {t("cta")}
        </Link>
      </div>

      <div ref={accordionRef} className={styles.accordion}>
        {isLoading && !questions ? (
          <FaqSkeleton />
        ) : isError && !questions ? (
          <p className="text-sm text-[#626d6b]">{tFaq("error")}</p>
        ) : questions && questions.length > 0 ? (
          questions.map((item, index) => (
            <details
              key={item.id}
              data-faq-id={item.id}
              open={index === 0}
              onToggle={(e) =>
                handleDetailsToggle(item.id, e.currentTarget.open)
              }
            >
              <summary>
                {item.text}
                <span aria-hidden="true" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))
        ) : (
          <p className="text-sm text-[#626d6b]">{tFaq("empty")}</p>
        )}
      </div>
    </section>
  );
}
