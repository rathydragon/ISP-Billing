// ភ្ជាប់ទៅ Google Sheets តាមរយៈ Apps Script Web App (ប្រើ fetch របស់ Node ផ្ទាល់ មិនបន្ថែម library)
import crypto from 'node:crypto';

const URL_ = process.env.SHEETS_API_URL;
const SECRET = process.env.SHEETS_API_SECRET;

async function call(payload) {
  if (!URL_ || !SECRET) throw new Error('SHEETS_API_URL / SHEETS_API_SECRET មិនទាន់កំណត់ក្នុង .env');
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, secret: SECRET }),
    redirect: 'follow',
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Sheets API ឆ្លើយតបមិនមែន JSON (HTTP ${res.status})`);
  }
  if (!json.ok) throw new Error(json.error || 'Sheets API error');
  return json.data;
}

export const newId = () => crypto.randomUUID();

// Cache ក្នុង memory៖ ការហៅ Apps Script ម្តងៗចំណាយ ~1.5-2 វិនាទី ទោះ sheet ទទេក៏ដោយ
// ដូច្នេះរក្សាលទ្ធផល list ទុក ហើយលុប cache របស់ sheet នោះវិញពេលមានការកែប្រែ
// (CACHE_TTL_MS ការពារករណីកែទិន្នន័យផ្ទាល់ក្នុង Google Sheet)
const TTL = Number(process.env.CACHE_TTL_MS) || 60_000;
const cache = new Map(); // sheet -> { at, promise }

function list(sheet) {
  const hit = cache.get(sheet);
  if (hit && Date.now() - hit.at < TTL) return hit.promise;
  const promise = call({ action: 'list', sheet });
  cache.set(sheet, { at: Date.now(), promise });
  promise.catch(() => cache.get(sheet)?.promise === promise && cache.delete(sheet));
  return promise;
}

async function write(sheet, payload) {
  cache.delete(sheet);
  try {
    return await call({ ...payload, sheet });
  } finally {
    cache.delete(sheet);
  }
}

export const db = {
  list,
  insert: (sheet, rows) => write(sheet, { action: 'insert', rows: Array.isArray(rows) ? rows : [rows] }),
  update: (sheet, id, data) => write(sheet, { action: 'update', id, data }),
  remove: (sheet, id) => write(sheet, { action: 'remove', id }),
  async find(sheet, id) {
    const rows = await list(sheet);
    return rows.find((r) => r.id === id) || null;
  },
};
