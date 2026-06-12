import { Router } from 'express';
import { getAllConsultations, getConsultationById, createConsultation, updateConsultation } from '../controllers/consultation.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllConsultations);
router.post('/', authorize('DOCTOR', 'ADMIN'), createConsultation);
router.get('/:id', getConsultationById);
router.put('/:id', authorize('DOCTOR', 'ADMIN'), updateConsultation);

export default router;
