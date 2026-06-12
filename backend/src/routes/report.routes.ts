import { Router } from 'express';
import { getSummary, getAppointmentStats, getRevenueReport } from '../controllers/report.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'));

router.get('/summary', getSummary);
router.get('/appointments', getAppointmentStats);
router.get('/revenue', getRevenueReport);

export default router;
