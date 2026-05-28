import express from 'express';
import * as jobController from '../controllers/jobController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/search', jobController.searchJobs);
router.get('/:id', jobController.getJobDetails);
router.post('/scrape', authenticate, jobController.startJobScraping);
router.get('/saved', authenticate, jobController.getSavedJobs);
router.post('/save', authenticate, jobController.saveJob);

export default router;
