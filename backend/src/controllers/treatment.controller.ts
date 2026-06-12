import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllTreatments(req: AuthRequest, res: Response) {
  const { patientId, status, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
  const where: Record<string, unknown> = {};
  if (patientId) where.patientId = patientId;
  if (status) where.status = status;

  const [treatments, total] = await Promise.all([
    prisma.treatment.findMany({
      where: where as any,
      include: {
        patient: { include: { user: { select: { firstName: true, lastName: true } } } },
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.treatment.count({ where: where as any }),
  ]);

  return sendSuccess(res, { treatments, total });
}

export async function createTreatment(req: AuthRequest, res: Response) {
  const { patientId, doctorId, title, description, startDate, endDate, notes, followUpAt } = req.body;
  if (!patientId || !doctorId || !title || !startDate) {
    return sendError(res, 'Patient, doctor, title, and start date are required');
  }

  const treatment = await prisma.treatment.create({
    data: {
      patientId, doctorId, title, description, notes,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      followUpAt: followUpAt ? new Date(followUpAt) : undefined,
    },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });
  return sendSuccess(res, treatment, 'Treatment created', 201);
}

export async function updateTreatment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { title, description, status, notes, endDate, followUpAt } = req.body;
  const updated = await prisma.treatment.update({
    where: { id },
    data: {
      title, description, status, notes,
      endDate: endDate ? new Date(endDate) : undefined,
      followUpAt: followUpAt ? new Date(followUpAt) : undefined,
    },
    include: {
      patient: { include: { user: { select: { firstName: true, lastName: true } } } },
      doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });
  return sendSuccess(res, updated, 'Treatment updated');
}
