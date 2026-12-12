import { Router } from 'express';
import { db, newId } from '../sheets.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const pick = ({ name, speed, price, description, active }) => ({ name, speed, price, description, active });

router.get('/', async (req, res, next) => {
  try {
    res.json(await db.list('Packages'));
  } catch (e) {
    next(e);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const data = pick(req.body || {});
    if (!data.name || !(Number(data.price) >= 0)) return res.status(400).json({ error: 'សូមបញ្ចូលឈ្មោះ និងតម្លៃ' });
    const row = { id: newId(), ...data, price: String(Number(data.price)), active: data.active === false ? 'false' : 'true' };
    await db.insert('Packages', row);
    res.status(201).json(row);
  } catch (e) {
    next(e);
  }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const data = pick(req.body || {});
    if (data.price !== undefined) data.price = String(Number(data.price));
    if (data.active !== undefined) data.active = String(data.active === true || data.active === 'true');
    res.json(await db.update('Packages', req.params.id, data));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const customers = await db.list('Customers');
    if (customers.some((c) => c.packageId === req.params.id)) {
      return res.status(409).json({ error: 'កញ្ចប់នេះកំពុងប្រើដោយអតិថិជន សូមបិទ (inactive) ជំនួសវិញ' });
    }
    res.json(await db.remove('Packages', req.params.id));
  } catch (e) {
    next(e);
  }
});

export default router;
