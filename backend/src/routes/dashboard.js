import { Router } from 'express';
import { db } from '../sheets.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const month = new Date().toISOString().slice(0, 7);
    const [customers, invoices, payments] = await Promise.all([
      db.list('Customers'),
      db.list('Invoices'),
      db.list('Payments'),
    ]);
    const sum = (rows) => rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
    const unpaid = invoices.filter((i) => i.status === 'unpaid');
    const today = new Date().toISOString().slice(0, 10);
    res.json({
      month,
      customers: {
        total: customers.length,
        active: customers.filter((c) => c.status === 'active').length,
        suspended: customers.filter((c) => c.status === 'suspended').length,
      },
      revenueThisMonth: sum(payments.filter((p) => p.paidAt.startsWith(month))),
      unpaidCount: unpaid.length,
      unpaidTotal: sum(unpaid),
      overdueCount: unpaid.filter((i) => i.dueDate < today).length,
    });
  } catch (e) {
    next(e);
  }
});

export default router;
