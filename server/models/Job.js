import mongoose from 'mongoose';
import { JOB_STATUSES } from '../config/constants.js';

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [120, 'Company cannot exceed 120 characters']
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters']
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters']
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [80, 'Salary cannot exceed 80 characters']
    },
    applicationUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Application URL cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: JOB_STATUSES,
      default: 'Applied'
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [3000, 'Notes cannot exceed 3000 characters']
    },
    appliedDate: {
      type: Date,
      default: Date.now
    },
    interviewDate: {
      type: Date,
      default: null
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

jobSchema.index({ company: 'text', jobTitle: 'text' });
jobSchema.index({ userId: 1, status: 1, createdAt: -1 });

const Job = mongoose.model('Job', jobSchema);

export default Job;
