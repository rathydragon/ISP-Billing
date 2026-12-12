import { Router } from 'express';
import { db, newId } from '../sheets.js';

const router = Router();
const METHODS = ['cash', 'bank', 'aba', 'wing', 'other'];

router.get('/', async (req, res, next) => {
  try {
    res.json(await db.list('Payments'));
  } catch (e) {
    next(e);
  }
});

// ទទួលការបង់ប្រាក់សម្រាប់វិក្កយបត្រមួយ (បង់ពេញ) រួចប្តូរ status វិក្កយបត្រទៅ paid
router.post('/', async (req, res, next) => {
  try {
    const { invoiceId, method = 'cash', note = '' } = req.body || {};
    if (!METHODS.includes(method)) return res.status(400).json({ error: 'វិធីបង់ប្រាក់មិនត្រឹមត្រូវ' });
    const inv = await db.find('Invoices', invoiceId);
    if (!inv) return res.status(404).json({ error: 'រកមិនឃើញវិក្កយបត្រ' });
    if (inv.status !== 'unpaid') return res.status(409).json({ error: `វិក្កយបត្រនេះមាន status "${inv.status}" រួចហើយ` });
    const payment = {
      id: newId(),
      invoiceId,
      customerId: inv.customerId,
      amount: inv.amount,
      method,
      paidAt: new Date().toISOString(),
      note,
    };
    await db.insert('Payments', payment);
    await db.update('Invoices', invoiceId, { status: 'paid' });
    res.status(201).json(payment);
  } catch (e) {
    next(e);
  }
});

export default router;
