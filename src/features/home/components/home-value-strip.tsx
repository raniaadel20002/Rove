"use client";

import { useTranslations } from "next-intl";

import styles from "@/src/features/home/styles/rove-home.module.css";

const ITEMS = [1, 2, 3, 4] as const;

export function HomeValueStrip() {
  const t = useTranslations("RoveHome.valueStrip");

  return (
    <section className={`${styles.valueStrip} ${styles.wrap}`}>
      {ITEMS.map((num) => (
        <div key={num} className={styles.valueStripItem}>
          <strong>{t(`item${num}Title`)}</strong>
          <small>{t(`item${num}Desc`)}</small>
        </div>
      ))}
    </section>
  );
}
