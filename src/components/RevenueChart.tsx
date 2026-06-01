import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useInvoices } from "@/hooks/use-invoice-data";
import { computeRevenueSeries } from "@/lib/invoices-api";

type Range = "weekly" | "monthly" | "yearly";

export function RevenueChart() {
  const [range, setRange] = useState<Range>("yearly");
  const { data: invoices = [] } = useInvoices();
  const revenueSeries = computeRevenueSeries(invoices);
  const data = revenueSeries[range];

  return (
    <section className="glass shadow-card rounded-2xl p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Revenue analytics</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cash App invoice revenue over time.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-border bg-card/40 p-1">
          {(["weekly", "monthly", "yearly"] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={[
                "px-3 py-1.5 text-xs font-medium capitalize rounded-lg transition-all",
                range === r
                  ? "bg-gradient-brand text-primary-foreground shadow-glow"
                  : "text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[420px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.82 0.16 175)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="oklch(0.82 0.16 175)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              stroke="rgba(255,255,255,0.45)"
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              stroke="rgba(255,255,255,0.45)"
              fontSize={12}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              cursor={{ stroke: "oklch(0.82 0.16 175 / 0.4)", strokeWidth: 1 }}
              contentStyle={{
                background: "oklch(0.22 0.04 265)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                color: "#fff",
                fontSize: 12,
              }}
              formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="oklch(0.82 0.16 175)"
              strokeWidth={2.5}
              fill="url(#rev-fill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
