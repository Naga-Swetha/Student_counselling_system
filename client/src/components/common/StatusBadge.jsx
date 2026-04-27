const statusStyles = {
  pending: 'badge badge-pending',
  accepted: 'badge badge-accepted',
  rejected: 'badge badge-rejected',
  completed: 'badge badge-completed',
  cancelled: 'badge badge-cancelled',
};

export default function StatusBadge({ status }) {
  return (
    <span className={statusStyles[status] || 'badge bg-slate-100 text-slate-600'}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}
