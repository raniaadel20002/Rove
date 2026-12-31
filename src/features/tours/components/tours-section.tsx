"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { useTripTypesQuery } from "@/src/features/categories/api/get-trip-types";
import { useTripsQuery } from "@/src/features/tours/api/get-trips";
import { HomeTourCard } from "@/src/features/tours/components/home-tour-card";
import styles from "@/src/features/home/styles/rove-home.module.css";

interface ToursSectionProps {
  selectedTypeId?: number;
  onSelectType?: (typeId: number | undefined) => void;
}

export function ToursSection({
  selectedTypeId: controlledTypeId,
  onSelectType,
}: ToursSectionProps = {}) {
  const t = useTranslations("RoveHome.experiences");
  const [internalTypeId, setInternalTypeId] = useState<number | undefined>(
    undefined,
  );

  const isControlled = onSelectType !== undefined;
  const selectedTypeId = isControlled ? controlledTypeId : internalTypeId;
  const setSelectedTypeId = isControlled ? onSelectType : setInternalTypeId;

  const { data: tripTypes } = useTripTypesQuery();
  const { data: trips, isLoading } = useTripsQuery({
    pageSize: 6,
    typeId: selectedTypeId,
  });

  const visibleTrips = trips ? trips.slice(0, 6) : [];
  const activeType = tripTypes?.find((tt) => tt.id === selectedTypeId);

  return (
    <section
      id="experiences"
      className={`${styles.section} ${styles.wrap} ${styles.experience}`}
    >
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

      <div className={styles.filterbar} aria-label="Filter experiences">
        <button
          type="button"
          onClick={() => setSelectedTypeId(undefined)}
          aria-pressed={selectedTypeId === undefined}
          className={`${styles.filter} ${
            selectedTypeId === undefined ? styles.filterActive : ""
          }`}
        >
          {t("allTrips")}
        </button>

        {tripTypes?.map((type) => {
          const isActive = selectedTypeId === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => setSelectedTypeId(type.id)}
              aria-pressed={isActive}
              className={`${styles.filter} ${isActive ? styles.filterActive : ""}`}
            >
              {type.name.trim()}
            </button>
          );
        })}
      </div>


      {isLoading && (
        <div className={styles.tripGrid}>
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className={`${styles.tripPhoto} animate-pulse rounded-[20px] sm:rounded-[24px] bg-[#edf2ec]`}
            />
          ))}
        </div>
      )}

      {!isLoading && visibleTrips.length > 0 && (
        <div className={styles.tripGrid}>
          {visibleTrips.map((trip) => (
            <HomeTourCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}

      {!isLoading && visibleTrips.length === 0 && (
        <div className={styles.empty}>
          <p>{t("noTrips")}</p>
          {selectedTypeId !== undefined && (
            <button
              type="button"
              onClick={() => setSelectedTypeId(undefined)}
              className={`${styles.btn} ${styles.outline} mt-[14px]`}
            >
              {t("resetFilters")}
            </button>
          )}
        </div>
      )}

      <div className={styles.tripBottom}>
        <p className={styles.tripNote}>{t("note")}</p>

        <Link
          href={selectedTypeId ? `/trips?typeId=${selectedTypeId}` : "/trips"}
          className={`${styles.btn} ${styles.outline}`}
        >
          {t("seeAll")}
        </Link>
      </div>
    </section>
  );
}
