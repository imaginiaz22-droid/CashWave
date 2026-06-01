import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  computeAnalyticsMetrics,
  computeCustomerSummaries,
  computeMetrics,
  computeRevenueSeries,
  computeWeeklyBreakdown,
  createInvoice,
  fetchCustomers,
  fetchInvoices,
  fetchProfile,
  getNextInvoiceNumber,
  invoiceToTransaction,
  type CreateInvoiceInput,
} from "@/lib/invoices-api";

export const invoiceKeys = {
  all: ["invoices"] as const,
  customers: ["customers"] as const,
  profile: (userId: string) => ["profile", userId] as const,
  nextNumber: (userId: string) => ["next-invoice-number", userId] as const,
};

export function useInvoices() {
  return useQuery({
    queryKey: invoiceKeys.all,
    queryFn: fetchInvoices,
  });
}

export function useCustomers() {
  return useQuery({
    queryKey: invoiceKeys.customers,
    queryFn: fetchCustomers,
  });
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: invoiceKeys.profile(userId ?? ""),
    queryFn: () => fetchProfile(userId!),
    enabled: !!userId,
  });
}

export function useNextInvoiceNumber(userId: string | undefined) {
  return useQuery({
    queryKey: invoiceKeys.nextNumber(userId ?? ""),
    queryFn: () => getNextInvoiceNumber(userId!),
    enabled: !!userId,
  });
}

export function useTransactions() {
  const query = useInvoices();
  const transactions = (query.data ?? []).map(invoiceToTransaction);
  return { ...query, transactions };
}

export function useDashboardData() {
  const query = useInvoices();
  const invoices = query.data ?? [];
  return {
    ...query,
    metrics: computeMetrics(invoices),
    transactions: invoices.map(invoiceToTransaction),
    revenueSeries: computeRevenueSeries(invoices),
  };
}

export function useAnalyticsData() {
  const query = useInvoices();
  const invoices = query.data ?? [];
  return {
    ...query,
    breakdown: computeWeeklyBreakdown(invoices),
    analyticsMetrics: computeAnalyticsMetrics(invoices),
    revenueSeries: computeRevenueSeries(invoices),
  };
}

export function useCustomerSummaries() {
  const query = useInvoices();
  const customers = computeCustomerSummaries(query.data ?? []);
  return { ...query, customers };
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateInvoiceInput) => createInvoice(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.customers });
    },
  });
}
