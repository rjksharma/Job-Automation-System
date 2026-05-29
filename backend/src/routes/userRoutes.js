import express from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, validateFileUpload } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/profile', authenticate, userController.getUserProfile);
router.put('/profile', authenticate, userController.updateUserProfile);
router.post('/upload-photo', authenticate, upload.single('photo'), validateFileUpload, userController.uploadProfilePhoto);
router.post('/upload-cv', authenticate, upload.single('cv'), validateFileUpload, userController.uploadCV);
router.delete('/cv/:index', authenticate, userController.deleteCV);
router.put('/preferences', authenticate, userController.updateJobPreferences);
router.put('/automation-settings', authenticate, userController.updateAutomationSettings);
router.post('/experience', authenticate, userController.addExperience);
router.put('/experience/:index', authenticate, userController.updateExperience);
router.delete('/experience/:index', authenticate, userController.deleteExperience);
router.post('/skills', authenticate, userController.addSkill);
router.put('/skills/:index', authenticate, userController.updateSkill);
router.delete('/skills/:index', authenticate, userController.deleteSkill);

export default router;
