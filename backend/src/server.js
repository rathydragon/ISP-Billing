import app from './app.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET មិនទាន់កំណត់ក្នុង .env');
  process.exit(1);
}

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`ISP Billing API: http://localhost:${port}`));
