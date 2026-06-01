import type { Status } from "@/lib/types";

const styles: Record<Status, string> = {
  Paid: "bg-success/15 text-success ring-success/20",
  Pending: "bg-warning/15 text-warning ring-warning/20",
  Failed: "bg-destructive/15 text-destructive ring-destructive/20",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
