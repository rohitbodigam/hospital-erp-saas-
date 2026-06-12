import { Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

function generatePatientUid(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `PID-${year}-${random}`;
}

export async function getAllPatients(req: AuthRequest, res: Response) {
  const { search, page = '1', limit = '20' } = req.query;
  const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

  const where = search
    ? {
        OR: [
          { user: { firstName: { contains: search as string, mode: 'insensitive' as const } } },
          { user: { lastName: { contains: search as string, mode: 'insensitive' as const } } },
          { user: { email: { contains: search as string, mode: 'insensitive' as const } } },
          { patientUid: { contains: search as string, mode: 'insensitive' as const } },
          { user: { phone: { contains: search as string, mode: 'insensitive' as const } } },
        ],
      }
    : {};

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: { user: { select: { firstName: true, lastName: true, email: true, phone: true, role: true, isActive: true } } },
      skip,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.patient.count({ where }),
  ]);

  return sendSuccess(res, { patients, total, page: parseInt(page as string), limit: parseInt(limit as string) });
}

export async function getPatientById(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      user: { select: { firstName: true, lastName: true, email: true, phone: true, role: true } },
      appointments: {
        include: { doctor: { include: { user: { select: { firstName: true, lastName: true } } } }, department: true },
        orderBy: { scheduledAt: 'desc' },
        take: 10,
      },
      consultations: {
        include: { doctor: { include: { user: { select: { firstName: true, lastName: true } } } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
      prescriptions: {
        include: { items: true, doctor: { include: { user: { select: { firstName: true, lastName: true } } } } },
        orderBy: { issuedAt: 'desc' },
        take: 5,
      },
      bills: { orderBy: { generatedAt: 'desc' }, take: 5 },
      treatments: { orderBy: { createdAt: 'desc' }, take: 5 },
    },
  });

  if (!patient) return sendError(res, 'Patient not found', 404);
  return sendSuccess(res, patient);
}

export async function createPatient(req: AuthRequest, res: Response) {
  const {
    firstName, lastName, email, phone, password,
    dateOfBirth, bloodGroup, gender, address, city, state, pincode,
    emergencyContact, emergencyName, allergies, medicalHistory,
  } = req.body;

  if (!firstName || !lastName || !email) {
    return sendError(res, 'First name, last name and email are required');
  }

  const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existingUser) return sendError(res, 'Email already registered', 409);

  const passwordHash = await bcrypt.hash(password || 'Patient@123', 12);
  const patientUid = generatePatientUid();

  const result = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      firstName,
      lastName,
      phone,
      role: 'PATIENT',
      patient: {
        create: {
          patientUid,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
          bloodGroup: bloodGroup || 'UNKNOWN',
          gender,
          address,
          city,
          state,
          pincode,
          emergencyContact,
          emergencyName,
          allergies,
          medicalHistory,
        },
      },
    },
    include: { patient: true },
  });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'CREATE', entity: 'Patient', entityId: result.patient!.id },
  });

  const { passwordHash: _, ...safe } = result;
  return sendSuccess(res, safe, 'Patient created successfully', 201);
}

export async function updatePatient(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const patient = await prisma.patient.findUnique({ where: { id }, include: { user: true } });
  if (!patient) return sendError(res, 'Patient not found', 404);

  const {
    firstName, lastName, phone,
    dateOfBirth, bloodGroup, gender, address, city, state, pincode,
    emergencyContact, emergencyName, allergies, medicalHistory,
  } = req.body;

  await prisma.user.update({
    where: { id: patient.userId },
    data: { firstName, lastName, phone },
  });

  const updated = await prisma.patient.update({
    where: { id },
    data: {
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      bloodGroup,
      gender,
      address,
      city,
      state,
      pincode,
      emergencyContact,
      emergencyName,
      allergies,
      medicalHistory,
    },
    include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } },
  });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'UPDATE', entity: 'Patient', entityId: id },
  });

  return sendSuccess(res, updated, 'Patient updated successfully');
}

export async function deletePatient(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const patient = await prisma.patient.findUnique({ where: { id } });
  if (!patient) return sendError(res, 'Patient not found', 404);

  await prisma.user.update({ where: { id: patient.userId }, data: { isActive: false } });

  await prisma.auditLog.create({
    data: { userId: req.user?.userId, action: 'DELETE', entity: 'Patient', entityId: id },
  });

  return sendSuccess(res, null, 'Patient deactivated successfully');
}
