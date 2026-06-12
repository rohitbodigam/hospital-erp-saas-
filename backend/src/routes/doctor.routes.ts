import { Router } from 'express';
import { getAllDoctors, getDoctorById, createDoctor, updateDoctor } from '../controllers/doctor.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);
router.post('/', authorize('ADMIN'), createDoctor);
router.put('/:id', authorize('ADMIN'), updateDoctor);

export default router;
