import clsx from 'clsx';
import { STATUS_META } from '../../constants/jobs.js';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Applied;

  return (
    <span className={clsx('inline-flex rounded-md px-2 py-1 text-xs font-semibold ring-1', meta.className)}>
      {meta.label}
    </span>
  );
}
