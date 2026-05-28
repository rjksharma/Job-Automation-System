import express from 'express';
import * as applicationController from '../controllers/applicationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, applicationController.getApplications);
router.get('/:id', authenticate, applicationController.getApplicationDetails);
router.post('/apply', authenticate, applicationController.applyForJob);
router.post('/auto-apply', authenticate, applicationController.autoApplyJobs);
router.put('/:id/status', authenticate, applicationController.updateApplicationStatus);
router.get('/stats', authenticate, applicationController.getApplicationStats);
router.put('/:id/bookmark', authenticate, applicationController.bookmarkApplication);

export default router;
