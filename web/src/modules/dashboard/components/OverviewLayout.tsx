import type { ReactNode } from "react";
import { SchoolCalendar } from "./SchoolCalendar";

export function OverviewLayout({ children }: { children: ReactNode }) {
  return (
    <div className="@container/overview">
      <div className="grid items-start gap-5 @min-[48rem]/overview:grid-cols-[minmax(0,1fr)_minmax(20rem,38%)]">
        <div className="min-w-0 @min-[48rem]/overview:col-start-2 @min-[48rem]/overview:row-start-1">
          <SchoolCalendar />
        </div>
        <div className="min-w-0 @min-[48rem]/overview:col-start-1 @min-[48rem]/overview:row-start-1">
          {children}
        </div>
      </div>
    </div>
  );
}
