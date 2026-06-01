import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/i/$invoiceNumber")({
  component: InvoicePublicPage,
});

function InvoicePublicPage() {
  const { invoiceNumber } = Route.useParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInvoice() {
      const { data, error } = await supabase
        .from("invoices")
        .select("*, customers(name,email)")
        .eq("invoice_number", invoiceNumber)
        .single();

      if (!error) setInvoice(data);
      setLoading(false);
    }

    loadInvoice();
  }, [invoiceNumber]);

  const payNow = async () => {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invoiceNumber,
      }),
    });

    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-white/70">
        Loading invoice...
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="p-10 text-red-400">
        Invoice not found
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white p-6">
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">

        <h1 className="text-xl font-semibold">
          Invoice {invoice.invoice_number}
        </h1>

        <p className="text-white/60 text-sm mt-1">
          {invoice.title}
        </p>

        <div className="mt-6 space-y-2 text-sm">
          <p><span className="text-white/50">Customer:</span> {invoice.customers.name}</p>
          <p><span className="text-white/50">Email:</span> {invoice.customers.email}</p>
          <p><span className="text-white/50">Amount:</span> ${invoice.amount}</p>
          <p><span className="text-white/50">Status:</span> {invoice.status}</p>
        </div>

        <button
          onClick={payNow}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-medium hover:scale-[1.02] transition"
        >
          Pay Now
        </button>

      </div>
    </div>
  );
}