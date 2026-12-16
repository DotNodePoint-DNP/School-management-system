import type { CurrentUser } from "@/core/authorization/roles";
import { createApiClient } from "@/lib/api/client";
import { getMyTeachingAssignments } from "@/modules/academics/services/teaching";
import { listStudents } from "@/modules/admissions/services/students";
import { formatNpr } from "@/modules/family/family-navigation";
import { familyHome } from "@/modules/family/services/portal";
import { listStaff } from "@/modules/staff/services/staff";

type Figures = {
  period?: string;
  values: { label: string; value: number | string }[];
};

type Summary = {
  key: string;
  title: string;
  load: () => Promise<Figures>;
};

export type OverviewAccess = Pick<CurrentUser, "roles" | "permissions">;

export function overviewSummaries({ roles, permissions }: OverviewAccess) {
  const summaries: Summary[] = [];
  const has = (permission: string) => permissions.includes(permission);
  if (roles.includes("TEACHER") || (has("staff-attendance:self") && has("teaching:read"))) {
    summaries.push({
      key: "teaching", title: "My teaching assignments",
      async load() {
        const assignments = await getMyTeachingAssignments();
        return {
          period: assignments.academicYear?.name ?? "No active academic year",
          values: [
            { label: "Sections as class teacher", value: assignments.classTeacherOf.length },
            { label: "Subject assignments", value: assignments.teaches.length },
          ],
        };
      },
    });
  }
  const schoolWide = has("students:read-all");
  if (schoolWide || has("students:read")) {
    summaries.push({
      key: schoolWide ? "school-students" : "section-students",
      title: schoolWide ? "Student directory" : "Students in my sections",
      async load() {
        const { meta } = await listStudents({ status: "ACTIVE", pageSize: 1 });
        return { values: [{ label: "Active students", value: meta.total }] };
      },
    });
  }
  if (has("staff:read")) {
    summaries.push({
      key: "staff", title: "Staff directory",
      async load() {
        const { meta } = await listStaff({ page: 1, pageSize: 1, status: "ACTIVE" });
        return { values: [{ label: "Active staff", value: meta.total }] };
      },
    });
  }
  if (has("fees:reports")) {
    summaries.push({
      key: "collections", title: "Daily collections",
      async load() {
        const report = await createApiClient().get<{
          date: string;
          live: { received: number; receiptCount: number };
        }>("/reports/daily");
        return {
          period: report.date,
          values: [
            { label: "Fees received", value: formatNpr(report.live.received) },
            { label: "Receipts", value: report.live.receiptCount },
          ],
        };
      },
    });
  }
  if (has("portal:access") && roles.includes("PARENT")) {
    summaries.push({
      key: "family", title: "My family",
      async load() {
        const home = await familyHome();
        return {
          period: home.asOf,
          values: [
            { label: "Linked children", value: home.children.length },
            { label: "Outstanding fees", value: formatNpr(home.fees.outstanding) },
          ],
        };
      },
    });
  }
  return summaries;
}
