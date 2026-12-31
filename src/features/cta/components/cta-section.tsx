"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { AppImage } from "@/src/shared/components/app-image";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function CtaSection() {
  const t = useTranslations("RoveHome.finalCta");

  return (
    <div className={styles.finalCtaWrap}>
      <section id="contact" className={styles.finalCta}>
        <AppImage
          src="/images/rove/marsa.webp"
          alt=""
          fill
          sizes="(max-width: 1440px) 100vw, 1330px"
          className="z-0 object-cover object-[center_48%]"
        />

        <div className={styles.finalCtaShade} aria-hidden="true" />

        <div className={styles.ctaInner}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>{t("eyebrow")}</span>
            </p>

            <h2>
              {t("titleLine1")}
              <br />
              <em>{t("titleHighlight")}</em>
            </h2>
          </div>

          <div className={styles.ctaRight}>
            <p>{t("description")}</p>

            <Link href="/trips" className={`${styles.btn} ${styles.coral}`}>
              {t("cta")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
