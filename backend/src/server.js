import express from 'express';
import { requireAuth } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import packageRoutes from './routes/packages.js';
import customerRoutes from './routes/customers.js';
import invoiceRoutes from './routes/invoices.js';
import paymentRoutes from './routes/payments.js';
import dashboardRoutes from './routes/dashboard.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET មិនទាន់កំណត់ក្នុង .env');
  process.exit(1);
}

const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/packages', requireAuth, packageRoutes);
app.use('/api/customers', requireAuth, customerRoutes);
app.use('/api/invoices', requireAuth, invoiceRoutes);
app.use('/api/payments', requireAuth, paymentRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`ISP Billing API: http://localhost:${port}`));
