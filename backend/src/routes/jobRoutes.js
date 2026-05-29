import express from 'express';
import * as jobController from '../controllers/jobController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/search', authenticate, jobController.searchJobs);
router.post('/scrape', authenticate, jobController.startJobScraping);
router.get('/tracked', authenticate, jobController.getTrackedJobs);
router.get('/saved', authenticate, jobController.getSavedJobs);
router.post('/save', authenticate, jobController.saveJob);
router.post('/queue', authenticate, jobController.toggleQueuedJob);
router.get('/:id', authenticate, jobController.getJobDetails);

export default router;
