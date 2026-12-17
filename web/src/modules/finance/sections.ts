import type { NavSection } from "@/modules/dashboard/components/Navigation";

export const financeSections = [
  { slug: "qr-payments", label: "QR payments", icon: "QrCode", permissions: ["fees:qr-review", "fees:qr-manage"] },
  {
    slug: "fiscal-years",
    label: "Fiscal years",
    icon: "CalendarFold",
    permissions: ["fees:read", "fees:fiscal-manage"],
  },
  {
    slug: "fee-heads",
    label: "Fee heads",
    icon: "Tags",
    permissions: ["fees:read", "fees:structure-manage"],
  },
  {
    slug: "billing",
    label: "Billing setup",
    icon: "SlidersHorizontal",
    permissions: ["fees:read", "fees:structure-manage"],
  },
  {
    slug: "student-fees",
    label: "Student fees",
    icon: "Coins",
    permissions: [
      "fees:read",
      "fees:assign",
      "fees:discount-create",
      "fees:discount-approve",
    ],
  },
  {
    slug: "invoices",
    label: "Invoices",
    icon: "ReceiptText",
    permissions: [
      "fees:invoice-generate",
      "fees:read",
      "fees:invoice-void",
      "fees:adjust",
      "fees:adjust-approve",
    ],
  },
  {
    slug: "payments",
    label: "Payments",
    icon: "CreditCard",
    permissions: [
      "fees:payment-record",
      "fees:read",
      "fees:payment-reverse",
      "fees:payment-reverse-closed",
      "fees:refund-approve",
      "fees:print",
    ],
  },
  {
    slug: "reports",
    label: "Reports and day close",
    icon: "Calculator",
    permissions: ["fees:reports", "fees:day-close", "fees:day-reopen"],
  },
  {
    slug: "late-fees",
    label: "Late fees",
    icon: "AlarmClock",
    permissions: ["fees:read", "fees:late-fee-manage", "fees:late-fee-apply"],
  },
  { slug: "reminders", label: "Fee reminders", icon: "BellRing", permissions: ["fees:remind"] },
  { slug: "documents", label: "Fee documents", icon: "Printer", permissions: ["fees:print"] },
] satisfies NavSection[];
