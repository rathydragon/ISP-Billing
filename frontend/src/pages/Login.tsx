import { useState, type FormEvent } from 'react';
import { api, setToken } from '../api';
import type { User } from '../types';

export default function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      setToken(res.token);
      onLogin(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 sm:items-center sm:justify-center sm:p-4">
      <div className="flex flex-1 flex-col items-center justify-center px-6 pt-10 pb-8 text-white sm:flex-none sm:pt-0">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-9 w-9" aria-hidden="true">
            <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold">ISP Billing</h1>
        <p className="mt-1 text-sm text-blue-100">ប្រព័ន្ធគ្រប់គ្រងវិក្កយបត្រអ៊ីនធឺណិត</p>
      </div>

      <form
        onSubmit={submit}
        className="w-full rounded-t-3xl bg-white px-6 pt-7 pb-[max(2rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-sm sm:rounded-2xl sm:pb-7"
      >
        <h2 className="text-lg font-bold text-slate-800">ចូលប្រើប្រព័ន្ធ</h2>
        <p className="mb-5 text-sm text-slate-500">សូមបញ្ចូលឈ្មោះអ្នកប្រើ និងពាក្យសម្ងាត់</p>

        <label className="mb-3 block">
          <span className="mb-1 block text-xs font-medium text-slate-600">ឈ្មោះអ្នកប្រើ</span>
          <input
            className="input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
          />
        </label>

        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-medium text-slate-600">ពាក្យសម្ងាត់</span>
          <div className="relative">
            <input
              className="input pr-11"
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
              aria-label={showPw ? 'លាក់ពាក្យសម្ងាត់' : 'បង្ហាញពាក្យសម្ងាត់'}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
                {showPw && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </div>
        </label>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">{error}</p>
        )}

        <button className="btn w-full py-3 text-base sm:py-2.5 sm:text-sm" disabled={busy || !username || !password}>
          {busy ? 'កំពុងចូល...' : 'ចូល (Login)'}
        </button>
      </form>
    </div>
  );
}
