import { Router } from 'express';
import { authController } from '../controllers/authController.ts';
import { requireAuth, verifyCookieCsrfOrigin } from '../middleware/auth.ts';
import { authRateLimiter } from '../middleware/rateLimiter.ts';

const router = Router();

router.get('/bootstrap-status', authController.bootstrapStatus);
router.post('/bootstrap', authRateLimiter, authController.bootstrap);
router.post('/login', authRateLimiter, authController.login);
router.post('/refresh', verifyCookieCsrfOrigin, authController.refresh);
router.post('/logout', verifyCookieCsrfOrigin, authController.logout);
router.get('/me', requireAuth, authController.me);
router.post('/change-password', requireAuth, authController.changePassword);

export default router;
