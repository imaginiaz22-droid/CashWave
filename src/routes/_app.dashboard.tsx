import { createFileRoute, Link } from "@tanstack/react-router";
import { DollarSign, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { RevenueChart } from "@/components/RevenueChart";
import { StatusBadge } from "@/components/StatusBadge";
import { useDashboardData } from "@/hooks/use-invoice-data";
import { getUserDisplayName } from "@/lib/auth";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — CashWave" },
      { name: "description", content: "Cash App invoice and payment analytics at a glance." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const { metrics, transactions, revenueSeries } = useDashboardData();
  const recent = transactions.slice(0, 6);
  const spark = revenueSeries.yearly.map((d) => d.value);
  const displayName = getUserDisplayName(user);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {displayName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here's how your Cash App invoice business is performing today.
          </p>
        </div>
        <Link
          to="/invoices"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-brand px-4 text-sm font-medium text-primary-foreground shadow-glow transition-all hover:scale-[1.02]"
        >
          + New invoice
        </Link>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total revenue"
          value={`$${metrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          change={12.4}
          icon={DollarSign}
          spark={spark.length ? spark : [0]}
        />
        <MetricCard
          label="Paid invoices"
          value={metrics.paidInvoices.toLocaleString()}
          change={8.2}
          icon={CheckCircle2}
          spark={spark.length ? spark.slice(2) : [0]}
        />
        <MetricCard
          label="Pending invoices"
          value={metrics.pendingInvoices.toString()}
          change={-3.1}
          icon={Clock}
          spark={[12, 18, 15, 22, 19, 14, 16]}
        />
        <MetricCard
          label="Success rate"
          value={`${metrics.successRate}%`}
          change={1.7}
          icon={TrendingUp}
          spark={[93, 94, 95, 94, 96, 96, 97]}
        />
      </section>

      <RevenueChart />

      <section className="glass shadow-card rounded-2xl">
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Recent transactions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Latest Cash App invoice activity.
            </p>
          </div>
          <Link to="/transactions" className="text-sm text-primary hover:underline">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-6 py-3 font-medium">Invoice</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Amount</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Time</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No transactions yet. Create your first invoice to get started.
                  </td>
                </tr>
              ) : (
                recent.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-border/60 last:border-0 transition-colors hover:bg-card/40"
                  >
                    <td className="px-6 py-4 font-medium text-foreground">{t.invoice}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-foreground">{t.customer}</p>
                        <p className="text-xs text-muted-foreground">{t.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">${t.amount.toLocaleString()}</td>
                    <td className="px-6 py-4"><StatusBadge status={t.status} /></td>
                    <td className="px-6 py-4 text-muted-foreground">{t.date}</td>
                    <td className="px-6 py-4 text-muted-foreground">{t.time}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
