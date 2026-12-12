import { useState, type FormEvent } from 'react';
import { api, money } from '../api';
import { useFetch } from '../useFetch';
import Modal from '../components/Modal';
import Field from '../components/Field';
import StatusBadge from '../components/StatusBadge';
import type { Package } from '../types';

const EMPTY = { name: '', speed: '', price: '', description: '', active: 'true' };

export default function Packages({ isAdmin }: { isAdmin: boolean }) {
  const { data, error, loading, reload } = useFetch<Package[]>('/packages');
  const [editing, setEditing] = useState<Partial<Package> | null>(null);
  const [formError, setFormError] = useState('');

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setFormError('');
    try {
      const body = { ...editing, active: editing.active === 'true' };
      if (editing.id) await api(`/packages/${editing.id}`, { method: 'PUT', body });
      else await api('/packages', { method: 'POST', body });
      setEditing(null);
      reload();
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  async function remove(p: Package) {
    if (!confirm(`លុបកញ្ចប់ "${p.name}"?`)) return;
    try {
      await api(`/packages/${p.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const set = (k: keyof Package, v: string) => setEditing((s) => ({ ...s, [k]: v }));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold md:text-xl">កញ្ចប់អ៊ីនធឺណិត</h1>
        {isAdmin && <button className="btn" onClick={() => setEditing({ ...EMPTY })}>+ បន្ថែមកញ្ចប់</button>}
      </div>
      {error && <p className="mb-3 text-red-600">{error}</p>}
      <div className="space-y-2 md:hidden">
        {loading && <p className="text-sm text-slate-500">កំពុងផ្ទុក...</p>}
        {data?.map((p) => (
          <div key={p.id} className="card p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.name}</p>
                <p className="text-sm text-slate-500">{p.speed}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-600">{money(p.price)}<span className="text-xs font-normal text-slate-400">/ខែ</span></p>
                <StatusBadge status={p.active === 'true' ? 'active' : 'void'} />
              </div>
            </div>
            {p.description && <p className="mt-1 text-xs text-slate-500">{p.description}</p>}
            {isAdmin && (
              <div className="mt-2 flex justify-end gap-2 border-t border-slate-100 pt-2">
                <button className="btn-light" onClick={() => setEditing({ ...p })}>កែ</button>
                <button className="btn-light text-red-600" onClick={() => remove(p)}>លុប</button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="w-full">
          <thead>
            <tr><th className="th">ឈ្មោះ</th><th className="th">ល្បឿន</th><th className="th">តម្លៃ/ខែ</th><th className="th">ពិពណ៌នា</th><th className="th">ស្ថានភាព</th>{isAdmin && <th className="th" />}</tr>
          </thead>
          <tbody>
            {loading && <tr><td className="td text-slate-500" colSpan={6}>កំពុងផ្ទុក...</td></tr>}
            {data?.map((p) => (
              <tr key={p.id}>
                <td className="td font-medium">{p.name}</td>
                <td className="td">{p.speed}</td>
                <td className="td">{money(p.price)}</td>
                <td className="td text-slate-500">{p.description}</td>
                <td className="td"><StatusBadge status={p.active === 'true' ? 'active' : 'void'} /></td>
                {isAdmin && (
                  <td className="td space-x-2 text-right whitespace-nowrap">
                    <button className="btn-light" onClick={() => setEditing({ ...p })}>កែ</button>
                    <button className="btn-light text-red-600" onClick={() => remove(p)}>លុប</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing.id ? 'កែកញ្ចប់' : 'បន្ថែមកញ្ចប់'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <Field label="ឈ្មោះ"><input className="input" value={editing.name || ''} onChange={(e) => set('name', e.target.value)} required /></Field>
            <Field label="ល្បឿន (ឧ. 20 Mbps)"><input className="input" value={editing.speed || ''} onChange={(e) => set('speed', e.target.value)} /></Field>
            <Field label="តម្លៃ/ខែ ($)"><input className="input" type="number" min="0" step="0.01" value={editing.price || ''} onChange={(e) => set('price', e.target.value)} required /></Field>
            <Field label="ពិពណ៌នា"><input className="input" value={editing.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <Field label="ស្ថានភាព">
              <select className="input" value={editing.active} onChange={(e) => set('active', e.target.value)}>
                <option value="true">បើក (active)</option>
                <option value="false">បិទ (inactive)</option>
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
