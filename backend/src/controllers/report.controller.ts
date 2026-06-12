import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getSummary(_req: AuthRequest, res: Response) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [totalPatients, totalDoctors, totalDepartments, todayAppointments, monthlyAppointments, totalRevenue, pendingBills, recentPatients] =
    await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.department.count({ where: { isActive: true } }),
      prisma.appointment.count({ where: { scheduledAt: { gte: today, lt: tomorrow } } }),
      prisma.appointment.count({ where: { scheduledAt: { gte: thisMonth } } }),
      prisma.bill.aggregate({ _sum: { paidAmount: true } }),
      prisma.bill.count({ where: { status: { in: ['PENDING', 'PARTIALLY_PAID'] } } }),
      prisma.patient.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
      }),
    ]);

  return sendSuccess(res, {
    totalPatients,
    totalDoctors,
    totalDepartments,
    todayAppointments,
    monthlyAppointments,
    totalRevenue: totalRevenue._sum.paidAmount || 0,
    pendingBills,
    recentPatients,
  });
}

export async function getAppointmentStats(req: AuthRequest, res: Response) {
  const { startDate, endDate } = req.query;
  const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(new Date().getDate() - 30));
  const end = endDate ? new Date(endDate as string) : new Date();

  const [byStatus, byDepartment, byDoctor] = await Promise.all([
    prisma.appointment.groupBy({
      by: ['status'],
      where: { scheduledAt: { gte: start, lte: end } },
      _count: { id: true },
    }),
    prisma.appointment.groupBy({
      by: ['departmentId'],
      where: { scheduledAt: { gte: start, lte: end } },
      _count: { id: true },
    }),
    prisma.appointment.groupBy({
      by: ['doctorId'],
      where: { scheduledAt: { gte: start, lte: end } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    }),
  ]);

  const departmentDetails = await prisma.department.findMany({
    where: { id: { in: byDepartment.map(d => d.departmentId) } },
    select: { id: true, name: true },
  });

  const doctorDetails = await prisma.doctor.findMany({
    where: { id: { in: byDoctor.map(d => d.doctorId) } },
    include: { user: { select: { firstName: true, lastName: true } } },
  });

  return sendSuccess(res, {
    byStatus,
    byDepartment: byDepartment.map(d => ({
      ...d,
      department: departmentDetails.find(dep => dep.id === d.departmentId),
    })),
    byDoctor: byDoctor.map(d => ({
      ...d,
      doctor: doctorDetails.find(doc => doc.id === d.doctorId),
    })),
  });
}

export async function getRevenueReport(_req: AuthRequest, res: Response) {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

    const result = await prisma.bill.aggregate({
      where: { generatedAt: { gte: start, lte: end } },
      _sum: { totalAmount: true, paidAmount: true },
      _count: { id: true },
    });

    months.push({
      month: start.toLocaleString('default', { month: 'short', year: 'numeric' }),
      total: result._sum.totalAmount || 0,
      collected: result._sum.paidAmount || 0,
      bills: result._count.id,
    });
  }

  return sendSuccess(res, { monthly: months });
}
