import {
  adToBs, bsToAd, daysInBsMonth, DateOutOfRangeError,
  getBsMonthNameNepali, toNepaliDigits, type BSDate,
} from "bikram-sambat-ts";

export type CalendarMode = "AD" | "BS";
const iso = (date: Date) => date.toISOString().slice(0, 10);
const utc = (year: number, month: number, day: number) => new Date(Date.UTC(year, month - 1, day));
export const englishMonth = (date: string) => new Date(date).toLocaleDateString("en-GB", {
  timeZone: "UTC", month: "long", year: "numeric",
});
export const nepaliMonth = (date: BSDate) => getBsMonthNameNepali(date.month) + " " + toNepaliDigits(date.year);

export function nepaliDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  try {
    const bs = adToBs(new Date(year, month - 1, day));
    // Match the academic calendar's verified conversion range.
    return bs.year >= 2000 && bs.year <= 2084 ? bs : null;
  } catch (error) {
    if (error instanceof DateOutOfRangeError) return null;
    throw error;
  }
}

function englishDate(year: number, month: number, day: number) {
  const date = bsToAd({ year, month, day });
  return iso(utc(date.getFullYear(), date.getMonth() + 1, date.getDate()));
}

export function monthGrid(selected: string, mode: CalendarMode) {
  const bs = mode === "BS" ? nepaliDate(selected) : null;
  const start = bs ? englishDate(bs.year, bs.month, 1) : selected.slice(0, 7) + "-01";
  const first = new Date(start);
  const length = bs ? daysInBsMonth(bs.year, bs.month) : utc(first.getUTCFullYear(), first.getUTCMonth() + 2, 0).getUTCDate();
  const days = Array.from({ length }, (_, i) => {
    const ad = iso(utc(first.getUTCFullYear(), first.getUTCMonth() + 1, first.getUTCDate() + i));
    return { ad, bs: nepaliDate(ad) };
  });
  function adjacent(delta: number) {
    if (bs) {
      const month = utc(bs.year, bs.month + delta, 1);
      const year = month.getUTCFullYear();
      return year >= 2000 && year <= 2084 ? englishDate(year, month.getUTCMonth() + 1, 1) : null;
    }
    const date = utc(first.getUTCFullYear(), first.getUTCMonth() + 1 + delta, 1);
    return date.getUTCFullYear() >= 1950 && date.getUTCFullYear() <= 2100 ? iso(date) : null;
  }
  return { days, offset: first.getUTCDay(), previous: adjacent(-1), next: adjacent(1) };
}
