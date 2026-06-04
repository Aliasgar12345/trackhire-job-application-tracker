export const JOB_STATUSES = ['Applied', 'OA', 'Interview', 'Rejected', 'Offer'];

export const SORT_OPTIONS = {
  latest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  appliedLatest: { appliedDate: -1 },
  appliedOldest: { appliedDate: 1 }
};
