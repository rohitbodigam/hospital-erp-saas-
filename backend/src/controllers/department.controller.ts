import { Response } from 'express';
import prisma from '../lib/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function getAllDepartments(_req: AuthRequest, res: Response) {
  const departments = await prisma.department.findMany({
    where: { isActive: true },
    include: { _count: { select: { doctors: true, appointments: true } } },
    orderBy: { name: 'asc' },
  });
  return sendSuccess(res, departments);
}

export async function createDepartment(req: AuthRequest, res: Response) {
  const { name, description } = req.body;
  if (!name) return sendError(res, 'Department name is required');

  const dept = await prisma.department.create({ data: { name, description } });
  return sendSuccess(res, dept, 'Department created', 201);
}

export async function updateDepartment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const { name, description, isActive } = req.body;
  const updated = await prisma.department.update({ where: { id }, data: { name, description, isActive } });
  return sendSuccess(res, updated, 'Department updated');
}

export async function deleteDepartment(req: AuthRequest, res: Response) {
  const { id } = req.params;
  await prisma.department.update({ where: { id }, data: { isActive: false } });
  return sendSuccess(res, null, 'Department deactivated');
}
