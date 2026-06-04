import fs from 'fs/promises';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.body.preferences) {
    updates.preferences = {
      ...req.user.preferences?.toObject?.(),
      ...req.body.preferences
    };
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      preferences: user.preferences,
      resume: user.resume
    }
  });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (req.user.resume?.path) {
    await fs.unlink(req.user.resume.path).catch(() => {});
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      resume: {
        fileName: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        mimeType: req.file.mimetype,
        size: req.file.size,
        uploadedAt: new Date()
      }
    },
    { new: true }
  );

  res.status(200).json({
    success: true,
    resume: user.resume
  });
});
