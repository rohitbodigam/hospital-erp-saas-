import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllDoctors(req: AuthRequest, res: Response) {
  const { departmentId, search } = req.query;
  const where: Record<string, unknown> = { user: { isActive: true } };
  if (departmentId) where.departmentId = departmentId;
  if (search) {
    where.OR = [
      { user: { firstName: { contains: search, mode: 'insensitive' } } },
      { user: { lastName: { contains: search, mode: 'insensitive' } } },
      { specialization: { contains: search, mode: 'insensitive' } },
    ];
  }

  const doctors = await prisma.doctor.findMany({
    where: where as any,
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true } },
      department: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return sendSuccess(res, doctors);
}

export async function getDoctorById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const doctor = await prisma.doctor.findUnique({
    where: { id },
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true } },
      department: true,
      appointments: {
        where: { status: { in: ['SCHEDULED', 'CONFIRMED'] } },
        include: { patient: { include: { user: { select: { firstName: true, lastName: true } } } } },
        orderBy: { scheduledAt: 'asc' },
        take: 10,
      },
    },
  });
  if (!doctor) return sendError(res, 'Doctor not found', 404);
  return sendSuccess(res, doctor);
}

export async function createDoctor(req: AuthRequest, res: Response) {
  const { firstName, lastName, email, phone, password, departmentId, specialization, licenseNumber, bio, consultFee } = req.body;
  if (!firstName || !lastName || !email || !departmentId || !specialization || !licenseNumber) {
    return sendError(res, 'Required fields missing');
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return sendError(res, 'Email already in use', 409);

  const passwordHash = await bcrypt.hash(password || 'Doctor@123', 12);

  const result = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      phone,
      role: 'DOCTOR',
      doctor: {
        create: {
          departmentId,
          specialization,
          licenseNumber,
          bio,
          consultFee: consultFee || 500,
        },
      },
    },
    include: { doctor: { include: { department: true } } },
  });

  const { passwordHash: _, ...safe } = result;
  return sendSuccess(res, safe, 'Doctor created successfully', 201);
}

export async function updateDoctor(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { firstName, lastName, phone, specialization, bio, consultFee, departmentId, isAvailable } = req.body;

  const doctor = await prisma.doctor.findUnique({ where: { id }, include: { user: true } });
  if (!doctor) return sendError(res, 'Doctor not found', 404);

  await prisma.user.update({ where: { id: doctor.userId }, data: { firstName, lastName, phone } });
  const updated = await prisma.doctor.update({
    where: { id },
    data: { specialization, bio, consultFee, departmentId, isAvailable },
    include: { user: { select: { firstName: true, lastName: true, email: true } }, department: true },
  });

  return sendSuccess(res, updated, 'Doctor updated successfully');
}
