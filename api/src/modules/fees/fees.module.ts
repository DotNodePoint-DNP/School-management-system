import {
  FinanceQrController,
  FamilyQrController,
} from './qr-claims.controller.js';
import { QrClaimsService } from './qr-claims.service.js';
import { PortalAccessService } from '../portal/portal-access.service.js';
import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { AcademicYearsModule } from '../academic-years/academic-years.module.js';
import { ClassesModule } from '../classes/classes.module.js';
import { BillingPeriodsService } from './billing-periods.service.js';
import { BillingController } from './billing.controller.js';
import { FeeHeadsController } from './fee-heads.controller.js';
import { FeeHeadsService } from './fee-heads.service.js';
import { FeeStructuresService } from './fee-structures.service.js';
import { FiscalYearsController } from './fiscal-years.controller.js';
import { FiscalYearsService } from './fiscal-years.service.js';
import { StudentFeesController } from './student-fees.controller.js';
import { ChargePlannerService } from './charge-planner.service.js';
import { DiscountsService } from './discounts.service.js';
import { FeeAssignmentsService } from './fee-assignments.service.js';
import { FeeEnrollmentLockService } from './fee-enrollment-lock.service.js';
import { FeeProfileService } from './fee-profile.service.js';
import { InvoicesController } from './invoices.controller.js';
import { InvoiceBalanceService } from './invoice-balance.service.js';
import { InvoiceGenerationService } from './invoice-generation.service.js';
import { InvoicesService } from './invoices.service.js';
import { InvoiceCorrectionsController } from './invoice-corrections.controller.js';
import { InvoiceLifecycleService } from './invoice-lifecycle.service.js';
import { AdjustmentsService } from './adjustments.service.js';
import { PaymentsService } from './payments.service.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentCorrectionsController } from './payment-corrections.controller.js';
import { CreditService } from './credit.service.js';
import { PaymentCorrectionsService } from './payment-corrections.service.js';
import { StatementsService } from './statements.service.js';
import { ReceiptsService } from './receipts.service.js';
import { DayCloseController } from './day-close.controller.js';
import { DayLockService } from './day-lock.service.js';
import { ReportsService } from './reports.service.js';
import { DayCloseService } from './day-close.service.js';
import { DayFiguresService } from './day-figures.service.js';
import { DuesReportsController } from './dues-reports.controller.js';
import { LateFeesController } from './late-fees.controller.js';
import { LateFeesService } from './late-fees.service.js';
import { BillingReportService } from './billing-report.service.js';
import { DuesReportService } from './dues-report.service.js';
import { FeeRemindersController } from './fee-reminders.controller.js';
import { FeeRemindersService } from './fee-reminders.service.js';

@Module({
  imports: [AcademicYearsModule, ClassesModule, NotificationsModule],
  controllers: [
    FinanceQrController,
    FamilyQrController,
    FiscalYearsController,
    FeeHeadsController,
    BillingController,
    StudentFeesController,
    InvoicesController,
    InvoiceCorrectionsController,
    PaymentsController,
    PaymentCorrectionsController,
    DayCloseController,
    DuesReportsController,
    LateFeesController,
    FeeRemindersController,
  ],
  providers: [
    QrClaimsService,
    PortalAccessService,
    FiscalYearsService,
    FeeHeadsService,
    BillingPeriodsService,
    FeeStructuresService,
    FeeEnrollmentLockService,
    FeeAssignmentsService,
    DiscountsService,
    ChargePlannerService,
    FeeProfileService,
    InvoiceBalanceService,
    InvoiceGenerationService,
    InvoicesService,
    InvoiceLifecycleService,
    AdjustmentsService,
    PaymentsService,
    CreditService,
    PaymentCorrectionsService,
    StatementsService,
    ReceiptsService,
    DayLockService,
    DayCloseService,
    ReportsService,
    DayFiguresService,
    DuesReportService,
    BillingReportService,
    LateFeesService,
    FeeRemindersService,
  ],
  exports: [
    FiscalYearsService,
    FeeHeadsService,
    BillingPeriodsService,
    FeeStructuresService,
    FeeEnrollmentLockService,
    FeeAssignmentsService,
    DiscountsService,
    ChargePlannerService,
    FeeProfileService,
    InvoiceBalanceService,
    InvoiceGenerationService,
    InvoicesService,
    InvoiceLifecycleService,
    AdjustmentsService,
    PaymentsService,
    ReceiptsService,
    CreditService,
    PaymentCorrectionsService,
    StatementsService,
    DayLockService,
    DayCloseService,
    ReportsService,
    DayFiguresService,
    DuesReportService,
    BillingReportService,
    LateFeesService,
  ],
})
export class FeesModule {}
