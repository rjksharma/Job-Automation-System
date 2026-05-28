import express from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate, validateFileUpload } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.get('/profile', authenticate, userController.getUserProfile);
router.put('/profile', authenticate, userController.updateUserProfile);
router.post('/upload-photo', authenticate, upload.single('photo'), userController.uploadProfilePhoto);
router.post('/upload-cv', authenticate, upload.single('cv'), userController.uploadCV);
router.put('/preferences', authenticate, userController.updateJobPreferences);
router.post('/experience', authenticate, userController.addExperience);
router.post('/skills', authenticate, userController.addSkill);

export default router;
