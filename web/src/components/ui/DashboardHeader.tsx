// src/modules/dashboard/components/DashboardHeader.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  LogOut,
  Bell,
  Settings,
  Building2,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/Toggle";
import { useAuthStore } from "@/modules/auth/store/auth-store";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { notifications } from "@/modules/notifications/services/notifications";

export type HeaderUser = {
  displayName: string;
  roleLabel?: string | undefined;
  email?: string | undefined;
  avatarUrl?: string | undefined;
};

export default function DashboardHeader({ user }: { user?: HeaderUser }) {
  const router = useRouter();
  const unread = useQuery({ queryKey: ["notifications", "unread"], queryFn: notifications.unread, refetchInterval: 60000 });
  const signOut = useAuthStore((state) => state.signOut);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileButton = useRef<HTMLButtonElement>(null);

  // Fallback defaults if user is loading or partially provided
  const currentUser = {
    displayName: user?.displayName || "User",
    roleLabel: user?.roleLabel || "Member",
    email: user?.email || "",
    avatarUrl: user?.avatarUrl || "",
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsProfileOpen(false);
    try {
      await signOut();
      router.replace("/auth");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full shrink-0 items-center justify-between border-b border-line bg-panel/90 px-3 sm:px-6 backdrop-blur-md transition-colors">
      {/* App Branding Context */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-navy text-white">
           <Building2 className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-bold leading-tight tracking-tight text-ink">
            School Management System
          </p>
        </div>
      </div>

      {/* Control Actions & User Utilities */}
      <div className="ml-2 flex shrink-0 items-center gap-1 sm:gap-3">
        <Link
          href="/dashboard/notifications"
          aria-label={`Notifications${unread.data?.count ? ", " + unread.data.count + " unread" : ""}`}
          title="Notifications"
          className="relative grid size-10 place-items-center rounded-md border border-line bg-background text-ink"
        >
          <Bell aria-hidden="true" className="size-4" />
          {!!unread.data?.count && <span className="absolute -right-1 -top-1 rounded-full bg-navy px-1 text-[10px] text-white">{Math.min(unread.data.count,99)}{unread.data.count>99 && "+"}</span>}
        </Link>

        <div className="flex items-center sm:border-l sm:border-line sm:pl-3">
          <ThemeToggle />
        </div>

        {/* User Profile Dropdown */}
        <div className="relative sm:border-l sm:border-line sm:pl-3" ref={dropdownRef}
          onKeyDown={event => {
            if (event.key === "Escape" && isProfileOpen) {
              setIsProfileOpen(false);
              profileButton.current?.focus();
            }
          }}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-label={`Account menu for ${currentUser.displayName}`}
            ref={profileButton}
            className="group flex items-center gap-1 rounded-lg border border-transparent p-1 transition hover:border-line hover:bg-background sm:gap-2.5"
            aria-expanded={isProfileOpen}
          >
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-line bg-mint font-bold text-navy shadow-2xs dark:bg-mint/20 dark:text-teal">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs">
                  {currentUser.displayName.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>

            <div className="hidden text-left md:block">
              <span className="block max-w-36 truncate text-xs font-bold leading-none text-ink group-hover:text-teal">
                  {currentUser.displayName}
              </span>
              <span className="mt-1 inline-flex items-center rounded-xs bg-navy/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy dark:bg-mint/20 dark:text-teal">
                {currentUser.roleLabel}
              </span>
            </div>

            <ChevronDown
              className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
                isProfileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-panel p-1.5 shadow-lg ring-1 ring-ink/5 animate-in fade-in-50 zoom-in-95">
              <div className="border-b border-line px-3 py-2.5">
                <p className="text-xs font-bold text-ink">
                  {currentUser.displayName}
                </p>
                <p className="truncate text-[11px] text-muted">
                  {currentUser.email}
                </p>
              </div>

              <div className="py-1">
                <Link
                  href="/me"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-ink transition hover:bg-background"
                >
                  <Settings className="h-3.5 w-3.5 text-muted" />
                  Account Settings
                </Link>
              </div>

              <div className="border-t border-line pt-1">
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-coral transition hover:bg-coral/10"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
