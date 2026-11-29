import { redirect } from "next/navigation";
import { getCurrentUser } from "@/core/session/server";
import { NotificationWorkspace } from "@/modules/notifications/NotificationWorkspace";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");
  return (
    <NotificationWorkspace
      canSend={user.permissions.includes("notifications:send")}
      canReview={user.permissions.includes("notifications:history")}
    />
  );
}
