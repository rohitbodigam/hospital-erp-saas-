import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllConsultations(req: AuthRequest, res: Response) {
  const { patientId, doctorId, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const where: Record<string, unknown> = {};
  if (patientId) where.patientId = patientId;
  if (doctorId) where.doctorId = doctorId;

  if (req.user?.role === 'DOCTOR') {
    const doc = await prisma.doctor.findUnique({ where: { userId: req.user.userId } });
    if (doc) where.doctorId = doc.id;
  }

  const [consultations, total] = await Promise.all([
    prisma.consultation.findMany({
      where: where as any,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
        prescriptions: { include: { items: true } },
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.consultation.count({ where: where as any }),
  ]);

  return sendSuccess(res, { consultations, total });
}

export async function getConsultationById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const consultation = await prisma.consultation.findUnique({
    where: { id },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } }, department: true } },
      appointment: true,
      prescriptions: { include: { items: true } },
    },
  });
  if (!consultation) return sendError(res, 'Consultation not found', 404);
  return sendSuccess(res, consultation);
}

export async function createConsultation(req: AuthRequest, res: Response) {
  const {
    appointmentId, patientId, doctorId,
    symptoms, diagnosis, clinicalNotes,
    temperature, bloodPressure, pulse, weight, height, followUpDate,
  } = req.body;

  if (!appointmentId || !patientId || !doctorId) {
    return sendError(res, 'Appointment, patient and doctor are required');
  }

  const consultation = await prisma.consultation.create({
    data: {
      appointmentId, patientId, doctorId,
      symptoms, diagnosis, clinicalNotes,
      temperature: temperature ? parseFloat(temperature) : undefined,
      bloodPressure, pulse: pulse ? parseInt(pulse) : undefined,
      weight: weight ? parseFloat(weight) : undefined,
      height: height ? parseFloat(height) : undefined,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
    },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  // Auto-update appointment to IN_PROGRESS
  await prisma.appointment.update({ where: { id: appointmentId }, data: { status: 'IN_PROGRESS' } });

  return sendSuccess(res, consultation, 'Consultation created', 201);
}

export async function updateConsultation(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const {
    symptoms, diagnosis, clinicalNotes,
    temperature, bloodPressure, pulse, weight, height, followUpDate,
  } = req.body;

  const updated = await prisma.consultation.update({
    where: { id },
    data: {
      symptoms, diagnosis, clinicalNotes,
      temperature: temperature ? parseFloat(temperature) : undefined,
      bloodPressure, pulse: pulse ? parseInt(pulse) : undefined,
      weight: weight ? parseFloat(weight) : undefined,
      height: height ? parseFloat(height) : undefined,
      followUpDate: followUpDate ? new Date(followUpDate) : undefined,
    },
    include: { prescriptions: { include: { items: true } } },
  });
  return sendSuccess(res, updated, 'Consultation updated');
}
