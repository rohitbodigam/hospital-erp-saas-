import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllPrescriptions(req: AuthRequest, res: Response) {
  const { patientId, doctorId, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const where: Record<string, unknown> = {};
  if (patientId) where.patientId = patientId;
  if (doctorId) where.doctorId = doctorId;

  if (req.user?.role === 'DOCTOR') {
    const doc = await prisma.doctor.findUnique({ where: { userId: req.user.userId } });
    if (doc) where.doctorId = doc.id;
  } else if (req.user?.role === 'PATIENT') {
    const pat = await prisma.patient.findUnique({ where: { userId: req.user.userId } });
    if (pat) where.patientId = pat.id;
  }

  const [prescriptions, total] = await Promise.all([
    prisma.prescription.findMany({
      where: where as any,
      include: {
        items: true,
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
        consultation: { select: { diagnosis: true, symptoms: true } },
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { issuedAt: 'desc' },
    }),
    prisma.prescription.count({ where: where as any }),
  ]);

  return sendSuccess(res, { prescriptions, total });
}

export async function getPrescriptionById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const prescription = await prisma.prescription.findUnique({
    where: { id },
    include: {
      items: true,
      patient: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } }, department: true } },
      consultation: true,
    },
  });
  if (!prescription) return sendError(res, 'Prescription not found', 404);
  return sendSuccess(res, prescription);
}

export async function createPrescription(req: AuthRequest, res: Response) {
  const { consultationId, patientId, doctorId, notes, items } = req.body;
  if (!consultationId || !patientId || !doctorId || !items?.length) {
    return sendError(res, 'Consultation, patient, doctor, and at least one medicine are required');
  }

  const prescription = await prisma.prescription.create({
    data: {
      consultationId, patientId, doctorId, notes,
      items: { create: items },
    },
    include: { items: true, patient: { include: { user: { select: { firstName: true, lastName: true } } } } },
  });

  return sendSuccess(res, prescription, 'Prescription created', 201);
}
