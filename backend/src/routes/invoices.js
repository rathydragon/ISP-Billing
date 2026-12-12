import { Router } from 'express';
import { db, newId } from '../sheets.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

router.get('/', async (req, res, next) => {
  try {
    const { month, status, customerId } = req.query;
    let rows = await db.list('Invoices');
    if (month) rows = rows.filter((r) => r.month === month);
    if (status) rows = rows.filter((r) => r.status === status);
    if (customerId) rows = rows.filter((r) => r.customerId === customerId);
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// បង្កើតវិក្កយបត្រប្រចាំខែ សម្រាប់អតិថិជន active ទាំងអស់ (រំលងអ្នកដែលមានរួចហើយក្នុងខែនោះ)
router.post('/generate', async (req, res, next) => {
  try {
    const { month, dueDay = 10 } = req.body || {};
    if (!MONTH_RE.test(month || '')) return res.status(400).json({ error: 'month ត្រូវជាទម្រង់ YYYY-MM' });
    const [customers, packages, invoices] = await Promise.all([
      db.list('Customers'),
      db.list('Packages'),
      db.list('Invoices'),
    ]);
    const priceOf = Object.fromEntries(packages.map((p) => [p.id, p.price]));
    const billed = new Set(invoices.filter((i) => i.month === month).map((i) => i.customerId));
    const day = String(Math.min(Math.max(Number(dueDay) || 10, 1), 28)).padStart(2, '0');
    const now = new Date().toISOString();
    const rows = customers
      .filter((c) => c.status === 'active' && !billed.has(c.id) && priceOf[c.packageId] !== undefined)
      .map((c) => ({
        id: newId(),
        customerId: c.id,
        month,
        amount: priceOf[c.packageId],
        status: 'unpaid',
        dueDate: `${month}-${day}`,
        createdAt: now,
      }));
    if (rows.length) await db.insert('Invoices', rows);
    res.status(201).json({ created: rows.length, skipped: customers.length - rows.length });
  } catch (e) {
    next(e);
  }
});

router.put('/:id/void', requireAdmin, async (req, res, next) => {
  try {
    const inv = await db.find('Invoices', req.params.id);
    if (!inv) return res.status(404).json({ error: 'រកមិនឃើញវិក្កយបត្រ' });
    if (inv.status === 'paid') return res.status(409).json({ error: 'មិនអាចលុបចោលវិក្កយបត្រដែលបានបង់រួច' });
    res.json(await db.update('Invoices', req.params.id, { status: 'void' }));
  } catch (e) {
    next(e);
  }
});

export default router;
