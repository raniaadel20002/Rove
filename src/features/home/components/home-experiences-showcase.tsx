"use client";

import { useState } from "react";

import { HomeMotionReveal } from "@/src/features/home/components/home-motion";
import { CategoriesSection } from "@/src/features/categories/components/categories-section";
import { ToursSection } from "@/src/features/tours/components/tours-section";

export function HomeExperiencesShowcase() {
  const [selectedTypeId, setSelectedTypeId] = useState<number | undefined>(
    undefined,
  );

  function handleCategorySelect(typeId: number) {
    setSelectedTypeId((prev) => (prev === typeId ? undefined : typeId));
    const el = document.getElementById("experiences");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <HomeMotionReveal>
        <CategoriesSection
          selectedTypeId={selectedTypeId}
          onSelectType={handleCategorySelect}
        />
      </HomeMotionReveal>
      <HomeMotionReveal>
        <ToursSection
          selectedTypeId={selectedTypeId}
          onSelectType={setSelectedTypeId}
        />
      </HomeMotionReveal>
    </>
  );
}
