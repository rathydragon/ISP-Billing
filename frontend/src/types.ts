export interface User {
  id: string;
  username: string;
  role: 'admin' | 'staff';
}

export interface Package {
  id: string;
  name: string;
  speed: string;
  price: string;
  description: string;
  active: string;
}

export type CustomerStatus = 'active' | 'suspended' | 'terminated';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  packageId: string;
  status: CustomerStatus;
  startDate: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  customerId: string;
  month: string;
  amount: string;
  status: 'unpaid' | 'paid' | 'void';
  dueDate: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  customerId: string;
  amount: string;
  method: string;
  paidAt: string;
  note: string;
}

export interface DashboardStats {
  month: string;
  customers: { total: number; active: number; suspended: number };
  revenueThisMonth: number;
  unpaidCount: number;
  unpaidTotal: number;
  overdueCount: number;
}
