import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Cache តាម path៖ ពេលត្រឡប់មកទំព័រដែលធ្លាប់បើក បង្ហាញទិន្នន័យចាស់ភ្លាម ហើយទាញថ្មីនៅខាងក្រោយ
const cache = new Map<string, unknown>();
window.addEventListener('auth:logout', () => cache.clear());

// ទាញទិន្នន័យពី API ហើយផ្តល់ reload() សម្រាប់ទាញម្តងទៀតក្រោយកែប្រែ
export function useFetch<T>(path: string) {
  const [data, setData] = useState<T | null>(() => (cache.get(path) as T) ?? null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(() => !cache.has(path));

  const reload = useCallback(async () => {
    if (!cache.has(path)) setLoading(true);
    setError('');
    try {
      const fresh = await api<T>(path);
      cache.set(path, fresh);
      setData(fresh);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    const cached = cache.get(path) as T | undefined;
    setData(cached ?? null);
    setLoading(cached === undefined);
    reload();
  }, [path, reload]);

  return { data, error, loading, reload };
}
