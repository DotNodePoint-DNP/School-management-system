"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, GraduationCap, CalendarCheck, Landmark, House } from "lucide-react";
import { matchDashboardPath, moduleHref, modulesForPermissions } from "@/modules/dashboard/components/Navigation";

const shortcuts = [
  { href: "/dashboard", label: "Home", icon: LayoutGrid },
  { href: "/dashboard/Admission-Enrollment", label: "Students", icon: GraduationCap },
  { href: "/dashboard/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/dashboard/finance", label: "Finance", icon: Landmark },
  { href: "/dashboard/family", label: "Family", icon: House },
];

export function QuickAccessBar({ permissions }: { permissions: string[] }) {
  const pathname = usePathname();
  const modules = modulesForPermissions(permissions);
  const current = matchDashboardPath(modules, pathname);
  return (
    <nav
      aria-label="Quick access"
      className="flex shrink-0 justify-center gap-1 border-t border-line bg-panel px-2 pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      {shortcuts
        .filter((s) => s.href === "/dashboard" || modules.some(m => moduleHref(m) === s.href))
        .map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (current && moduleHref(current.module) === href);
          return (
            <Link
              aria-current={active ? "page" : undefined}
              key={href}
              href={href}
              className={
                "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-md px-1 text-[10px] " +
                (active ? "bg-mint font-semibold text-ink" : "text-muted")
              }
            >
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </Link>
          );
        })}
    </nav>
  );
}
