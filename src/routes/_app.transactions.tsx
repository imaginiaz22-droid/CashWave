import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { useTransactions } from "@/hooks/use-invoice-data";
import type { Status } from "@/lib/types";

export const Route = createFileRoute("/_app/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — CashWave" },
      { name: "description", content: "Search and filter Cash App transaction history." },
    ],
  }),
  component: TransactionsPage,
});

const PAGE = 10;

function TransactionsPage() {
  const { transactions } = useTransactions();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "All">("All");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchQ =
        !q ||
        t.id.toLowerCase().includes(q.toLowerCase()) ||
        t.invoice.toLowerCase().includes(q.toLowerCase()) ||
        t.customer.toLowerCase().includes(q.toLowerCase());
      const matchS = status === "All" || t.status === status;
      return matchQ && matchS;
    });
  }, [transactions, q, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const slice = filtered.slice((page - 1) * PAGE, page * PAGE);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All Cash App payment activity across your invoices.
          </p>
        </div>
        <button className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card/50 px-4 text-sm font-medium hover:bg-card transition-colors">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </header>

      <section className="glass shadow-card rounded-2xl">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search transactions, invoices, customers…"
              className="h-10 w-full rounded-xl border border-border bg-background/40 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
          <div className="inline-flex rounded-xl border border-border bg-card/40 p-1">
            {(["All", "Paid", "Pending", "Failed"] as const).map((s) => (
              <button
                key={s}
                onClick={() => { setStatus(s); setPage(1); }}
                className={[
                  "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                  status === s
                    ? "bg-gradient-brand text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-3 font-medium">Transaction</th>
                <th className="px-6 py-3 font-medium">Invoice</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Amount</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {slice.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No transactions match your filters.
                  </td>
                </tr>
              ) : (
                slice.map((t) => (
                  <tr key={t.id} className="border-b border-border/60 last:border-0 hover:bg-card/40 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{t.id}</td>
                    <td className="px-6 py-4 font-medium">{t.invoice}</td>
                    <td className="px-6 py-4">
                      <p>{t.customer}</p>
                      <p className="text-xs text-muted-foreground">{t.email}</p>
                    </td>
                    <td className="px-6 py-4 font-medium">${t.amount.toLocaleString()}</td>
                    <td className="px-6 py-4"><StatusBadge status={t.status} /></td>
                    <td className="px-6 py-4 text-muted-foreground">{t.date}</td>
                    <td className="px-6 py-4 text-muted-foreground">{t.time}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-border p-4 text-sm text-muted-foreground">
          <span>
            Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-card disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-foreground">{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-lg border border-border hover:bg-card disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
