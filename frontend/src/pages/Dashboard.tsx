import { money } from '../api';
import { useFetch } from '../useFetch';
import type { DashboardStats } from '../types';

function Stat({ label, value, tone = 'text-slate-900' }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="card p-3 md:p-4">
      <p className="truncate text-xs text-slate-500 md:text-sm">{label}</p>
      <p className={`mt-0.5 text-xl font-bold md:text-2xl ${tone}`}>{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { data, error, loading } = useFetch<DashboardStats>('/dashboard');
  if (loading) return <p className="text-slate-500">កំពុងផ្ទុក...</p>;
  if (error || !data) return <p className="text-red-600">{error}</p>;
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h1 className="text-lg font-bold md:text-xl">ផ្ទាំងសង្ខេប</h1>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs text-slate-500 shadow-sm">{data.month}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <Stat label="អតិថិជនសរុប" value={data.customers.total} />
        <Stat label="អតិថិជនកំពុងប្រើ" value={data.customers.active} tone="text-green-600" />
        <Stat label="អតិថិជនផ្អាក" value={data.customers.suspended} tone="text-amber-600" />
        <Stat label="ចំណូលខែនេះ" value={money(data.revenueThisMonth)} tone="text-blue-600" />
        <Stat label={`មិនទាន់បង់ (${data.unpaidCount})`} value={money(data.unpaidTotal)} tone="text-amber-600" />
        <Stat label="ហួសកំណត់" value={data.overdueCount} tone="text-red-600" />
      </div>
    </div>
  );
}
