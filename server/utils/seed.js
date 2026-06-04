import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Job from '../models/Job.js';
import User from '../models/User.js';

dotenv.config();

const seed = async () => {
  await connectDB();
  await User.deleteMany({ email: 'demo@trackhire.dev' });

  const user = await User.create({
    name: 'Demo User',
    email: 'demo@trackhire.dev',
    password: 'password123'
  });

  await Job.insertMany([
    {
      company: 'NovaCloud',
      jobTitle: 'Frontend Engineer',
      location: 'Remote',
      salary: '$110k - $135k',
      status: 'Applied',
      appliedDate: new Date(),
      userId: user._id
    },
    {
      company: 'BrightLoop',
      jobTitle: 'MERN Stack Developer',
      location: 'New York, NY',
      salary: '$120k',
      status: 'Interview',
      appliedDate: new Date(),
      interviewDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      userId: user._id
    },
    {
      company: 'SignalWorks',
      jobTitle: 'Backend Developer',
      location: 'Austin, TX',
      status: 'OA',
      appliedDate: new Date(),
      userId: user._id
    }
  ]);

  console.log('Seed complete: demo@trackhire.dev / password123');
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
