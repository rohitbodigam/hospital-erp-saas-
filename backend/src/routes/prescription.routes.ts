import { Router } from 'express';
import { getAllPrescriptions, getPrescriptionById, createPrescription } from '../controllers/prescription.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllPrescriptions);
router.post('/', authorize('DOCTOR', 'ADMIN'), createPrescription);
router.get('/:id', getPrescriptionById);

export default router;
