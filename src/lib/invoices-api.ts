import { supabase } from "./supabase";
import type { Customer, InvoiceWithCustomer, Profile } from "./database.types";
import type {
  DashboardMetrics,
  RevenuePoint,
  RevenueSeries,
  Status,
  Transaction,
} from "./types";

const INVOICE_SELECT = `
  *,
  customers ( name, email )
`;

export async function fetchInvoices(): Promise<InvoiceWithCustomer[]> {
  const { data, error } = await supabase
    .from("invoices")
    .select(INVOICE_SELECT)
    .order("issued_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as InvoiceWithCustomer[];
}

export async function fetchCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertCustomer(name: string, email: string, userId: string): Promise<Customer> {
  const { data: existing } = await supabase
    .from("customers")
    .select("*")
    .eq("user_id", userId)
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (existing) {
    if (existing.name !== name) {
      const { data, error } = await supabase
        .from("customers")
        .update({ name })
        .eq("id", existing.id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    }
    return existing;
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      user_id: userId,
      name,
      email: email.toLowerCase(),
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function getNextInvoiceNumber(userId: string): Promise<string> {
  const { data, error } = await supabase.rpc("next_invoice_number", { p_user_id: userId });
  if (error) throw error;
  return data;
}

export interface CreateInvoiceInput {
  userId: string;
  customerName: string;
  customerEmail: string;
  title: string;
  amount: number;
  dueDate: string;
  notes?: string;
}

export async function createInvoice(input: CreateInvoiceInput): Promise<InvoiceWithCustomer> {
  const customer = await upsertCustomer(input.customerName, input.customerEmail, input.userId);
  const invoiceNumber = await getNextInvoiceNumber(input.userId);

  const { data, error } = await supabase
    .from("invoices")
    .insert({
      user_id: input.userId,
      customer_id: customer.id,
      invoice_number: invoiceNumber,
      title: input.title,
      amount: input.amount,
      status: "Pending",
      due_date: input.dueDate,
      notes: input.notes ?? null,
    })
    .select(INVOICE_SELECT)
    .single();

  if (error) throw error;
  return data as InvoiceWithCustomer;
}

export function invoiceStatusToTransactionStatus(status: string): Status {
  if (status === "Paid") return "Paid";
  if (status === "Failed") return "Failed";
  return "Pending";
}

export function invoiceToTransaction(invoice: InvoiceWithCustomer): Transaction {
  const issued = new Date(invoice.issued_at);
  const txnNum = invoice.invoice_number.replace("INV-", "");
  return {
    id: `TXN-${txnNum.padStart(5, "0")}`,
    invoice: invoice.invoice_number,
    customer: invoice.customers.name,
    email: invoice.customers.email,
    amount: Number(invoice.amount),
    status: invoiceStatusToTransactionStatus(invoice.status),
    date: issued.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: issued.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  };
}

export function computeMetrics(invoices: InvoiceWithCustomer[]): DashboardMetrics {
  const paid = invoices.filter((i) => i.status === "Paid");
  const pending = invoices.filter((i) => i.status === "Pending" || i.status === "Draft");
  const failed = invoices.filter((i) => i.status === "Failed");
  const totalRevenue = paid.reduce((sum, i) => sum + Number(i.amount), 0);
  const settled = paid.length + failed.length;
  const successRate = settled === 0 ? 0 : Math.round((paid.length / settled) * 1000) / 10;

  return {
    totalRevenue,
    paidInvoices: paid.length,
    pendingInvoices: pending.length,
    successRate,
  };
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function sumByPeriod(
  invoices: InvoiceWithCustomer[],
  bucket: (date: Date) => string,
  labels: string[],
): RevenuePoint[] {
  const totals = new Map<string, number>();
  for (const label of labels) totals.set(label, 0);

  for (const invoice of invoices) {
    if (invoice.status !== "Paid") continue;
    const key = bucket(new Date(invoice.issued_at));
    if (totals.has(key)) {
      totals.set(key, (totals.get(key) ?? 0) + Number(invoice.amount));
    }
  }

  return labels.map((label) => ({ label, value: Math.round(totals.get(label) ?? 0) }));
}

export function computeRevenueSeries(invoices: InvoiceWithCustomer[]): RevenueSeries {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);

  const weeklyLabels = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return WEEKDAY_LABELS[d.getDay()];
  });

  const weekly = sumByPeriod(invoices, (d) => WEEKDAY_LABELS[d.getDay()], weeklyLabels);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyLabels = ["Wk 1", "Wk 2", "Wk 3", "Wk 4"];
  const monthly = sumByPeriod(
    invoices,
    (d) => {
      if (d < monthStart) return "";
      const week = Math.min(3, Math.floor((d.getDate() - 1) / 7));
      return monthlyLabels[week];
    },
    monthlyLabels,
  );

  const yearLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const yearly = sumByPeriod(
    invoices,
    (d) => (d.getFullYear() === now.getFullYear() ? monthlyNames[d.getMonth()] : ""),
    yearLabels,
  );

  return { weekly, monthly, yearly };
}

export interface CustomerSummary {
  name: string;
  email: string;
  total: number;
  count: number;
}

export function computeCustomerSummaries(invoices: InvoiceWithCustomer[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  for (const inv of invoices) {
    const email = inv.customers.email;
    const entry = map.get(email) ?? {
      name: inv.customers.name,
      email,
      total: 0,
      count: 0,
    };
    entry.total += Number(inv.amount);
    entry.count += 1;
    map.set(email, entry);
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export interface WeeklyBreakdownPoint {
  label: string;
  paid: number;
  pending: number;
}

export function computeWeeklyBreakdown(invoices: InvoiceWithCustomer[]): WeeklyBreakdownPoint[] {
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(now.getDate() - 6);

  const labels = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    return WEEKDAY_LABELS[d.getDay()];
  });

  const breakdown = labels.map((label) => ({ label, paid: 0, pending: 0 }));

  for (const inv of invoices) {
    const issued = new Date(inv.issued_at);
    if (issued < weekStart) continue;
    const label = WEEKDAY_LABELS[issued.getDay()];
    const idx = labels.indexOf(label);
    if (idx === -1) continue;
    if (inv.status === "Paid") breakdown[idx].paid += 1;
    else if (inv.status === "Pending" || inv.status === "Draft") breakdown[idx].pending += 1;
  }

  return breakdown;
}

export function computeAnalyticsMetrics(invoices: InvoiceWithCustomer[]) {
  const paid = invoices.filter((i) => i.status === "Paid");
  const uniqueCustomers = new Set(invoices.map((i) => i.customers.email));
  const avgInvoice =
    paid.length === 0 ? 0 : paid.reduce((s, i) => s + Number(i.amount), 0) / paid.length;
  const conversion =
    invoices.length === 0 ? 0 : Math.round((paid.length / invoices.length) * 1000) / 10;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dailyVolume = paid
    .filter((i) => new Date(i.issued_at) >= today)
    .reduce((s, i) => s + Number(i.amount), 0);

  return {
    avgInvoice,
    conversion,
    activeCustomers: uniqueCustomers.size,
    dailyVolume,
  };
}
