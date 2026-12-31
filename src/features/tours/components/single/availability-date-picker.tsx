"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, CalendarCheck } from "lucide-react";

// Map API day name strings to JS day-of-week index (0=Sun, 1=Mon…)
const DAY_NAME_TO_INDEX: Record<string, number> = {
  sunday: 0,
  dimanche: 0,
  sonntag: 0,
  воскресенье: 0,
  monday: 1,
  lundi: 1,
  montag: 1,
  понедельник: 1,
  tuesday: 2,
  mardi: 2,
  dienstag: 2,
  вторник: 2,
  wednesday: 3,
  mercredi: 3,
  mittwoch: 3,
  среда: 3,
  thursday: 4,
  jeudi: 4,
  donnerstag: 4,
  четверг: 4,
  friday: 5,
  vendredi: 5,
  freitag: 5,
  пятница: 5,
  saturday: 6,
  samedi: 6,
  samstag: 6,
  суббота: 6,
};

interface AvailabilityDatePickerProps {
  availableDays: string[]; // e.g. ["Saturday", "Friday", "Sunday"]
  selectedDate: Date | null;
  onDateSelect: (date: Date) => void;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function AvailabilityDatePicker({
  availableDays,
  selectedDate,
  onDateSelect,
}: AvailabilityDatePickerProps) {
  const locale = useLocale();
  const t = useTranslations("TripsPage.bookingModal.datePicker");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });

  const availableDayIndexes = new Set(
    availableDays
      .map((day) => DAY_NAME_TO_INDEX[day.trim().toLocaleLowerCase()])
      .filter((dayIndex) => dayIndex !== undefined),
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0-6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  const dayLabels = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
      new Date(Date.UTC(2024, 0, 7 + index)),
    ),
  );

  const prevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };
  const nextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  // Disable prev button if current view is current month
  const isPrevDisabled =
    year === today.getFullYear() && month === today.getMonth();

  const cells: (number | null)[] = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Pad to complete the last row
  while (cells.length % 7 !== 0) cells.push(null);

  const isDisabled = (day: number): boolean => {
    const date = new Date(year, month, day);
    date.setHours(0, 0, 0, 0);
    if (date < today) return true;
    if (!availableDayIndexes.has(date.getDay())) return true;
    return false;
  };

  const isSelected = (day: number): boolean => {
    if (!selectedDate) return false;
    const date = new Date(year, month, day);
    return isSameDay(date, selectedDate);
  };

  const isToday = (day: number): boolean => {
    const date = new Date(year, month, day);
    return isSameDay(date, today);
  };

  const availabilityText =
    availableDays.length === 7
      ? t("dailyDepartures")
      : t("departsOn", {
          days: availableDays
            .map((day) => {
              const dayIndex = DAY_NAME_TO_INDEX[day];
              return dayIndex === undefined
                ? day
                : new Intl.DateTimeFormat(locale, { weekday: "long" }).format(
                    new Date(Date.UTC(2024, 0, 7 + dayIndex)),
                  );
            })
            .join(", "),
        });

  return (
    <div className="w-full select-none">
      {/* Month navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={prevMonth}
          disabled={isPrevDisabled}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#182321] transition-colors hover:border-[#dce4de] hover:bg-white hover:text-[#0b695d] disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
          aria-label={t("previousMonth")}
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-heading text-sm font-bold tracking-[-0.02em] text-[#182321]">{monthLabel}</span>
        <button
          type="button"
          onClick={nextMonth}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#182321] transition-colors hover:border-[#dce4de] hover:bg-white hover:text-[#0b695d] cursor-pointer"
          aria-label={t("nextMonth")}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Day headers */}
      <div className="mb-2 grid grid-cols-7 text-center">
        {dayLabels.map((d) => (
          <span key={d} className="text-xs font-bold uppercase tracking-wider text-[#51635e]">
            {d}
          </span>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 gap-y-1.5 text-center">
        {cells.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} />;
          }

          const disabled = isDisabled(day);
          const selected = isSelected(day);
          const todayCell = isToday(day);

          return (
            <button
              key={day}
              type="button"
              disabled={disabled}
              onClick={() => onDateSelect(new Date(year, month, day))}
              className={`mx-auto flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-sm font-bold transition-all cursor-pointer
                ${selected ? "scale-105 bg-[#182321] text-[#d4f83f] shadow-[0_8px_20px_rgba(24,35,33,0.22)]" : ""}
                ${!selected && todayCell ? "border-2 border-[#0b695d] bg-[#eef3ef]/60 text-[#0b695d]" : ""}
                ${!selected && !todayCell && !disabled ? "text-[#182321] hover:scale-105 hover:bg-white hover:text-[#0b695d]" : ""}
                ${disabled ? "cursor-not-allowed font-normal text-[#626d6b]/45 line-through opacity-60" : ""}
              `}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Legend & Availability note */}
      <div className="mt-4 flex flex-col gap-2 border-t border-[#e1e6e3] pt-3 text-xs text-[#626d6b] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-[#0b695d]">
          <CalendarCheck size={14} className="shrink-0 text-[#0b695d]" />
          <span className="truncate">{availabilityText}</span>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#182321]" />
            <span>{t("selected")}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#cad4ce] line-through" />
            <span className="text-[#626d6b]">{t("unavailable")}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
