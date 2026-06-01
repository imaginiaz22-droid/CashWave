import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { useCreateInvoice, useNextInvoiceNumber, useProfile } from "@/hooks/use-invoice-data";

export const Route = createFileRoute("/_app/invoices")({
  head: () => ({
    meta: [
      { title: "Create invoice — CashWave" },
      { name: "description", content: "Create a Cash App invoice with a live preview." },
    ],
  }),
  component: InvoicePage,
});

function InvoicePage() {
  const { user } = Route.useRouteContext();
  const { data: profile } = useProfile(user?.id);
  const { data: nextNumber } = useNextInvoiceNumber(user?.id);
  const createInvoice = useCreateInvoice();

  const [form, setForm] = useState({
    name: "",
    email: "",
    title: "",
    amount: "",
    due: "",
    notes: "",
  });
  const [savedNumber, setSavedNumber] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [invoiceGenerated, setInvoiceGenerated] = useState(false);
  const [copied, setCopied] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const amountNum = Number(form.amount) || 0;
  const tax = amountNum * 0.0;
  const total = amountNum + tax;
  const previewNumber = savedNumber ?? nextNumber ?? "INV-2057";
  const businessName = profile?.business_name ?? "Nazir Holdings";
  const businessEmail = user?.email ?? "imran@nazir.co";
  const issuedLabel = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const onGenerate = async () => {
    if (!user) return;
  
    try {
      const invoice = await createInvoice.mutateAsync({
        userId: user.id,
        customerName: form.name,
        customerEmail: form.email,
        title: form.title,
        amount: amountNum,
        dueDate: form.due,
        notes: form.notes,
      });
  
      console.log("INVOICE CREATED:", invoice);
      setSavedNumber(invoice.invoice_number);

      const url =
      `${window.location.origin}/i/${invoice.invoice_number}`;

setShareUrl(url);

setInvoiceGenerated(true);
    } catch (err) {
      console.error("INVOICE ERROR:", err);
      alert(JSON.stringify(err, null, 2));
    }
  };

  useEffect(() => {
    setInvoiceGenerated(false);
  }, [form]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Create invoice</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Generate a Cash App–ready invoice in seconds.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form */}
        <section className="glass shadow-card space-y-5 rounded-2xl p-6">
          <Input label="Customer name" value={form.name} onChange={update("name")} />
          <Input label="Customer email" type="email" value={form.email} onChange={update("email")} />
          <Input label="Invoice title" value={form.title} onChange={update("title")} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount (USD)" type="number" value={form.amount} onChange={update("amount")} />
            <Input label="Due date" type="date" value={form.due} onChange={update("due")} />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Notes</span>
            <textarea
              value={form.notes}
              onChange={update("notes")}
              rows={4}
              className="w-full rounded-xl border border-border bg-background/40 p-3 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </label>

          <button
            type="button"
            onClick={onGenerate}
            disabled={
              createInvoice.isPending ||
              invoiceGenerated
            }
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand font-medium text-primary-foreground shadow-glow transition-all hover:scale-[1.01] disabled:opacity-70"
          >
            <Sparkles className="h-4 w-4" />
            {createInvoice.isPending
              ? "Saving..."
              : invoiceGenerated
              ? "Invoice Generated"
              : "Generate Invoice"}
          </button>

          {shareUrl && (
  <div className="mt-3 rounded-xl border border-primary/20 bg-card/60 p-3">

    <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
      Share Invoice
    </p>

    <div className="rounded-lg border border-border bg-background/40 px-3 py-2">
      <p className="truncate text-xs">
        {shareUrl}
      </p>
    </div>

    <div className="mt-3 flex gap-2">

      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(shareUrl);

          setCopied(true);

          setTimeout(() => {
            setCopied(false);
          }, 1000);
        }}
        disabled={copied}
        className="
          flex-1
          rounded-lg
          border
          border-border
          px-3
          py-2
          text-xs
          font-medium
          transition-all
          hover:scale-[1.02]
          hover:border-primary
          disabled:opacity-60
        "
      >
        {copied ? "Copied ✓" : "Copy Link"}
      </button>

      <button
        type="button"
        onClick={() => {
          if (navigator.share) {
            navigator.share({
              title: "Invoice",
              url: shareUrl,
            });
          }
        }}
        className="
          flex-1
          rounded-lg
          bg-gradient-brand
          px-3
          py-2
          text-xs
          font-medium
          text-primary-foreground
          transition-all
          hover:scale-[1.02]
        "
      >
        Share Link
      </button>

    </div>

  </div>
)}
        </section>

        {/* Preview */}
        <section className="glass shadow-card rounded-2xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Live preview</p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-medium text-warning ring-1 ring-inset ring-warning/20">
              <span className="h-1.5 w-1.5 rounded-full bg-current" /> Draft
            </span>
          </div>

          <div className="rounded-2xl border border-border bg-card/60 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">Invoice</p>
                <p className="mt-1 text-lg font-semibold">{previewNumber}</p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>Issued {issuedLabel}</p>
                <p>Due {new Date(form.due).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              </div>
            </div>

            <div className="my-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">From</p>
                <p className="mt-1 font-medium">{businessName}</p>
                <p className="text-muted-foreground">{businessEmail}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">To</p>
                <p className="mt-1 font-medium">{form.name}</p>
                <p className="text-muted-foreground">{form.email}</p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background/40 p-4">
              <div className="flex items-start justify-between text-sm">
                <div>
                  <p className="font-medium">{form.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{form.notes}</p>
                </div>
                <p className="font-medium">${amountNum.toFixed(2)}</p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-sm">
              <Row label="Subtotal" value={`$${amountNum.toFixed(2)}`} />
              <Row label="Tax" value={`$${tax.toFixed(2)}`} />
              <div className="my-2 h-px bg-border" />
              <Row label="Total due" value={`$${total.toFixed(2)}`} bold />
            </div>

            <div className="mt-6 rounded-xl border border-primary/30 bg-gradient-soft p-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Pay with</p>
              <p className="mt-1 font-semibold">Cash App</p>
              <p className="mt-0.5 text-xs text-muted-foreground">$NazirHoldings · Ref {previewNumber}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Input({
  label,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        {...rest}
        className="h-11 w-full rounded-xl border border-border bg-background/40 px-3 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
      />
    </label>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "text-base font-semibold" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={bold ? "text-foreground" : ""}>{value}</span>
    </div>
  );
}
