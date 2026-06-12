import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllAppointments(req: AuthRequest, res: Response) {
  const { status, doctorId, patientId, date, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (doctorId) where.doctorId = doctorId;
  if (patientId) where.patientId = patientId;
  if (date) {
    const d = new Date(date as string);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    where.scheduledAt = { gte: d, lt: next };
  }

  // Role-based filtering
  if (req.user?.role === 'DOCTOR') {
    const doctor = await prisma.doctor.findUnique({ where: { userId: req.user.userId } });
    if (doctor) where.doctorId = doctor.id;
  } else if (req.user?.role === 'PATIENT') {
    const patient = await prisma.patient.findUnique({ where: { userId: req.user.userId } });
    if (patient) where.patientId = patient.id;
  }

  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({
      where: where as any,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true, phone: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
        department: true,
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { scheduledAt: 'desc' },
    }),
    prisma.appointment.count({ where: where as any }),
  ]);

  return sendSuccess(res, { appointments, total, page: parseInt(page as string), limit: parseInt(limit as string) });
}

export async function getAppointmentById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } }, department: true } },
      department: true,
      consultation: { include: { prescriptions: { include: { items: true } } } },
      bill: { include: { items: true, payments: true } },
    },
  });
  if (!appointment) return sendError(res, 'Appointment not found', 404);
  return sendSuccess(res, appointment);
}

export async function createAppointment(req: AuthRequest, res: Response) {
  const { patientId, doctorId, departmentId, scheduledAt, reason, notes, duration } = req.body;
  if (!patientId || !doctorId || !departmentId || !scheduledAt) {
    return sendError(res, 'Patient, doctor, department, and scheduled time are required');
  }

  // Get token number for the day
  const dayStart = new Date(scheduledAt);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const todayCount = await prisma.appointment.count({
    where: { doctorId, scheduledAt: { gte: dayStart, lt: dayEnd } },
  });

  const appointment = await prisma.appointment.create({
    data: {
      patientId,
      doctorId,
      departmentId,
      scheduledAt: new Date(scheduledAt),
      reason,
      notes,
      duration: duration || 30,
      tokenNumber: todayCount + 1,
      status: 'SCHEDULED',
    },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      department: true,
    },
  });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'CREATE', entity: 'Appointment', entityId: appointment.id },
  });

  return sendSuccess(res, appointment, 'Appointment booked successfully', 201);
}

export async function updateAppointment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { scheduledAt, status, reason, notes, doctorId, departmentId } = req.body;

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) return sendError(res, 'Appointment not found', 404);

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      status,
      reason,
      notes,
      doctorId,
      departmentId,
    },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      department: true,
    },
  });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'UPDATE', entity: 'Appointment', entityId: id, details: `Status: ${status}` },
  });

  return sendSuccess(res, updated, 'Appointment updated');
}

export async function cancelAppointment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: 'CANCELLED' },
  });
  return sendSuccess(res, updated, 'Appointment cancelled');
}
