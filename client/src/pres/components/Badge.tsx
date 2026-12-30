/**
 * Status badge presentational component.
 */

interface BadgeProps {
  status: string;
  className?: string;
}

export function Badge({ status, className = '' }: BadgeProps) {
  const variants: Record<string, string> = {
    present: 'bg-green-100 text-green-700',
    late: 'bg-orange-100 text-orange-700',
    early_out: 'bg-blue-100 text-blue-700',
    absent: 'bg-red-100 text-red-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[status] || ''} ${className}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default Badge;
