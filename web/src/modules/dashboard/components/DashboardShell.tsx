// src/modules/dashboard/components/DashboardShell.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight, LayoutGrid, Menu, X } from "lucide-react";
import { navigationIcons } from "./navigation-icons";
import {
  DASHBOARD_HREF,
  matchDashboardPath,
  sectionHref,
  type NavModule,
} from "@/modules/dashboard/components/Navigation";

type ShellUser = { displayName: string; roleLabel: string };

const row =
  "flex w-full min-w-0 items-center rounded-lg outline-none transition-colors " +
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal";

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
  const drawerRef = useRef<HTMLDialogElement>(null);

  const match = matchDashboardPath(modules, pathname);
  const [expandedModule, setExpandedModule] = useState(match?.module.slug);

  const [previousPath, setPreviousPath] = useState(pathname);
  if (pathname !== previousPath) {
    setPreviousPath(pathname);
    setExpandedModule(match?.module.slug);
    setDrawerOpen(false);
  }
  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawerOpen || !drawer) return;
    drawer.showModal();
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => { if (desktop.matches) setDrawerOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      drawer.close();
    };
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
        <dialog ref={drawerRef} aria-label="Dashboard navigation" onCancel={() => setDrawerOpen(false)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent text-ink backdrop:bg-ink/40 backdrop:backdrop-blur-xs">
          <button
            aria-label="Close menu"
            tabIndex={-1}
            className="absolute inset-0"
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
        </dialog>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 flex items-center md:hidden border-b border-line bg-panel/90 backdrop-blur-md">
          <div className="flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-ink md:hidden">
            <button
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="rounded-md p-2 text-muted hover:bg-line hover:text-ink"
            >
              <Menu className="size-5" />
            </button>
            <span>{match?.section?.label ?? match?.module.label ?? (pathname === "/me" ? "My account" : "Dashboard")}</span>
          </div>
        </div>

        <main id="workspace-content" tabIndex={-1} className="dashboard-workspace min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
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
        <Link href={DASHBOARD_HREF} onNavigate={onDashboardClick} className={row + " min-h-11 gap-3 px-3 text-base font-bold text-ink hover:bg-background"}>
          <LayoutGrid aria-hidden="true" className="size-5 text-teal" />
          Dashboard
        </Link>
      </div>
      <nav aria-label="Modules" className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
        {modules.map((module) => {
          const Icon = navigationIcons[module.icon];
          const current = module.slug === activeModule?.slug;
          const expanded = module.slug === expandedModule;
          return (
            <div key={module.slug}>
              <button type="button"
                aria-expanded={expanded}
                onClick={() => onToggle(module.slug)}
                className={row + " min-h-11 gap-3 px-3 py-1.5 text-left text-ink" + (current ? " bg-mint" : " hover:bg-background")}>
                <span className={"grid size-8 shrink-0 place-items-center rounded-lg " + (current ? "bg-panel text-teal" : "bg-background text-ink")}>
                  <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1 text-[15px] font-bold leading-5">{module.label}</span>
                <ChevronRight aria-hidden="true" className={"size-3.5 shrink-0 text-muted motion-safe:transition-transform" + (expanded ? " rotate-90" : "")} />
              </button>
              {expanded && (
                <ul aria-label={module.label + " sections"} className="my-1 ml-7 space-y-0.5 border-l border-line pl-2">
                  {module.sections.map((section) => {
                    const selected = current && activeSection === section.slug;
                    const SectionIcon = navigationIcons[section.icon];
                    return (
                      <li key={section.slug}>
                        <Link href={sectionHref(module, section)} aria-current={selected ? "page" : undefined}
                          className={row + " min-h-10 gap-2.5 px-2.5 py-2 text-[13px] leading-[1.15rem]" + (selected ? " bg-mint font-semibold text-ink" : " font-medium text-ink/80 hover:bg-background hover:text-ink")}>
                          <SectionIcon aria-hidden="true" className={"size-4 shrink-0 " + (selected ? "text-teal" : "text-muted")} strokeWidth={1.65} />
                          <span className="min-w-0">{section.label}</span>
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
