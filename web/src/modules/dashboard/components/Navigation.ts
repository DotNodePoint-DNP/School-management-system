import { financeSections } from "@/modules/finance/sections";

import type { IconName } from "./navigation-icons";

export type NavSection = {
  slug: string;
  label: string;
  href?: string;
  hasDetail?: boolean;
  icon: IconName;
  permissions: readonly string[];
};
export type NavModule = {
  slug: string;
  label: string;
  icon: IconName;
  sections: NavSection[];
};
const NAV_MODULES: NavModule[] = [
  {
    slug: "Admission-Enrollment",
    label: "Students & Guardians",
    icon: "GraduationCap",
    sections: [
      {
        slug: "overview",
        label: "Overview",
        icon: "LayoutDashboard",
        permissions: [
          "students:read",
          "students:read-all",
          "students:create",
          "enrollments:read",
          "enrollments:manage",
        ],
      },
      {
        slug: "admission-form",
        label: "Student admission",
        icon: "UserRoundPlus",
        permissions: ["students:create"],
      },
      {
        slug: "enrollment",
        label: "Enrollment & rosters",
        icon: "ListOrdered",
        permissions: [
          "enrollments:manage",
          "enrollments:read",
          "students:read",
          "students:read-all",
        ],
      },
      {
        slug: "student-directory",
        label: "Student directory",
        icon: "Contact",
        href: "/dashboard/student-info/student-directory",
        hasDetail: true,
        permissions: ["students:read", "students:read-all"],
      },
      {
        slug: "parent-directory",
        label: "Guardian directory",
        icon: "BookUser",
        href: "/dashboard/student-info/parent-directory",
        hasDetail: true,
        permissions: ["guardians:read"],
      },
    ],
  },
  {
    slug: "staff",
    label: "Staff",
    icon: "BriefcaseBusiness",
    sections: [
      {
        slug: "directory",
        label: "Staff directory",
        icon: "ContactRound",
        permissions: ["staff:read", "staff:manage"],
      },
      {
        slug: "attendance",
        label: "Staff attendance & leave",
        icon: "CalendarMinus",
        permissions: ["staff-attendance:self", "staff-attendance:review"],
      },
      {
        slug: "payroll",
        label: "Payroll",
        icon: "Banknote",
        permissions: ["payroll:read"],
      },
      {
        slug: "teacher-directory",
        label: "Teacher directory",
        icon: "Lectern",
        href: "/dashboard/student-info/teacher-directory",
        hasDetail: true,
        permissions: ["staff:read", "staff:manage"],
      },
    ],
  },
  {
    slug: "academics",
    label: "Academics",
    icon: "LibraryBig",
    sections: [
      {
        slug: "academic-year",
        label: "Academic years",
        icon: "CalendarRange",
        href: "/dashboard/settings/academic-year",
        permissions: ["academic-years:read"],
      },
      {
        slug: "class-section-setup",
        label: "Classes & sections",
        icon: "Network",
        href: "/dashboard/settings/class-section-setup",
        permissions: ["classes:read"],
      },
      {
        slug: "subjects",
        label: "Subjects & curriculum",
        icon: "BookOpen",
        permissions: ["subjects:read"],
      },
      {
        slug: "teaching",
        label: "Teaching assignments",
        icon: "Presentation",
        permissions: ["teaching:read"],
      },
      {
        slug: "promotion",
        label: "Promotion",
        icon: "TrendingUp",
        permissions: ["promotion:read", "promotion:manage", "promotion:apply"],
      },
    ],
  },
  {
    slug: "attendance",
    label: "Attendance",
    icon: "CalendarCheck",
    sections: [
      {
        slug: "daily-attendance",
        label: "Daily attendance",
        icon: "ListChecks",
        permissions: [
          "attendance:read",
          "attendance:read-all",
          "attendance:mark",
          "attendance:mark-any",
          "attendance:correct",
        ],
      },
      {
        slug: "reports",
        label: "Attendance reports",
        icon: "ChartColumn",
        permissions: [
          "attendance:read",
          "attendance:read-all",
          "attendance:mark-any",
          "attendance:correct",
        ],
      },
      {
        slug: "pending",
        label: "Pending sections",
        icon: "FileClock",
        permissions: [
          "attendance:read-all",
          "attendance:mark-any",
          "attendance:correct",
        ],
      },
      {
        slug: "corrections",
        label: "Correction history",
        icon: "History",
        permissions: ["attendance:read-all", "attendance:correct"],
      },
      {
        slug: "calendar",
        label: "School calendar",
        icon: "CalendarDays",
        permissions: [
          "attendance:read",
          "attendance:read-all",
          "attendance:mark-any",
          "attendance:correct",
          "attendance:calendar-manage",
        ],
      },
    ],
  },
  {
    slug: "Examination-Gradebook",
    label: "Exams & Results",
    icon: "ClipboardList",
    sections: [
      { slug: "exam-setup", label: "Exam setup", icon: "ClipboardPen", permissions: ["exams:read"] },
      {
        slug: "grading-scale",
        label: "Grading scale",
        icon: "Ruler",
        href: "/dashboard/settings/grading-scale",
        permissions: ["exams:read"],
      },
      {
        slug: "exam-schedule",
        label: "Exam schedule",
        icon: "CalendarClock",
        permissions: ["exams:read"],
      },
      {
        slug: "marks-entry",
        label: "Marks entry",
        icon: "SquarePen",
        permissions: [
          "marks:read",
          "marks:read-all",
          "marks:enter",
          "marks:enter-any",
          "marks:correct",
        ],
      },
      {
        slug: "marks-locking",
        label: "Exam workflow",
        icon: "Workflow",
        permissions: ["marks:read-all", "exams:lock", "exams:publish"],
      },
      {
        slug: "report-card",
        label: "Report cards",
        icon: "FileBadge",
        permissions: ["reportcards:print", "reportcards:print-signed"],
      },
      {
        slug: "results",
        label: "Results",
        icon: "ChartNoAxesColumnIncreasing",
        permissions: [
          "results:preview",
          "results:read",
          "results:read-all",
          "exams:manage",
        ],
      },
      {
        slug: "releases",
        label: "Parent result releases",
        icon: "Send",
        permissions: ["exams:release"],
      },
    ],
  },
  {
    slug: "documents",
    label: "Documents",
    icon: "FolderOpen",
    sections: [
      { slug: "create", label: "Create document", icon: "FilePlus2", permissions: ["documents:issue"] },
      { slug: "register", label: "Issued register", icon: "Archive", permissions: ["documents:issue"] },
    ],
  },
  {
    slug: "finance",
    label: "Finance",
    icon: "Landmark",
    sections: financeSections,
  },
  {
    slug: "family",
    label: "Family Portal",
    icon: "House",
    sections: [
      { slug: "children", label: "Children", icon: "Baby", permissions: ["portal:access"] },
      { slug: "balance", label: "Family balance", icon: "WalletCards", permissions: ["portal:access"] },
      { slug: "account", label: "Family account", icon: "CircleUserRound", permissions: ["portal:access"] },
    ],
  },
  {
    slug: "settings",
    label: "Administration",
    icon: "Settings2",
    sections: [
      {
        slug: "school-profile",
        label: "School profile",
        icon: "School",
        permissions: ["school:manage"],
      },
      { slug: "system-status", label: "System status", icon: "Activity", permissions: ["school:manage"] },
      {
        slug: "website",
        label: "Website CMS",
        icon: "Globe",
        href: "/dashboard/website",
        permissions: ["school:manage"],
      },
      {
        slug: "signatories",
        label: "Signatories & letterhead",
        icon: "Signature",
        permissions: ["school:manage-signatories"],
      },
      {
        slug: "roles-permissions",
        label: "Roles & permissions",
        icon: "ShieldCheck",
        permissions: ["roles:read"],
      },
      {
        slug: "user-management",
        label: "User management",
        icon: "UsersRound",
        permissions: ["users:read", "users:create"],
      },
      {
        slug: "audit-log",
        label: "Audit log",
        icon: "ScrollText",
        permissions: ["audit-logs:read"],
      },
      {
        slug: "document-template",
        label: "Document & notification templates",
        icon: "PanelsTopLeft",
        permissions: ["school:manage", "documents:design", "documents:publish"],
      },
    ],
  },
];

