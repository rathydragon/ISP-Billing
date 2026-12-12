# ISP Billing System

## ការដំឡើង

### 1. Google Sheets (Database)
1. បង្កើត Google Sheet ថ្មី → **Extensions → Apps Script** → បិទភ្ជាប់ `apps-script/Code.gs`
2. **Project Settings → Script Properties** → បន្ថែម `API_SECRET` = ពាក្យសម្ងាត់វែងមួយ
3. Run `setup()` ម្តង (បង្កើត sheet៖ Users, Packages, Customers, Invoices, Payments)
4. **Deploy → New deployment → Web app** (Execute as: *Me*, Who has access: *Anyone*) → copy URL

### 2. Backend
```bash
cd backend
cp .env.example .env      # កែ SHEETS_API_URL, SHEETS_API_SECRET, JWT_SECRET
npm install
npm run hash -- MyAdminPassword   # copy ជួរទី 2 ទៅបិទភ្ជាប់ក្នុង sheet "Users" (ជួរទី 2)
npm run dev               # http://localhost:4000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173 (proxy /api → :4000)
```

## Role
- **admin**៖ គ្រប់គ្រងកញ្ចប់, លុបអតិថិជន, void វិក្កយបត្រ, បង្កើតអ្នកប្រើ (`POST /api/auth/users`)
- **staff**៖ បន្ថែម/កែអតិថិជន, បង្កើតវិក្កយបត្រ, ទទួលប្រាក់
