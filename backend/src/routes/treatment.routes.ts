import { Router } from 'express';
import { getAllTreatments, createTreatment, updateTreatment } from '../controllers/treatment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllTreatments);
router.post('/', authorize('DOCTOR', 'ADMIN'), createTreatment);
router.put('/:id', authorize('DOCTOR', 'ADMIN'), updateTreatment);

export default router;
