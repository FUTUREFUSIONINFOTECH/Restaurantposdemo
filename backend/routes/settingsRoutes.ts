import { Router } from 'express';
import { settingsController } from '../controllers/settingsController.ts';
import { requireAuth, requireRoles } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get(
  '/dashboard',
  requireRoles('SUPER_ADMIN', 'HOTEL_ADMIN', 'RECEPTION'),
  settingsController.dashboardSummary
);

router.get(
  '/settings',
  requireRoles('SUPER_ADMIN', 'HOTEL_ADMIN', 'RECEPTION', 'WAITER', 'KITCHEN', 'DELIVERY'),
  settingsController.get
);

router.put(
  '/settings',
  requireRoles('SUPER_ADMIN', 'HOTEL_ADMIN'),
  settingsController.update
);

router.get(
  '/audit-logs',
  requireRoles('SUPER_ADMIN', 'HOTEL_ADMIN'),
  settingsController.listAuditLogs
);

export default router;
