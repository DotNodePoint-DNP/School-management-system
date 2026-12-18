"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { getBsMonthNameNepali, toNepaliDigits } from "bikram-sambat-ts";
import { englishMonth, monthGrid, nepaliDate, nepaliMonth, type CalendarMode } from "../calendar-dates";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { createApiClient } from "@/lib/api/client";
import { formatDate } from "@/modules/website/services/content";

const labels = {
  HOLIDAY: "Holiday", WORKING_DAY: "Make-up day", WEEKLY_OFF: "Weekly off", SCHOOL_DAY: "School day",
};
type Day = { ad: string; bs: string | null; kind: keyof typeof labels | null; name: string | null };
type SchoolEvent = {
  id: string; title: string; slug: string; startsAt: string; endsAt: string | null; isAllDay: boolean; venue: string | null;
};
type Month = { days: Day[]; events: SchoolEvent[] };
const schoolDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit",
});
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const nepaliWeekdays = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];
const control = "inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-line px-2 text-sm font-semibold hover:bg-background disabled:opacity-40";

export function SchoolCalendar() {
  const today = schoolDate.format(new Date());
  const [selected, setSelected] = useState(today);
  const [mode, setMode] = useState<CalendarMode>("AD");
  const grid = monthGrid(selected, mode);
  const months = [...new Set(grid.days.map(day => day.ad.slice(0, 7)))];
  const queries = useQueries({
    queries: months.map(month => ({
      queryKey: ["school-calendar", month],
      queryFn: () => createApiClient().get<Month>("/school-calendar/" + month),
      enabled: month >= "1950-01",
    })),
  });
  const records = new Map(queries.flatMap(q => q.data?.days ?? []).map(d => [d.ad, d]));
  const uniqueEvents = new Map(queries.flatMap(q => q.data?.events ?? []).map(e => [e.id, e]));
  const events = [...uniqueEvents.values()].map(event => ({
    ...event,
    startDay: schoolDate.format(new Date(event.startsAt)),
    endDay: schoolDate.format(new Date(event.endsAt ?? event.startsAt)),
  }));
  const day = records.get(selected);
  const selectedBs = nepaliDate(selected);
  const bsMonths = [...new Set(grid.days.flatMap(d => d.bs ? [nepaliMonth(d.bs)] : []))].join(" – ");
  const adMonths = months.map(month => englishMonth(month + "-01")).join(" – ");
  const selectedEvents = events.filter(e => e.startDay <= selected && selected <= e.endDay);

  return (
    <section aria-labelledby="school-calendar-title" className="rounded-xl border border-line bg-panel p-4 text-ink">
      <h2 id="school-calendar-title" className="flex items-center gap-2 text-lg font-semibold"><CalendarDays aria-hidden size={20} className="text-teal" />School calendar</h2>
      <div className="my-4 flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite">
          <h3 className="text-lg font-semibold" lang={mode === "BS" ? "ne" : "en"}>{mode === "BS" ? bsMonths : adMonths}</h3>
          <p className="text-sm text-muted" lang={mode === "BS" ? "en" : "ne"}>{mode === "BS" ? adMonths : bsMonths}</p>
        </div>
        <div role="group" aria-label="Calendar month system" className="flex gap-1">
          {(["AD", "BS"] as const).map(system => <button key={system} aria-pressed={mode === system}
            disabled={system === "BS" && !selectedBs} onClick={() => setMode(system)}
            className={control + (system === mode ? " bg-mint text-teal" : "")}>
            {system === "AD" ? "English (AD)" : "नेपाली (BS)"}</button>)}
        </div>
        <div className="flex gap-1">
          <button className={control} aria-label="Previous month" disabled={!grid.previous} onClick={() => grid.previous && setSelected(grid.previous)}><ChevronLeft aria-hidden size={16} /></button>
          <button className={control} onClick={() => setSelected(today)}>Today</button>
          <button className={control} aria-label="Next month" disabled={!grid.next} onClick={() => grid.next && setSelected(grid.next)}><ChevronRight aria-hidden size={16} /></button>
        </div>
      </div>
      {queries.some(q => q.isError) && <div role="alert" className="mb-3 text-sm">School schedules could not be loaded. <button className="font-semibold text-teal underline" onClick={() => queries.filter(q => q.isError).forEach(q => void q.refetch())}>Retry</button></div>}
        <div className="grid gap-4">
          <div className="min-w-0">
            <div className="grid grid-cols-7">
              {weekdays.map((label, i) => <span key={label} className="pb-2 text-center text-xs font-semibold text-muted">{label}<span lang="ne" className="block">{nepaliWeekdays[i]}</span></span>)}
              {Array.from({ length: grid.offset }, (_, i) => <span key={i} aria-hidden />)}
              {grid.days.map(item => {
                const event = events.find(e => e.startDay <= item.ad && item.ad <= e.endDay);
                const entry = records.get(item.ad);
                const status = entry?.name || (entry?.kind && entry.kind !== "SCHOOL_DAY" ? labels[entry.kind] : "");
                const ad = Number(item.ad.slice(-2));
                const bs = item.bs && toNepaliDigits(item.bs.day);
                const bsLabel = item.bs && bs + " " + nepaliMonth(item.bs);
                return <button key={item.ad} onClick={() => setSelected(item.ad)} aria-pressed={selected === item.ad} aria-current={item.ad === today ? "date" : undefined}
                  aria-label={[formatDate(item.ad), bsLabel, status, event?.title].filter(Boolean).join(", ")}
                  className={"flex min-h-14 min-w-0 flex-col items-center gap-1 overflow-hidden rounded-md border px-1 py-1.5 text-sm " +
                    (selected === item.ad ? "border-teal bg-mint text-teal" : "border-line/60 hover:bg-background")}>
                  <span className={item.ad === today ? "rounded-full bg-navy px-2 font-bold text-white" : "font-semibold"}>{mode === "BS" ? bs : ad}</span>
                  <span className="text-xs text-muted">{mode === "BS" ? ad : bs}{mode === "AD" && item.bs?.day === 1 && <span lang="ne" className="ml-1 hidden sm:inline">{getBsMonthNameNepali(item.bs.month)}</span>}</span>
                  {status && <span className="max-w-full truncate text-[10px] sm:text-xs">{status}</span>}
                  {event && <span className="size-1.5 rounded-full bg-teal sm:size-auto sm:max-w-full sm:truncate sm:bg-transparent sm:text-xs sm:text-teal"><span className="hidden sm:inline">{event.title}</span></span>}
                </button>;
              })}
            </div>
          </div>
          <div className="min-w-0 rounded-lg bg-background p-4 text-sm">
            <h3 className="font-semibold">{formatDate(selected)}</h3>
            {selectedBs && <p lang="ne" className="text-sm text-muted">{toNepaliDigits(selectedBs.day)} {nepaliMonth(selectedBs)}</p>}
            {day && <p className="mt-2">{day.kind ? labels[day.kind] : "Outside a configured academic year"}{day.name && " · " + day.name}</p>}
            <h4 className="mt-5 border-t border-line pt-4 font-semibold">Events on this day</h4>
            {selectedEvents.length ? <ul className="divide-y divide-line">{selectedEvents.map(event => <li key={event.id} className="py-2">
              <Link href={"/events/" + encodeURIComponent(event.slug)} className="break-words font-semibold text-teal underline">{event.title}</Link>
              <p className="mt-1 text-xs leading-5 text-muted">{event.isAllDay ? "All day · " : ""}{formatDate(event.startsAt, !event.isAllDay)}{event.endsAt && " – " + formatDate(event.endsAt, !event.isAllDay)}{event.venue && " · " + event.venue}</p>
            </li>)}</ul> : <p className="mt-2 text-muted">{day ? "No published events for this day." : queries.some(q => q.isFetching) ? "Loading school schedule…" : "School schedule unavailable."}</p>}
          </div>
        </div>
    </section>
  );
}
