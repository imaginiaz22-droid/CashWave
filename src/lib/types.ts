export type Status = "Paid" | "Pending" | "Failed";

export interface Transaction {
  id: string;
  invoice: string;
  customer: string;
  email: string;
  amount: number;
  status: Status;
  date: string;
  time: string;
}

export interface RevenuePoint {
  label: string;
  value: number;
}

export interface RevenueSeries {
  weekly: RevenuePoint[];
  monthly: RevenuePoint[];
  yearly: RevenuePoint[];
}

export interface DashboardMetrics {
  totalRevenue: number;
  paidInvoices: number;
  pendingInvoices: number;
  successRate: number;
}
