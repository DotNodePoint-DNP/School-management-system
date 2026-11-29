import { BadRequestException } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import type { AudienceDto } from './announcement.dto.js';

type Tx = Prisma.TransactionClient;
const fields = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  userId: true,
} as const;
const activeAccount = { OR: [{ userId: null }, { user: { isActive: true } }] };
export const payerAccount: Prisma.GuardianWhereInput = {
  OR: [
    { userId: null },
    {
      user: {
        isActive: true,
        roles: {
          some: {
            role: {
              permissions: {
                some: {
                  permission: { module: 'portal', action: 'access' },
                },
              },
            },
          },
        },
      },
    },
  ],
};
const parents: Prisma.GuardianWhereInput = {
  ...activeAccount,
  students: { some: { portalAccess: true, student: { status: 'ACTIVE' } } },
};
const teachers: Prisma.StaffWhereInput = {
  ...activeAccount,
  kind: 'TEACHING',
  status: 'ACTIVE',
};

export function paymentScope(
  guardian: Prisma.GuardianWhereInput,
): Prisma.PaymentWhereInput {
  const student = { guardians: { some: { portalAccess: true, guardian } } };
  return {
    payerGuardian: guardian,
    OR: [
      { creditStudent: student },
      { allocations: { some: { invoice: { student } } } },
    ],
  };
}

export async function recipients(tx: Tx, dto: AudienceDto, search?: string) {
  const single = dto.audience === 'PARENT' || dto.audience === 'TEACHER';
  if (!search && single !== Boolean(dto.recipientId))
    throw new BadRequestException(
      'Choose a recipient for an individual message only',
    );
  const filter = search
    ? {
        AND: search.split(/\s+/).map((part) => ({
          OR: [
            { firstName: { contains: part, mode: 'insensitive' as const } },
            { lastName: { contains: part, mode: 'insensitive' as const } },
          ],
        })),
      }
    : { id: dto.recipientId };
  const options = {
    select: fields,
    orderBy: { id: 'asc' as const },
    ...(search ? { take: 40 } : {}),
  };
  const [guardians, staff] = await Promise.all([
    ['EVERYONE', 'PARENT', 'PARENTS'].includes(dto.audience)
      ? tx.guardian.findMany({ ...options, where: { ...parents, ...filter } })
      : [],
    ['EVERYONE', 'TEACHER', 'TEACHERS'].includes(dto.audience)
      ? tx.staff.findMany({ ...options, where: { ...teachers, ...filter } })
      : [],
  ]);
  const rows = [
    ...guardians.map((p) => ({
      ...p,
      guardianId: p.id,
      staffId: null as string | null,
    })),
    ...staff.map((p) => ({
      ...p,
      guardianId: null as string | null,
      staffId: p.id,
    })),
  ];
  const unique = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    const key = row.userId ?? row.id;
    const previous = unique.get(key);
    if (!previous || (!previous.email && row.email)) unique.set(key, row);
  }
  return [...unique.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export async function currentDestination(
  tx: Tx,
  row: {
    guardianId: string | null;
    staffId: string | null;
    userId: string | null;
    notice: { paymentId: string | null };
  },
) {
  const identity = { userId: row.userId };
  if (row.guardianId) {
    const guardian = { id: row.guardianId, ...identity };
    if (row.notice.paymentId) {
      const payment = await tx.payment.findFirst({
        where: {
          id: row.notice.paymentId,
          reversal: null,
          ...paymentScope({ ...guardian, ...payerAccount }),
        },
        select: { payerGuardian: { select: { email: true } } },
      });
      return payment?.payerGuardian?.email;
    }
    return (
      await tx.guardian.findFirst({
        where: { ...parents, ...guardian },
        select: { email: true },
      })
    )?.email;
  }
  if (row.staffId)
    return (
      await tx.staff.findFirst({
        where: { ...teachers, ...identity, id: row.staffId },
        select: { email: true },
      })
    )?.email;
  return null;
}
