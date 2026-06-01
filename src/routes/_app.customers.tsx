import { createFileRoute } from "@tanstack/react-router";
import { useCustomerSummaries } from "@/hooks/use-invoice-data";

export const Route = createFileRoute("/_app/customers")({
  head: () => ({
    meta: [{ title: "Customers — CashWave" }, { name: "description", content: "Manage your invoiced customers." }],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const { customers } = useCustomerSummaries();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Businesses paying via Cash App invoices.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {customers.length === 0 ? (
          <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
            No customers yet. Create an invoice to add your first customer.
          </p>
        ) : (
          customers.map((c) => (
            <article key={c.email} className="glass shadow-card rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand text-sm font-semibold text-primary-foreground">
                  {c.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.email}</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-border bg-background/30 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Lifetime</p>
                  <p className="mt-1 font-semibold">${c.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/30 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Invoices</p>
                  <p className="mt-1 font-semibold">{c.count}</p>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
