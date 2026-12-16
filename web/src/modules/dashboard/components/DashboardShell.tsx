// src/modules/dashboard/components/DashboardShell.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Book,
  ChevronRight,
  Menu,
  Settings,
  Users,
  Wallet,
  X,
  UserCog,
  CalendarFold,
  UserShield,
  type LucideIcon,
} from "lucide-react";
import {
  DASHBOARD_HREF,
  matchDashboardPath,
  sectionHref,
  type IconName,
  type NavModule,
} from "@/modules/dashboard/components/Navigation";

const ICONS: Record<IconName, LucideIcon> = {
  users: Users,
  userCog: UserCog,
  calandarFold: CalendarFold,
  book: Book,
  wallet: Wallet,
  settings: Settings,
  UserShield: UserShield,
};

type ShellUser = { displayName: string; roleLabel: string };

/* Replaced hardcoded hover/focus backgrounds with theme-aware tokens */
const row =
  "flex h-12 w-full min-w-0 items-center gap-3 px-5 text-[15px] outline-none transition-colors " +
  "focus-visible:bg-line focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal/50";

export function DashboardShell({
  modules,
  user,
  children,
}: {
  modules: NavModule[];
  user: ShellUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const match = matchDashboardPath(modules, pathname);
  const [expandedModule, setExpandedModule] = useState(match?.module.slug);

  const [previousPath, setPreviousPath] = useState(pathname);
  if (pathname !== previousPath) {
    setPreviousPath(pathname);
    setExpandedModule(match?.module.slug);
    setDrawerOpen(false);
  }
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const sidebar = (
    <SidebarContent
      modules={modules}
      activeModule={match?.module}
      activeSection={match?.section?.slug}
      expandedModule={expandedModule}
      onToggle={(slug) => setExpandedModule(open => open === slug ? undefined : slug)}
      onDashboardClick={() => {
        setExpandedModule(undefined);
        setDrawerOpen(false);
      }}
      user={user}
      onAccountPage={pathname === "/me"}
    />
  );

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden bg-background text-ink transition-colors duration-200">
      {/* Desktop sidebar: Theme-aware panel background and line border */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-panel md:flex lg:w-72">
        {sidebar}
      </aside>

      {/* Mobile drawer with backdrop */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85%] flex-col border-r border-line bg-panel shadow-xl">
            <button
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-2 top-2 z-10 rounded-md p-2 text-muted hover:text-ink"
            >
              <X className="size-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 flex items-center md:hidden border-b border-line bg-panel/90 backdrop-blur-md">
          <div className="flex h-16 items-center px-3 md:hidden">
            <button
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="rounded-md p-2 text-muted hover:bg-line hover:text-ink"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>

        <main className="min-w-0 flex-1 overflow-y-auto p-3 sm:p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  modules,
  activeModule,
  activeSection,
  expandedModule,
  onToggle,
  onDashboardClick,
  onAccountPage,
  user,
}: {
  modules: NavModule[];
  activeModule?: NavModule;
  activeSection?: string;
  expandedModule?: string;
  onToggle: (slug: string) => void;
  onDashboardClick: () => void;
  onAccountPage: boolean;
  user: ShellUser;
}) {
  return (
    <>
      {/* Header section in sidebar */}
      <div className="flex h-16 shrink-0 items-center border-b border-line px-2">
        <Link href={DASHBOARD_HREF} onNavigate={onDashboardClick} className={row + " font-semibold text-ink"}>
          Dashboard
        </Link>
      </div>
      <nav aria-label="Modules" className="flex-1 overflow-y-auto py-2">
        {modules.map((module) => {
          const Icon = ICONS[module.icon];
          const current = module.slug === activeModule?.slug;
          const expanded = module.slug === expandedModule;
          return (
            <div key={module.slug}>
              <button type="button"
                aria-expanded={expanded}
                onClick={() => onToggle(module.slug)}
                className={row + " text-left" + (current ? " bg-mint font-semibold text-ink" : " text-muted hover:bg-line/50 hover:text-ink")}>
                <Icon className="size-[18px] shrink-0" strokeWidth={1.75} />
                <span className="min-w-0 flex-1 truncate">{module.label}</span>
                <ChevronRight aria-hidden="true" className={expanded ? "size-4 rotate-90" : "size-4"} />
              </button>
              {expanded && (
                <ul aria-label={module.label + " sections"} className="ml-7 border-l border-line py-1">
                  {module.sections.map((section) => {
                    const selected = current && activeSection === section.slug;
                    return (
                      <li key={section.slug}>
                        <Link href={sectionHref(module, section)} aria-current={selected ? "page" : undefined}
                          className={row + (selected ? " font-semibold text-teal" : " text-muted hover:bg-line/50 hover:text-ink")}>
                          <span className="truncate">{section.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer User Profile Summary in Sidebar */}
      <Link href="/me" onNavigate={onDashboardClick} aria-current={onAccountPage ? "page" : undefined}
        className="flex items-center gap-3 border-t border-line bg-panel px-5 py-3.5 hover:bg-line/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-navy dark:bg-mint/20 dark:text-teal">
          {user.displayName.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">
            {user.displayName}
          </p>
          <p className="truncate text-xs font-medium text-muted">{user.roleLabel}</p>
          <p className="mt-1 text-xs font-semibold text-teal">My account</p>
        </div>
        <ChevronRight aria-hidden="true" className="ml-auto size-4 shrink-0 text-muted" />
      </Link>
    </>
  );
}
