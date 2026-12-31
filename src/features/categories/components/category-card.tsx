"use client";

import { Link } from "@/src/i18n/navigation";
import { AppImage } from "@/src/shared/components/app-image";
import type { TripType } from "@/src/features/categories/types/trip-type";
import styles from "@/src/features/home/styles/rove-home.module.css";

interface CategoryCardProps {
  tripType: TripType;
  subtitle?: string;
  isSelected?: boolean;
  onSelect?: (typeId: number) => void;
}

export function CategoryCard({
  tripType,
  subtitle = "Explore trips",
  isSelected = false,
  onSelect,
}: CategoryCardProps) {
  const cardClass = `${styles.typeCard} ${isSelected ? styles.typeCardActive : ""}`;

  const innerContent = (
    <>
      <div className={styles.typeVisual}>
        <AppImage
          src={tripType.imageUrl}
          alt={tripType.name.trim()}
          fill
          unoptimized
          draggable={false}
          sizes="(max-width: 580px) 50vw, (max-width: 880px) 33vw, 17vw"
          className="object-cover object-center select-none"
        />
      </div>

      <div className={styles.typeInfo}>
        <h3 className="truncate">{tripType.name.trim()}</h3>
        <span className="truncate">{subtitle}</span>
      </div>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(tripType.id)}
        aria-pressed={isSelected}
        className={cardClass}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <Link
      href={`/trips?typeId=${tripType.id}`}
      draggable={false}
      className={cardClass}
    >
      {innerContent}
    </Link>
  );
}
