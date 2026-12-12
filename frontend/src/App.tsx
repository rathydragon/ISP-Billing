import { useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import type { User } from './types';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Packages from './pages/Packages';
import Invoices from './pages/Invoices';
import Payments from './pages/Payments';

const ICONS: Record<string, string> = {
  dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  customers: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  packages: 'M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z',
  invoices: 'M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
  payments: 'M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z',
  logout: 'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5-5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z',
};

function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

const PAGES = [
  { key: 'dashboard', label: 'ផ្ទាំងសង្ខេប', short: 'សង្ខេប' },
  { key: 'customers', label: 'អតិថិជន', short: 'អតិថិជន' },
  { key: 'packages', label: 'កញ្ចប់', short: 'កញ្ចប់' },
  { key: 'invoices', label: 'វិក្កយបត្រ', short: 'វិក្កយបត្រ' },
  { key: 'payments', label: 'ការបង់ប្រាក់', short: 'បង់ប្រាក់' },
] as const;
type PageKey = (typeof PAGES)[number]['key'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(!!getToken());
  const [page, setPage] = useState<PageKey>('dashboard');

  useEffect(() => {
    const logout = () => setUser(null);
    window.addEventListener('auth:logout', logout);
    if (getToken()) {
      api<{ user: User }>('/auth/me')
        .then((r) => setUser(r.user))
        .catch(() => setToken(null))
        .finally(() => setChecking(false));
    }
    return () => window.removeEventListener('auth:logout', logout);
  }, []);

  if (checking) return <p className="p-6 text-slate-500">កំពុងផ្ទុក...</p>;
  if (!user) return <Login onLogin={setUser} />;

  const isAdmin = user.role === 'admin';

  const logout = () => { setToken(null); setUser(null); };

  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-6xl items-center gap-3 px-3 md:h-14 md:px-4">
          <span className="flex items-center gap-1.5 font-bold text-blue-700">
            <Icon name="packages" className="h-5 w-5" />
            ISP Billing
          </span>
          <nav className="hidden flex-1 gap-1 md:flex">
            {PAGES.map((p) => (
              <button
                key={p.key}
                onClick={() => setPage(p.key)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm ${page === p.key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <Icon name={p.key} className="h-4 w-4" />
                {p.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sm text-slate-600">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold uppercase text-blue-700">
                {user.username.slice(0, 1)}
              </span>
              <span className="hidden sm:inline">{user.username}</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">{user.role}</span>
            </span>
            <button
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              <Icon name="logout" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-3 md:p-4">
        {page === 'dashboard' && <Dashboard />}
        {page === 'customers' && <Customers isAdmin={isAdmin} />}
        {page === 'packages' && <Packages isAdmin={isAdmin} />}
        {page === 'invoices' && <Invoices isAdmin={isAdmin} />}
        {page === 'payments' && <Payments />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {PAGES.map((p) => {
          const active = page === p.key;
          return (
            <button
              key={p.key}
              onClick={() => setPage(p.key)}
              className={`flex flex-col items-center gap-0.5 py-1.5 text-[11px] ${active ? 'text-blue-600' : 'text-slate-500'}`}
            >
              <span className={`rounded-full px-3 py-0.5 ${active ? 'bg-blue-100' : ''}`}>
                <Icon name={p.key} />
              </span>
              <span className="leading-tight">{p.short}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
