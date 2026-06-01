import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  change: number;
  icon: LucideIcon;
  spark?: number[];
}

export function MetricCard({ label, value, change, icon: Icon, spark = [] }: Props) {
  const positive = change >= 0;
  const max = Math.max(...spark, 1);
  const min = Math.min(...spark, 0);
  const range = max - min || 1;
  const points = spark
    .map((v, i) => {
      const x = (i / (spark.length - 1)) * 100;
      const y = 32 - ((v - min) / range) * 28 - 2;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="glass shadow-card group relative overflow-hidden rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-soft text-primary">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span
          className={[
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
            positive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
          ].join(" ")}
        >
          {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(change).toFixed(1)}%
        </span>
        {spark.length > 0 && (
          <svg width="80" height="32" viewBox="0 0 100 32" className="opacity-80">
            <defs>
              <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.82 0.16 175)" stopOpacity="0.4" />
                <stop offset="100%" stopColor="oklch(0.82 0.16 175)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polyline
              points={points}
              fill="none"
              stroke="oklch(0.82 0.16 175)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points={`0,32 ${points} 100,32`} fill={`url(#spark-${label})`} />
          </svg>
        )}
      </div>
    </div>
  );
}
