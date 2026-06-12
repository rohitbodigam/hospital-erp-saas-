import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { signToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendError(res, 'Email and password are required');
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: {
      doctor: { include: { department: true } },
      patient: true,
    },
  });

  if (!user || !user.isActive) {
    return sendError(res, 'Invalid credentials', 401);
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return sendError(res, 'Invalid credentials', 401);
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  // Log audit
  await prisma.auditLog.create({
    data: { userId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id },
  });

  const { passwordHash: _, ...userSafe } = user;
  return sendSuccess(res, { user: userSafe, token }, 'Login successful');
}

export async function logout(req: AuthRequest, res: Response) {
  if (req.user) {
    await prisma.auditLog.create({
      data: { userId: req.user.userId, action: 'LOGOUT', entity: 'User', entityId: req.user.userId },
    });
  }
  res.clearCookie('token');
  return sendSuccess(res, null, 'Logged out successfully');
}

export async function getMe(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: {
      doctor: { include: { department: true } },
      patient: true,
    },
  });
  if (!user) return sendError(res, 'User not found', 404);
  const { passwordHash: _, ...userSafe } = user;
  return sendSuccess(res, userSafe);
}

export async function changePassword(req: AuthRequest, res: Response) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return sendError(res, 'Both current and new passwords are required');
  }
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  if (!user) return sendError(res, 'User not found', 404);

  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isValid) return sendError(res, 'Current password is incorrect', 401);

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hashed } });
  return sendSuccess(res, null, 'Password changed successfully');
}
