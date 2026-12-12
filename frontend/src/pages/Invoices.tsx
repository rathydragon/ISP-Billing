import { useMemo, useState, type FormEvent } from 'react';
import { api, money } from '../api';
import { useFetch } from '../useFetch';
import Modal from '../components/Modal';
import Field from '../components/Field';
import StatusBadge from '../components/StatusBadge';
import type { Customer, Invoice } from '../types';

const thisMonth = () => new Date().toISOString().slice(0, 7);
const today = () => new Date().toISOString().slice(0, 10);

export default function Invoices({ isAdmin }: { isAdmin: boolean }) {
  const [month, setMonth] = useState(thisMonth());
  const [status, setStatus] = useState('');
  const query = new URLSearchParams({ ...(month && { month }), ...(status && { status }) }).toString();
  const invoices = useFetch<Invoice[]>(`/invoices?${query}`);
  const customers = useFetch<Customer[]>('/customers');
  const custById = useMemo(() => new Map((customers.data || []).map((c) => [c.id, c])), [customers.data]);

  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState<Invoice | null>(null);
  const [method, setMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [payError, setPayError] = useState('');

  async function generate() {
    if (!month) return alert('សូមជ្រើសរើសខែ');
    if (!confirm(`បង្កើតវិក្កយបត្រខែ ${month} សម្រាប់អតិថិជន active ទាំងអស់?`)) return;
    setBusy(true);
    try {
      const r = await api<{ created: number }>('/invoices/generate', { method: 'POST', body: { month } });
      alert(`បានបង្កើត ${r.created} វិក្កយបត្រ`);
      invoices.reload();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (!paying) return;
    setPayError('');
    try {
      await api('/payments', { method: 'POST', body: { invoiceId: paying.id, method, note } });
      setPaying(null);
      invoices.reload();
    } catch (err) {
      setPayError((err as Error).message);
    }
  }

  async function voidInvoice(inv: Invoice) {
    if (!confirm('លុបចោល (void) វិក្កយបត្រនេះ?')) return;
    try {
      await api(`/invoices/${inv.id}/void`, { method: 'PUT' });
      invoices.reload();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const rows = invoices.data || [];
  const total = rows.filter((i) => i.status !== 'void').reduce((s, i) => s + Number(i.amount), 0);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold md:text-xl">វិក្កយបត្រ</h1>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <input className="input sm:w-40" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
          <select className="input sm:w-32" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">ទាំងអស់</option>
            <option value="unpaid">unpaid</option>
            <option value="paid">paid</option>
            <option value="void">void</option>
          </select>
          <button className="btn col-span-2 whitespace-nowrap" onClick={generate} disabled={busy}>
            {busy ? 'កំពុងបង្កើត...' : 'បង្កើតវិក្កយបត្រប្រចាំខែ'}
          </button>
        </div>
      </div>
      {invoices.error && <p className="mb-3 text-red-600">{invoices.error}</p>}
      <div className="space-y-2 md:hidden">
        {invoices.loading && <p className="text-sm text-slate-500">កំពុងផ្ទុក...</p>}
        {!invoices.loading && rows.length === 0 && <p className="card text-center text-sm text-slate-500">មិនមានវិក្កយបត្រ</p>}
        {rows.length > 0 && (
          <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2 text-sm">
            <span className="text-slate-600">សរុប ({rows.length})</span>
            <span className="font-bold text-blue-700">{money(total)}</span>
          </div>
        )}
        {rows.map((inv) => {
          const c = custById.get(inv.customerId);
          const overdue = inv.status === 'unpaid' && inv.dueDate < today();
          return (
            <div key={inv.id} className={`card p-3 ${overdue ? 'border-l-4 border-red-400' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c?.name || inv.customerId}</p>
                  <p className="text-xs text-slate-500">{c?.phone}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{money(inv.amount)}</p>
                  <StatusBadge status={overdue ? 'overdue' : inv.status} />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <p className="text-xs text-slate-500">ខែ {inv.month} · កំណត់ {inv.dueDate}</p>
                {inv.status === 'unpaid' && (
                  <div className="flex shrink-0 gap-2">
                    {isAdmin && <button className="btn-light text-red-600" onClick={() => voidInvoice(inv)}>Void</button>}
                    <button className="btn-light border-green-600 bg-green-600 text-white hover:bg-green-700" onClick={() => { setPaying(inv); setMethod('cash'); setNote(''); setPayError(''); }}>
                      ទទួលប្រាក់
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="w-full">
          <thead>
            <tr><th className="th">អតិថិជន</th><th className="th">ខែ</th><th className="th">ចំនួន</th><th className="th">ថ្ងៃកំណត់</th><th className="th">ស្ថានភាព</th><th className="th" /></tr>
          </thead>
          <tbody>
            {invoices.loading && <tr><td className="td text-slate-500" colSpan={6}>កំពុងផ្ទុក...</td></tr>}
            {!invoices.loading && rows.length === 0 && <tr><td className="td text-slate-500" colSpan={6}>មិនមានវិក្កយបត្រ</td></tr>}
            {rows.map((inv) => {
              const c = custById.get(inv.customerId);
              const overdue = inv.status === 'unpaid' && inv.dueDate < today();
              return (
                <tr key={inv.id}>
                  <td className="td font-medium">{c?.name || inv.customerId}<div className="text-xs text-slate-500">{c?.phone}</div></td>
                  <td className="td">{inv.month}</td>
                  <td className="td">{money(inv.amount)}</td>
                  <td className="td">{inv.dueDate}</td>
                  <td className="td"><StatusBadge status={overdue ? 'overdue' : inv.status} /></td>
                  <td className="td space-x-2 text-right whitespace-nowrap">
                    {inv.status === 'unpaid' && (
                      <button className="btn-light text-green-700" onClick={() => { setPaying(inv); setMethod('cash'); setNote(''); setPayError(''); }}>
                        ទទួលប្រាក់
                      </button>
                    )}
                    {isAdmin && inv.status === 'unpaid' && (
                      <button className="btn-light text-red-600" onClick={() => voidInvoice(inv)}>Void</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          {rows.length > 0 && (
            <tfoot>
              <tr><td className="td font-semibold" colSpan={2}>សរុប</td><td className="td font-semibold">{money(total)}</td><td className="td" colSpan={3} /></tr>
            </tfoot>
          )}
        </table>
      </div>

      {paying && (
        <Modal title="ទទួលការបង់ប្រាក់" onClose={() => setPaying(null)}>
          <form onSubmit={pay}>
            <p className="mb-4 text-sm">
              {custById.get(paying.customerId)?.name} — ខែ {paying.month} — <b>{money(paying.amount)}</b>
            </p>
            <Field label="វិធីបង់ប្រាក់">
              <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">សាច់ប្រាក់ (Cash)</option>
                <option value="aba">ABA</option>
                <option value="wing">Wing</option>
                <option value="bank">ធនាគារផ្សេងៗ</option>
                <option value="other">ផ្សេងៗ</option>
              </select>
            </Field>
            <Field label="កំណត់សម្គាល់"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            {payError && <p className="mb-3 text-sm text-red-600">{payError}</p>}
            <button className="btn mt-1 w-full py-2.5">បញ្ជាក់ការបង់ប្រាក់</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
