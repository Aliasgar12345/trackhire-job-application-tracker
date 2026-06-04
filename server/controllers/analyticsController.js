import dayjs from 'dayjs';
import { JOB_STATUSES } from '../config/constants.js';
import Job from '../models/Job.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const startOfMonth = dayjs().startOf('month').toDate();
  const startOfLastMonth = dayjs().subtract(1, 'month').startOf('month').toDate();
  const endOfLastMonth = dayjs().subtract(1, 'month').endOf('month').toDate();
  const last30Days = dayjs().subtract(30, 'day').toDate();

  const [
    statusCounts,
    monthlyCounts,
    totalApplications,
    interviews,
    offers,
    rejections,
    thisMonthApplications,
    lastMonthApplications,
    last30DayApplications,
    topCompanies,
    recentApplications,
    upcomingInterviews
  ] = await Promise.all([
      Job.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Job.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$appliedDate' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Job.countDocuments({ userId }),
      Job.countDocuments({ userId, status: 'Interview' }),
      Job.countDocuments({ userId, status: 'Offer' }),
      Job.countDocuments({ userId, status: 'Rejected' }),
      Job.countDocuments({ userId, appliedDate: { $gte: startOfMonth } }),
      Job.countDocuments({ userId, appliedDate: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
      Job.countDocuments({ userId, appliedDate: { $gte: last30Days } }),
      Job.aggregate([
        { $match: { userId } },
        { $group: { _id: '$company', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 5 }
      ]),
      Job.find({ userId }).sort({ createdAt: -1 }).limit(5),
      Job.find({
        userId,
        interviewDate: { $gte: new Date() }
      })
        .sort({ interviewDate: 1 })
        .limit(5)
    ]);

  const statusDistribution = JOB_STATUSES.map((status) => ({
    status,
    count: statusCounts.find((item) => item._id === status)?.count || 0
  }));

  const monthlyMap = new Map(monthlyCounts.map((item) => [item._id, item.count]));
  const applicationsByMonth = Array.from({ length: 12 }, (_item, index) => {
    const month = dayjs().subtract(11 - index, 'month').format('YYYY-MM');
    return {
      month,
      count: monthlyMap.get(month) || 0
    };
  });

  const dashboardStats = statusDistribution.reduce(
    (acc, item) => ({ ...acc, [item.status]: item.count }),
    { totalApplications }
  );

  const pipelineFunnel = ['Applied', 'OA', 'Interview', 'Offer'].map((status) => ({
    status,
    label: status === 'OA' ? 'Online Assessment' : status,
    count: statusDistribution.find((item) => item.status === status)?.count || 0
  }));

  res.status(200).json({
    success: true,
    analytics: {
      dashboardStats,
      statusDistribution,
      applicationsByMonth,
      interviewRate: totalApplications ? Number(((interviews / totalApplications) * 100).toFixed(2)) : 0,
      offerRate: totalApplications ? Number(((offers / totalApplications) * 100).toFixed(2)) : 0,
      rejectionRate: totalApplications ? Number(((rejections / totalApplications) * 100).toFixed(2)) : 0,
      applicationVelocity: {
        thisMonth: thisMonthApplications,
        lastMonth: lastMonthApplications,
        last30Days: last30DayApplications,
        monthOverMonthChange: lastMonthApplications
          ? Number((((thisMonthApplications - lastMonthApplications) / lastMonthApplications) * 100).toFixed(2))
          : thisMonthApplications ? 100 : 0
      },
      pipelineFunnel,
      topCompanies: topCompanies.map((item) => ({
        company: item._id || 'Unknown',
        count: item.count
      })),
      recentApplications,
      upcomingInterviews
    }
  });
});
