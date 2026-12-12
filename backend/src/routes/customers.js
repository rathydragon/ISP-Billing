import { Router } from 'express';
import { db, newId } from '../sheets.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const STATUSES = ['active', 'suspended', 'terminated'];
const pick = ({ name, phone, address, packageId, status, startDate }) => ({ name, phone, address, packageId, status, startDate });

router.get('/', async (req, res, next) => {
  try {
    res.json(await db.list('Customers'));
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const data = pick(req.body || {});
    if (!data.name || !data.phone || !data.packageId) {
      return res.status(400).json({ error: 'សូមបញ្ចូលឈ្មោះ លេខទូរស័ព្ទ និងកញ្ចប់' });
    }
    const row = {
      id: newId(),
      ...data,
      status: STATUSES.includes(data.status) ? data.status : 'active',
      startDate: data.startDate || new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    await db.insert('Customers', row);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const data = pick(req.body || {});
    if (data.status !== undefined && !STATUSES.includes(data.status)) {
      return res.status(400).json({ error: 'status មិនត្រឹមត្រូវ' });
    }
    res.json(await db.update('Customers', req.params.id, data));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const invoices = await db.list('Invoices');
    if (invoices.some((i) => i.customerId === req.params.id)) {
      return res.status(409).json({ error: 'អតិថិជននេះមានវិក្កយបត្ររួចហើយ សូមប្តូរ status ទៅ terminated ជំនួសវិញ' });
    }
    res.json(await db.remove('Customers', req.params.id));
  } catch (e) {
    next(e);
  }
});

export default router;
