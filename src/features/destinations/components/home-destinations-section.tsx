"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { usePopularDestinationsQuery } from "@/src/features/destinations/api/get-popular-destinations";
import { AppImage } from "@/src/shared/components/app-image";
import { useSiteSettings } from "@/src/shared/components/site-settings-provider";
import { getSiteSetting } from "@/src/shared/config/site-settings";
import styles from "@/src/features/home/styles/rove-home.module.css";

export function HomeDestinationsSection() {
  const { data: destinations, isLoading, error } = usePopularDestinationsQuery();
  const t = useTranslations("RoveHome.destinations");
  const settings = useSiteSettings();
  const country = getSiteSetting(settings, "site.contact.address.country");
  const regionLabel = country ? country.toUpperCase() : t("defaultRegion");

  if (error || (!isLoading && (!destinations || destinations.length === 0))) {
    return null;
  }

  const bentoDestinations = (destinations ?? []).slice(0, 5);

  return (
    <section id="destinations" className={styles.destinationSection}>
      <div className={`${styles.wrap} ${styles.section}`}>
        <div className={styles.sectionHead}>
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

          <p className={styles.sectionHeadLead}>{t("subtitle")}</p>
        </div>

        {isLoading && (
          <div className={styles.destGrid}>
            <div
              className={`${styles.dest} ${styles.destLarge} animate-pulse !bg-[#dfe7e1]`}
            />
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`${styles.dest} animate-pulse !bg-[#dfe7e1]`}
              />
            ))}
          </div>
        )}

        {!isLoading && bentoDestinations.length > 0 && (
          <div
            className={styles.destGrid}
            style={
              bentoDestinations.length === 1
                ? { gridTemplateColumns: "1fr", gridTemplateRows: "320px" }
                : bentoDestinations.length === 2
                  ? { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "320px" }
                  : undefined
            }
          >
            {bentoDestinations.map((dest, index) => {
              const isLarge = index === 0 && bentoDestinations.length >= 3;

              return (
                <Link
                  key={dest.id}
                  href={`/trips?destinationId=${dest.id}`}
                  className={`${styles.dest} ${isLarge ? styles.destLarge : ""}`}
                >
                  <AppImage
                    src={dest.imageUrl}
                    alt={dest.name.trim()}
                    fill
                    unoptimized
                    sizes={
                      isLarge
                        ? "(max-width: 880px) 100vw, 45vw"
                        : "(max-width: 880px) 50vw, 28vw"
                    }
                    className="object-cover object-center"
                  />

                  <div className={styles.destShade} aria-hidden="true" />

                  <div className={styles.destContent}>
                    <span className={styles.destTag}>
                      {dest.tripsCount > 0
                        ? t("tripsCount", { count: dest.tripsCount })
                        : regionLabel}
                    </span>
                    <h3>{dest.name.trim()}</h3>
                    <p>{t("exploreCard")}</p>
                  </div>

                  <span className={styles.destArrow} aria-hidden="true">
                    +
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
