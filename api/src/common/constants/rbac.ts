export const SYSTEM_ROLES = [
  'ADMIN',
  'TEACHER',
  'PARENT',
  'ACCOUNTANT',
] as const;
export type SystemRole = (typeof SYSTEM_ROLES)[number];

export const ADMIN_ROLE: SystemRole = 'ADMIN';
export const PARENT_ROLE: SystemRole = 'PARENT';

// format : "<modules>:<action>". Each new modules add its permissions here

export const PERMISSIONS = [
  'users:read',
  'users:create',
  'users:update',
  'users:assign-roles',
  'users:reset-password',
  'users:delete',
  'users:deactivate',
  'roles:read',
  'roles:manage',
  'audit-logs:read',
  'academic-years:read',
  'academic-years:manage',
  'academic-years:adjust-dates',
  'classes:read',
  'classes:manage',
  'subjects:read',
  'subjects:manage',
  'staff:read',
  'staff:manage',
  'staff:create-login',
  'staff-attendance:review',
  'payroll:read',
  'payroll:manage',
  'payroll:record-payment',
  'payroll:unlock',
  'teaching:read',
  'teaching:assign',

  'students:read',
  'students:read-all',
  'students:create',
  'students:update',
  'students:delete',
  'students:set-admission-no',
  'guardians:read',
  'guardians:manage',
  'guardians:create-login',

  'enrollments:read',
  'enrollments:manage',
  'students:change-status',

  'attendance:read',
  'attendance:read-all',
  'attendance:mark',
  'attendance:mark-any',
  'attendance:correct',
  'attendance:calendar-manage',

  'exams:read',
  'exams:manage',
  'marks:enter',
  'marks:enter-any',
  'marks:read',
  'marks:read-all',
  'marks:reopen',
  'marks:correct',
  'exams:lock',
  'exams:publish',

  'results:preview',
  'results:read',
  'results:read-all',

  'school:manage',
  'documents:design',
  'documents:publish',
  'documents:issue',
  'documents:print-signed',
  'school:manage-signatories',

  'remarks:enter',
  'remarks:enter-any',
  'reportcards:print',
  'reportcards:print-signed',

  'promotion:read',
  'promotion:manage',
  'promotion:apply',

  'fees:read',
  'fees:structure-manage',
  'fees:fiscal-manage',

  'fees:assign',
  'fees:discount-create',
  'fees:discount-approve',

  'fees:invoice-generate',
  'fees:invoice-void',
  'fees:adjust',
  'fees:adjust-approve',

  'fees:qr-manage',
  'fees:qr-review',
  'fees:payment-record',
  'fees:payment-backdate',
  'fees:payment-reverse',
  'fees:payment-reverse-closed',
  'fees:refund-approve',
  'fees:print',

  'fees:day-close',
  'fees:day-reopen',
  'fees:reports',

  'fees:late-fee-manage',
  'fees:late-fee-apply',
  'fees:print-signed',
  'fees:remind',
  'notifications:send',
  'notifications:history',
  'portal:access',
  'exams:release',
] as const;
// Staff self-service follows the active staff-account link, including custom roles.
export type Permission = (typeof PERMISSIONS)[number] | 'staff-attendance:self';
