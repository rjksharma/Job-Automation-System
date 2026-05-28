import express from 'express';
import * as jobController from '../controllers/jobController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/search', jobController.searchJobs);
router.post('/scrape', authenticate, jobController.startJobScraping);
router.get('/saved', authenticate, jobController.getSavedJobs);
router.post('/save', authenticate, jobController.saveJob);
router.get('/:id', jobController.getJobDetails);

export default router;
