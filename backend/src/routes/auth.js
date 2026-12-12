import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db, newId } from '../sheets.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ error: 'សូមបញ្ចូល username និង password' });
    const users = await db.list('Users');
    const user = users.find((u) => u.username === username);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Username ឬ password មិនត្រឹមត្រូវ' });
    }
    const payload = { id: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
    res.json({ token, user: payload });
  } catch (e) {
    next(e);
  }
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

// admin បង្កើតអ្នកប្រើថ្មី (role: admin | staff)
router.post('/users', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { username, password, role = 'staff' } = req.body || {};
    if (!username || !password || password.length < 6) {
      return res.status(400).json({ error: 'username ត្រូវមាន ហើយ password យ៉ាងតិច 6 តួ' });
    }
    if (!['admin', 'staff'].includes(role)) return res.status(400).json({ error: 'role មិនត្រឹមត្រូវ' });
    const users = await db.list('Users');
    if (users.some((u) => u.username === username)) return res.status(409).json({ error: 'username មានរួចហើយ' });
    const user = { id: newId(), username, passwordHash: await bcrypt.hash(password, 10), role, createdAt: new Date().toISOString() };
    await db.insert('Users', user);
    res.status(201).json({ id: user.id, username, role });
  } catch (e) {
    next(e);
  }
});

export default router;
