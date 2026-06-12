import { Router } from 'express';
import { getAllAppointments, getAppointmentById, createAppointment, updateAppointment, cancelAppointment } from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllAppointments);
router.post('/', authorize('ADMIN', 'RECEPTIONIST', 'PATIENT'), createAppointment);
router.get('/:id', getAppointmentById);
router.put('/:id', authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'), updateAppointment);
router.patch('/:id/cancel', cancelAppointment);

export default router;
