import { describe, expect, it } from "vitest";
import { monthGrid, nepaliDate } from "./calendar-dates";

describe("bilingual dashboard calendar", () => {
  it("renders the entire December without school records", () => {
    const grid = monthGrid("2026-12-18", "AD");
    expect(grid.days).toHaveLength(31);
    expect(grid.offset).toBe(2);
    expect(grid.days.every(day => day.bs?.year === 2083)).toBe(true);
    expect(new Set(grid.days.map(day => day.bs?.month)).size).toBe(2);
  });

  it("navigates complete Nepali months across the BS new year", () => {
    const grid = monthGrid("2026-04-20", "BS");
    expect(grid.days[0].bs).toEqual({ year: 2083, month: 1, day: 1 });
    expect(grid.days.at(-1)?.bs?.day).toBe(grid.days.length);
    expect(nepaliDate(grid.previous!)).toEqual({ year: 2082, month: 12, day: 1 });
    expect(nepaliDate(grid.next!)).toEqual({ year: 2083, month: 2, day: 1 });
    expect(monthGrid(grid.next!, "BS").previous).toBe(grid.days[0].ad);
  });

  it("keeps English dates available outside the verified BS range", () => {
    expect(monthGrid("2100-12-15", "AD").days).toHaveLength(31);
    expect(nepaliDate("2100-12-15")).toBeNull();
  });
});
