import { SORT_OPTIONS } from '../config/constants.js';
import Job from '../models/Job.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildJobQuery = (req) => {
  const { search, status } = req.query;
  const query = { userId: req.user._id };

  if (status) {
    query.status = status;
  }

  if (search?.trim()) {
    const safeSearch = escapeRegex(search.trim());
    query.$or = [
      { company: { $regex: safeSearch, $options: 'i' } },
      { jobTitle: { $regex: safeSearch, $options: 'i' } }
    ];
  }

  return query;
};

export const getJobs = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const sort = SORT_OPTIONS[req.query.sort] || SORT_OPTIONS.latest;
  const query = buildJobQuery(req);

  const [jobs, total] = await Promise.all([
    Job.find(query).sort(sort).skip(skip).limit(limit),
    Job.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    count: jobs.length,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1
    },
    jobs
  });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, userId: req.user._id });

  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({ success: true, job });
});

export const createJob = asyncHandler(async (req, res) => {
  const job = await Job.create({
    ...req.body,
    userId: req.user._id
  });

  res.status(201).json({ success: true, job });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({ success: true, job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

  if (!job) {
    throw new ApiError(404, 'Job application not found');
  }

  res.status(200).json({
    success: true,
    message: 'Job application deleted'
  });
});

export const exportJobsCsv = asyncHandler(async (req, res) => {
  const jobs = await Job.find(buildJobQuery(req)).sort(SORT_OPTIONS.latest);
  const columns = [
    'company',
    'jobTitle',
    'location',
    'salary',
    'applicationUrl',
    'status',
    'appliedDate',
    'interviewDate',
    'notes'
  ];

  const escapeCsv = (value) => {
    if (value === null || value === undefined) return '';
    const normalized = value instanceof Date ? value.toISOString() : String(value);
    return `"${normalized.replaceAll('"', '""')}"`;
  };

  const rows = jobs.map((job) => columns.map((column) => escapeCsv(job[column])).join(','));
  const csv = [columns.join(','), ...rows].join('\n');

  res.header('Content-Type', 'text/csv');
  res.attachment(`trackhire-applications-${Date.now()}.csv`);
  res.send(csv);
});

export const getInterviewReminders = asyncHandler(async (req, res) => {
  const daysBefore = Number(req.user.preferences?.reminderDaysBefore ?? 1);
  const now = new Date();
  const reminderWindow = new Date(now.getTime() + daysBefore * 24 * 60 * 60 * 1000);

  const reminders = await Job.find({
    userId: req.user._id,
    status: 'Interview',
    interviewDate: {
      $gte: now,
      $lte: reminderWindow
    }
  }).sort({ interviewDate: 1 });

  res.status(200).json({
    success: true,
    count: reminders.length,
    daysBefore,
    reminders
  });
});
