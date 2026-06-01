import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Shield, KeyRound, Bell, Building2, User } from "lucide-react";
import avatar from "@/assets/avatar-imran.jpg";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [{ title: "Settings — CashWave" }, { name: "description", content: "Account, business, and security settings." }],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your workspace, Cash App connection, and security.</p>
      </header>

      <Section icon={User} title="Profile" subtitle="Your personal account details.">
        <div className="flex items-center gap-4">
          <img src={avatar} alt="" width={64} height={64} loading="lazy" className="h-16 w-16 rounded-xl object-cover ring-2 ring-primary/30" />
          <div>
            <p className="font-medium">Imran Nazir</p>
            <p className="text-sm text-muted-foreground">imran@nazir.co</p>
          </div>
          <button className="ml-auto h-9 rounded-xl border border-border bg-card/50 px-3 text-sm hover:bg-card">Edit</button>
        </div>
      </Section>

      <Section icon={Building2} title="Business" subtitle="How your invoices are branded.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Business name" value="Nazir Holdings" />
          <Field label="Country" value="United States" />
          <Field label="Tax ID" value="EIN 88-•••-4421" />
          <Field label="Default currency" value="USD" />
        </div>
      </Section>

      <Section icon={Check} title="Cash App connection" subtitle="Your linked Cash App business account.">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-success/30 bg-success/10 p-4">
          <div>
            <p className="text-sm font-medium text-success">Connected as $NazirHoldings</p>
            <p className="text-xs text-muted-foreground">Last sync 2 minutes ago · API healthy</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-2.5 py-0.5 text-xs font-medium text-success ring-1 ring-inset ring-success/30">
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> Live
          </span>
        </div>
      </Section>

      <Section icon={Bell} title="Notifications" subtitle="When CashWave should alert you.">
        <Toggle label="Payment received" defaultOn />
        <Toggle label="Invoice viewed by customer" defaultOn />
        <Toggle label="Payment failed" defaultOn />
        <Toggle label="Weekly summary" />
      </Section>

      <Section icon={Shield} title="Security" subtitle="Protect your CashWave account.">
        <Toggle label="Two-factor authentication" defaultOn />
        <Toggle label="Login alerts" defaultOn />
        <div className="mt-2 flex items-center justify-between rounded-xl border border-border bg-background/30 p-4">
          <div className="flex items-center gap-3">
            <KeyRound className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium">Active sessions</p>
              <p className="text-xs text-muted-foreground">2 devices · MacBook Pro, iPhone 15</p>
            </div>
          </div>
          <button className="h-9 rounded-xl border border-border bg-card/50 px-3 text-sm hover:bg-card">Manage</button>
        </div>
      </Section>
    </div>
  );
}

function Section({
  icon: Icon, title, subtitle, children,
}: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <section className="glass shadow-card rounded-2xl p-6">
      <div className="mb-5 flex items-start gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-soft text-primary">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        defaultValue={value}
        className="h-11 w-full rounded-xl border border-border bg-background/40 px-3 text-sm focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
      />
    </label>
  );
}

function Toggle({ label, defaultOn = false }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      onClick={() => setOn(!on)}
      className="flex w-full items-center justify-between rounded-xl border border-border bg-background/30 p-4 text-left hover:bg-background/50 transition-colors"
    >
      <span className="text-sm font-medium">{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-gradient-brand shadow-glow" : "bg-border"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} />
      </span>
    </button>
  );
}
