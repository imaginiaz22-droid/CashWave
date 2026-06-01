import { createFileRoute } from "@tanstack/react-router";
import { RevenueChart } from "@/components/RevenueChart";
import { MetricCard } from "@/components/MetricCard";
import { Activity, Receipt, TrendingUp, Users } from "lucide-react";
import { useAnalyticsData } from "@/hooks/use-invoice-data";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({
    meta: [{ title: "Analytics — CashWave" }, { name: "description", content: "Cash App invoice analytics." }],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { breakdown, analyticsMetrics } = useAnalyticsData();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">Deeper look into your invoice performance.</p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Avg invoice"
          value={`$${Math.round(analyticsMetrics.avgInvoice).toLocaleString()}`}
          change={4.6}
          icon={Receipt}
          spark={[20, 24, 22, 28, 26, 30, 32]}
        />
        <MetricCard
          label="Conversion"
          value={`${analyticsMetrics.conversion}%`}
          change={2.1}
          icon={TrendingUp}
          spark={[78, 80, 82, 81, 83, 84, 84]}
        />
        <MetricCard
          label="Active customers"
          value={analyticsMetrics.activeCustomers.toString()}
          change={6.3}
          icon={Users}
          spark={[260, 275, 280, 290, 295, 305, 312]}
        />
        <MetricCard
          label="Daily volume"
          value={`$${Math.round(analyticsMetrics.dailyVolume).toLocaleString()}`}
          change={-1.4}
          icon={Activity}
          spark={[8, 9, 10, 9, 10, 11, 9]}
        />
      </section>

      <RevenueChart />

      <section className="glass shadow-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold tracking-tight">Invoice status this week</h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">Paid vs pending Cash App invoices.</p>
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={breakdown}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} stroke="rgba(255,255,255,0.45)" fontSize={12} />
              <YAxis tickLine={false} axisLine={false} stroke="rgba(255,255,255,0.45)" fontSize={12} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  background: "oklch(0.22 0.04 265)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 12, color: "#fff", fontSize: 12,
                }}
              />
              <Bar dataKey="paid" fill="oklch(0.82 0.16 175)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="pending" fill="oklch(0.84 0.16 90)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
