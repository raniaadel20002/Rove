"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { AppImage } from "@/src/shared/components/app-image";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function HomeToursBand() {
  const t = useTranslations("RoveHome.toursBand");

  return (
    <div className={styles.toursBandWrap}>
      <section id="tours-spotlight" className={styles.toursBand}>
        <div className={styles.toursPhoto}>
          <AppImage
            src="/images/rove/heroes/hero-trips.webp"
            alt={t("imageAlt")}
            fill
            sizes="(max-width: 580px) 100vw, 55vw"
            className="object-cover object-center"
          />
        </div>

        <div className={styles.toursContent}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden="true" />
            <span>{t("eyebrow")}</span>
          </p>

          <h2>
            {t("titleLine1")}
            <br />
            {t("titleLine2")}
            <br />
            <em>{t("titleHighlight")}</em>
          </h2>

          <p className={styles.toursLead}>{t("description")}</p>

          <Link href="/trips" className={`${styles.btn} ${styles.coral}`}>
            {t("cta")}
          </Link>
        </div>
      </section>
    </div>
  );
}
