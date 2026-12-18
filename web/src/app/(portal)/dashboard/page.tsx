// src/app/dashboard/page.tsx
import { FamilyOverview } from "@/modules/family/FamilyOverview";
import { OverviewLayout } from "@/modules/dashboard/components/OverviewLayout";
import { DashboardOverview } from "@/modules/dashboard/components/DashboardOverview";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/core/session/server";
import { PageHeader } from "@/modules/dashboard/components/PageHeader";
import { modulesForPermissions, moduleHref } from "@/modules/dashboard/components/Navigation";
import { navigationIcons } from "@/modules/dashboard/components/navigation-icons";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const modules = modulesForPermissions(user.permissions);
  if (modules.length === 1 && modules[0].slug === "family") return <FamilyOverview />;

  return (
    <>
      <PageHeader
        title="Overview"
        description={modules.length ? undefined : "Your account has no dashboard modules assigned. Contact your school administrator for access."}
      />

      <OverviewLayout>
      <DashboardOverview userId={user.id} roles={user.roles} permissions={user.permissions} />
      {modules.length > 0 && <h2 className="mb-3 text-lg font-semibold text-ink">Modules</h2>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(14rem,100%),1fr))] gap-4">
        {modules.map((module) => {
          const Icon = navigationIcons[module.icon];
          return (
            <Link
              key={module.slug}
              href={moduleHref(module)}
              className="group min-w-0 rounded-xl border border-line bg-panel p-5 outline-none transition-all hover:border-teal/50 hover:bg-line/20 hover:shadow-xs focus-visible:ring-2 focus-visible:ring-teal/50"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint text-teal">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-ink group-hover:text-teal">
                    {module.label}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    {module.sections.length}{" "}
                    {module.sections.length === 1 ? "section" : "sections"}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      </OverviewLayout>
    </>
  );
}
