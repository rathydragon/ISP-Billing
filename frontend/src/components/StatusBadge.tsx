const COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  paid: 'bg-green-100 text-green-700',
  unpaid: 'bg-amber-100 text-amber-700',
  suspended: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700',
  terminated: 'bg-slate-200 text-slate-600',
  void: 'bg-slate-200 text-slate-600',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[status] || 'bg-slate-100'}`}>
      {status}
    </span>
  );
}
