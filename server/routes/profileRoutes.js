import express from 'express';
import { body } from 'express-validator';
import { updateProfile, uploadResume } from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import uploadResumeMiddleware from '../middleware/uploadResume.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.put(
  '/',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('preferences.darkMode').optional().isBoolean().withMessage('Dark mode must be true or false'),
    body('preferences.reminderDaysBefore')
      .optional()
      .isInt({ min: 0, max: 14 })
      .withMessage('Reminder days must be between 0 and 14')
  ],
  validate,
  updateProfile
);

router.post('/resume', uploadResumeMiddleware.single('resume'), uploadResume);

export default router;
