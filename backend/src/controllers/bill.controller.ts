import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

function generateBillNumber(): string {
  const date = new Date();
  const yyyymm = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `BILL-${yyyymm}-${random}`;
}

export async function getAllBills(req: AuthRequest, res: Response) {
  const { patientId, status, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const where: Record<string, unknown> = {};
  if (patientId) where.patientId = patientId;
  if (status) where.status = status;

  const [bills, total] = await Promise.all([
    prisma.bill.findMany({
      where: where as any,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        items: true,
        payments: true,
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.bill.count({ where: where as any }),
  ]);

  return sendSuccess(res, { bills, total });
}

export async function getBillById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const bill = await prisma.bill.findUnique({
    where: { id },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } } },
      appointment: {
        include: { doctor: { include: { user: { select: { firstName: true, lastName: true } } } }, department: true },
      },
      items: true,
      payments: true,
    },
  });
  if (!bill) return sendError(res, 'Bill not found', 404);
  return sendSuccess(res, bill);
}

export async function createBill(req: AuthRequest, res: Response) {
  const { patientId, appointmentId, items, discount, notes, dueDate } = req.body;
  if (!patientId || !items?.length) {
    return sendError(res, 'Patient and at least one item are required');
  }

  const totalAmount = items.reduce((sum: number, item: { quantity: number; unitPrice: number }) =>
    sum + item.quantity * item.unitPrice, 0
  ) - (discount || 0);

  const bill = await prisma.bill.create({
    data: {
      patientId,
      appointmentId: appointmentId || undefined,
      billNumber: generateBillNumber(),
      totalAmount,
      discount: discount || 0,
      notes,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      items: {
        create: items.map((item: { description: string; quantity: number; unitPrice: number }) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.quantity * item.unitPrice,
        })),
      },
    },
    include: { items: true, patient: { include: { user: { select: { firstName: true, lastName: true } } } } },
  });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'CREATE', entity: 'Bill', entityId: bill.id },
  });

  return sendSuccess(res, bill, 'Bill generated successfully', 201);
}

export async function updateBill(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { status, notes, discount } = req.body;
  const updated = await prisma.bill.update({
    where: { id },
    data: { status, notes, discount },
    include: { items: true, payments: true },
  });
  return sendSuccess(res, updated, 'Bill updated');
}

export async function recordPayment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { amount, method, transactionId, notes } = req.body;

  if (!amount || amount <= 0) return sendError(res, 'Valid payment amount required');

  const bill = await prisma.bill.findUnique({ where: { id } });
  if (!bill) return sendError(res, 'Bill not found', 404);

  const payment = await prisma.payment.create({
    data: { billId: id, amount: parseFloat(amount), method: method || 'CASH', transactionId, notes },
  });

  const newPaid = Number(bill.paidAmount) + parseFloat(amount);
  const newStatus = newPaid >= Number(bill.totalAmount) ? 'PAID' : newPaid > 0 ? 'PARTIALLY_PAID' : 'PENDING';

  await prisma.bill.update({ where: { id }, data: { paidAmount: newPaid, status: newStatus } });

  return sendSuccess(res, payment, 'Payment recorded', 201);
}