export const DASHBOARD_HREF = "/dashboard";
export const moduleHref = (m: NavModule) => `${DASHBOARD_HREF}/${m.slug}`;
export const sectionHref = (m: NavModule, s: NavSection) =>
  s.href ?? `${moduleHref(m)}/${s.slug}`;

const aliases = new Map([
  ["/dashboard/settings/fee-structure", "/dashboard/finance/fee-heads"],
  ["/dashboard/student-info/admissions", "/dashboard/Admission-Enrollment/overview"],
  ["/dashboard/Admission-Enrollment/students", "/dashboard/student-info/student-directory"],
  ["/dashboard/Examination-Gradebook/grade-book", "/dashboard/Examination-Gradebook/results"],
]);

export function matchDashboardPath(modules: NavModule[], pathname: string) {
  const path = pathname.replace(/\/+$/, "");
  const target = aliases.get(path) ?? path;
  for (const navModule of modules) {
    if (moduleHref(navModule) === path) return { module: navModule };
    for (const section of navModule.sections) {
      const href = sectionHref(navModule, section);
      if (target === href) return { module: navModule, section };
      if (section.hasDetail && path.startsWith(href + "/") &&
          !path.slice(href.length + 1).includes("/")) return { module: navModule, section };
    }
  }
  // Retired directory root and bookmarks to a module whose sections moved.
  if (path === "/dashboard/student-info" || path === "/dashboard/settings") {
    for (const navModule of modules) {
      const section = navModule.sections.find(s => sectionHref(navModule, s).startsWith(path + "/"));
      if (section) return { module: navModule, section };
    }
  }
}

export function modulesForPermissions(
  permissions: readonly string[],
): NavModule[] {
  const allowed = (codes: readonly string[]) =>
    codes.some((code) => permissions.includes(code));
  return NAV_MODULES.flatMap((module) => {
    const sections = module.sections.filter((section) =>
      allowed(section.permissions),
    );
    return sections.length ? [{ ...module, sections }] : [];
  });
}
export function findModule(permissions: readonly string[], slug: string) {
  return modulesForPermissions(permissions).find(
    (module) => module.slug === slug,
  );
}
