"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { AppImage } from "@/src/shared/components/app-image";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function HomeAboutSection() {
  const t = useTranslations("RoveHome.about");
  const points = [t("point1"), t("point2"), t("point3")];

  return (
    <section
      id="about"
      className={`${styles.section} ${styles.wrap} ${styles.about}`}
    >
      <div className={styles.aboutVisual}>
        <AppImage
          src="/images/rove/guide.webp"
          alt={t("imageAlt")}
          fill
          sizes="(max-width: 580px) 100vw, 52vw"
          className="object-cover object-center"
        />
      </div>

      <div>
        <p className={styles.eyebrow}>
          <span className={styles.eyebrowDot} aria-hidden="true" />
          <span>{t("eyebrow")}</span>
        </p>

        <h2>
          {t("titleLine1")}
          <br />
          {t("titlePrefix2")} <em>{t("titleHighlight")}</em>
        </h2>

        <p className={styles.aboutCopyLead}>{t("p1")}</p>
        <p className={styles.aboutCopyLead}>{t("p2")}</p>

        <div className={styles.aboutPoints}>
          {points.map((point) => (
            <div key={point}>
              <span aria-hidden="true">✳</span>
              {point}
            </div>
          ))}
        </div>

        <Link href="/contact-us" className={`${styles.btn} ${styles.outline}`}>
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}
