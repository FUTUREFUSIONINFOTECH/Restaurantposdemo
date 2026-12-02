import { Router } from 'express';
import { userController } from '../controllers/userController.ts';
import { requireAuth, requireRoles } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);
router.use(requireRoles('SUPER_ADMIN', 'HOTEL_ADMIN'));

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.patch('/:id/status', userController.toggleStatus);
router.post('/:id/reset-password', userController.resetPassword);

export default router;
