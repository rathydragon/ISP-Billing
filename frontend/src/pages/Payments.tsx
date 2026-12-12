import { useMemo } from 'react';
import { money } from '../api';
import { useFetch } from '../useFetch';
import type { Customer, Invoice, Payment } from '../types';

export default function Payments() {
  const payments = useFetch<Payment[]>('/payments');
  const customers = useFetch<Customer[]>('/customers');
  const invoices = useFetch<Invoice[]>('/invoices');
  const custById = useMemo(() => new Map((customers.data || []).map((c) => [c.id, c])), [customers.data]);
  const invById = useMemo(() => new Map((invoices.data || []).map((i) => [i.id, i])), [invoices.data]);
  const rows = [...(payments.data || [])].sort((a, b) => b.paidAt.localeCompare(a.paidAt));

  return (
    <div>
      <h1 className="mb-3 text-lg font-bold md:text-xl">ប្រវត្តិបង់ប្រាក់</h1>
      {payments.error && <p className="mb-3 text-red-600">{payments.error}</p>}
      <div className="space-y-2 md:hidden">
        {payments.loading && <p className="text-sm text-slate-500">កំពុងផ្ទុក...</p>}
        {!payments.loading && rows.length === 0 && <p className="card text-center text-sm text-slate-500">មិនមានការបង់ប្រាក់</p>}
        {rows.map((p) => (
          <div key={p.id} className="card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{custById.get(p.customerId)?.name || p.customerId}</p>
                <p className="text-xs text-slate-500">{new Date(p.paidAt).toLocaleString()}</p>
              </div>
              <p className="font-bold text-green-600">{money(p.amount)}</p>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="rounded bg-slate-100 px-1.5 py-0.5 uppercase text-slate-600">{p.method}</span>
              <span className="text-slate-500">ខែ {invById.get(p.invoiceId)?.month || '-'}</span>
              {p.note && <span className="truncate text-slate-400">· {p.note}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="w-full">
          <thead>
            <tr><th className="th">កាលបរិច្ឆេទ</th><th className="th">អតិថិជន</th><th className="th">ខែវិក្កយបត្រ</th><th className="th">ចំនួន</th><th className="th">វិធី</th><th className="th">កំណត់សម្គាល់</th></tr>
          </thead>
          <tbody>
            {payments.loading && <tr><td className="td text-slate-500" colSpan={6}>កំពុងផ្ទុក...</td></tr>}
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="td">{new Date(p.paidAt).toLocaleString()}</td>
                <td className="td font-medium">{custById.get(p.customerId)?.name || p.customerId}</td>
                <td className="td">{invById.get(p.invoiceId)?.month || '-'}</td>
                <td className="td">{money(p.amount)}</td>
                <td className="td uppercase">{p.method}</td>
                <td className="td text-slate-500">{p.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
