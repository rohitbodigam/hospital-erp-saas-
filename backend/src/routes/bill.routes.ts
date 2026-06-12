import { Router } from 'express';
import { getAllBills, getBillById, createBill, updateBill, recordPayment } from '../controllers/bill.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', getAllBills);
router.post('/', authorize('ADMIN', 'RECEPTIONIST'), createBill);
router.get('/:id', getBillById);
router.put('/:id', authorize('ADMIN', 'RECEPTIONIST'), updateBill);
router.post('/:id/pay', authorize('ADMIN', 'RECEPTIONIST'), recordPayment);

export default router;
