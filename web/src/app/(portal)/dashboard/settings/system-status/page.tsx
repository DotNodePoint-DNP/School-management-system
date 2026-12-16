import { requireDashboardPage } from "@/core/session/server";
import { PageHeader } from "@/modules/dashboard/components/PageHeader";
import { SystemStatus } from "@/modules/settings/components/SystemStatus";

export default async function SystemStatusPage() {
  await requireDashboardPage("/dashboard/settings/system-status");
  return <>
    <PageHeader title="System status" />
    <SystemStatus />
  </>;
}
