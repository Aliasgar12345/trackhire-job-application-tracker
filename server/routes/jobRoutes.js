import express from 'express';
import { body, param, query } from 'express-validator';
import { JOB_STATUSES } from '../config/constants.js';
import {
  createJob,
  deleteJob,
  exportJobsCsv,
  getInterviewReminders,
  getJob,
  getJobs,
  updateJob
} from '../controllers/jobController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = express.Router();

const objectIdParam = param('id').isMongoId().withMessage('Invalid job id');
const jobValidation = [
  body('company').trim().notEmpty().withMessage('Company is required'),
  body('jobTitle').trim().notEmpty().withMessage('Job title is required'),
  body('applicationUrl').optional({ checkFalsy: true }).isURL().withMessage('Application URL must be valid'),
  body('status').optional().isIn(JOB_STATUSES).withMessage('Invalid job status'),
  body('appliedDate').optional().isISO8601().withMessage('Applied date must be a valid date'),
  body('interviewDate')
    .optional({ values: 'falsy' })
    .custom((value) => {
      if (value === null || value === undefined || value === '') return true;
      return !Number.isNaN(Date.parse(value));
    })
    .withMessage('Interview date must be valid')
];

router.use(protect);

router.get(
  '/',
  [
    query('status').optional().isIn(JOB_STATUSES).withMessage('Invalid status filter'),
    query('sort').optional().isIn(['latest', 'oldest', 'appliedLatest', 'appliedOldest']).withMessage('Invalid sort option'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive number'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
  ],
  validate,
  getJobs
);
router.get('/export/csv', exportJobsCsv);
router.get('/reminders/interviews', getInterviewReminders);
router.get('/:id', objectIdParam, validate, getJob);
router.post('/', jobValidation, validate, createJob);
router.put('/:id', [objectIdParam, ...jobValidation.map((rule) => rule.optional())], validate, updateJob);
router.delete('/:id', objectIdParam, validate, deleteJob);

export default router;
