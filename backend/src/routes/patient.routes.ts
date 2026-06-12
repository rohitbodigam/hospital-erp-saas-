import { Router } from 'express';
import { getAllPatients, getPatientById, createPatient, updatePatient, deletePatient } from '../controllers/patient.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'), getAllPatients);
router.post('/', authorize('ADMIN', 'RECEPTIONIST'), createPatient);
router.get('/:id', getPatientById);
router.put('/:id', authorize('ADMIN', 'RECEPTIONIST'), updatePatient);
router.delete('/:id', authorize('ADMIN'), deletePatient);

export default router;
