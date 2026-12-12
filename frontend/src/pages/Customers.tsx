import { useMemo, useState, type FormEvent } from 'react';
import { api, money } from '../api';
import { useFetch } from '../useFetch';
import Modal from '../components/Modal';
import Field from '../components/Field';
import StatusBadge from '../components/StatusBadge';
import type { Customer, Package } from '../types';

const EMPTY: Partial<Customer> = { name: '', phone: '', address: '', packageId: '', status: 'active', startDate: '' };

export default function Customers({ isAdmin }: { isAdmin: boolean }) {
  const customers = useFetch<Customer[]>('/customers');
  const packages = useFetch<Package[]>('/packages');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Customer> | null>(null);
  const [formError, setFormError] = useState('');

  const pkgById = useMemo(() => new Map((packages.data || []).map((p) => [p.id, p])), [packages.data]);
  const rows = (customers.data || []).filter((c) =>
    `${c.name} ${c.phone} ${c.address}`.toLowerCase().includes(search.toLowerCase()),
  );

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setFormError('');
    try {
      if (editing.id) await api(`/customers/${editing.id}`, { method: 'PUT', body: editing });
      else await api('/customers', { method: 'POST', body: editing });
      setEditing(null);
      customers.reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function remove(c: Customer) {
    if (!confirm(`លុបអតិថិជន "${c.name}"?`)) return;
    try {
      await api(`/customers/${c.id}`, { method: 'DELETE' });
      customers.reload();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const set = (k: keyof Customer, v: string) => setEditing((s) => ({ ...s, [k]: v }));

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-lg font-bold md:text-xl">អតិថិជន</h1>
        <div className="flex w-full gap-2 sm:w-auto">
          <input className="input min-w-0 flex-1 sm:w-56" placeholder="ស្វែងរក ឈ្មោះ/ទូរស័ព្ទ..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn whitespace-nowrap" onClick={() => setEditing({ ...EMPTY })}>+ បន្ថែម</button>
        </div>
      </div>
      {customers.error && <p className="mb-3 text-red-600">{customers.error}</p>}
      <div className="space-y-2 md:hidden">
        {customers.loading && <p className="text-sm text-slate-500">កំពុងផ្ទុក...</p>}
        {!customers.loading && rows.length === 0 && <p className="card text-center text-sm text-slate-500">មិនមានអតិថិជន</p>}
        {rows.map((c) => {
          const p = pkgById.get(c.packageId);
          return (
            <div key={c.id} className="card p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.name}</p>
                  <a href={`tel:${c.phone}`} className="text-sm text-blue-600">{c.phone}</a>
                </div>
                <StatusBadge status={c.status} />
              </div>
              {c.address && <p className="mt-1 truncate text-xs text-slate-500">{c.address}</p>}
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                <div className="min-w-0 text-xs text-slate-600">
                  <p className="truncate">{p ? `${p.name} · ${money(p.price)}` : '-'}</p>
                  {c.startDate && <p className="text-slate-400">ចាប់ផ្តើម {c.startDate}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button className="btn-light" onClick={() => setEditing({ ...c })}>កែ</button>
                  {isAdmin && <button className="btn-light text-red-600" onClick={() => remove(c)}>លុប</button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="w-full">
          <thead>
            <tr><th className="th">ឈ្មោះ</th><th className="th">ទូរស័ព្ទ</th><th className="th">អាសយដ្ឋាន</th><th className="th">កញ្ចប់</th><th className="th">ចាប់ផ្តើម</th><th className="th">ស្ថានភាព</th><th className="th" /></tr>
          </thead>
          <tbody>
            {customers.loading && <tr><td className="td text-slate-500" colSpan={7}>កំពុងផ្ទុក...</td></tr>}
            {rows.map((c) => {
              const p = pkgById.get(c.packageId);
              return (
                <tr key={c.id}>
                  <td className="td font-medium">{c.name}</td>
                  <td className="td">{c.phone}</td>
                  <td className="td text-slate-500">{c.address}</td>
                  <td className="td">{p ? `${p.name} (${money(p.price)})` : '-'}</td>
                  <td className="td">{c.startDate}</td>
                  <td className="td"><StatusBadge status={c.status} /></td>
                  <td className="td space-x-2 text-right whitespace-nowrap">
                    <button className="btn-light" onClick={() => setEditing({ ...c })}>កែ</button>
                    {isAdmin && <button className="btn-light text-red-600" onClick={() => remove(c)}>លុប</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing.id ? 'កែអតិថិជន' : 'បន្ថែមអតិថិជន'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <Field label="ឈ្មោះ"><input className="input" value={editing.name || ''} onChange={(e) => set('name', e.target.value)} required /></Field>
            <Field label="លេខទូរស័ព្ទ"><input className="input" value={editing.phone || ''} onChange={(e) => set('phone', e.target.value)} required /></Field>
            <Field label="អាសយដ្ឋាន"><input className="input" value={editing.address || ''} onChange={(e) => set('address', e.target.value)} /></Field>
            <Field label="កញ្ចប់">
              <select className="input" value={editing.packageId || ''} onChange={(e) => set('packageId', e.target.value)} required>
                <option value="">-- ជ្រើសរើស --</option>
                {packages.data
                  ?.filter((p) => p.active === 'true' || p.id === editing.packageId)
                  .map((p) => <option key={p.id} value={p.id}>{p.name} - {money(p.price)}</option>)}
              </select>
            </Field>
            <Field label="ថ្ងៃចាប់ផ្តើម"><input className="input" type="date" value={editing.startDate || ''} onChange={(e) => set('startDate', e.target.value)} /></Field>
            <Field label="ស្ថានភាព">
              <select className="input" value={editing.status} onChange={(e) => set('status', e.target.value)}>
                <option value="active">active</option>
                <option value="suspended">suspended</option>
                <option value="terminated">terminated</option>
              </select>
            </Field>
            {formError && <p className="mb-3 text-sm text-red-600">{formError}</p>}
            <button className="btn mt-1 w-full py-2.5">រក្សាទុក</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
