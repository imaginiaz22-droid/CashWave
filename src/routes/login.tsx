import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Mail, Lock } from "lucide-react";
import { Logo } from "@/components/Logo";
import { signInWithPassword, signUp } from "@/lib/auth";
import heroImage from "@/assets/login-hero.jpg";

export const Route = createFileRoute("/login")({
  beforeLoad: ({ context }) => {
    if (context.session) {
      throw redirect({ to: "/dashboard" });
    }
  },
  head: () => ({
    meta: [
      { title: "Sign in — CashWave" },
      { name: "description", content: "Sign in to CashWave to manage invoices and track Cash App payments." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === "signin") {
        await signInWithPassword(email, password);
      } else {
        const { session } = await signUp(email, password);
        if (!session) {
          setError("Check your email to confirm your account, then sign in.");
          setMode("signin");
          return;
        }
      }
      navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left */}
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/40 to-transparent" />
        <div className="relative flex h-full flex-col p-12">
          <Logo to="/login" size="lg" />
          <div className="mt-auto max-w-lg">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground">
              Manage invoices and track payments effortlessly.
            </h1>
            <p className="mt-4 text-base text-muted-foreground">
              Modern invoice infrastructure for growing businesses.
            </p>
            <div className="mt-10 flex items-center gap-6 text-xs uppercase tracking-wider text-muted-foreground">
              <span>SOC 2 Type II</span>
              <span className="h-1 w-1 rounded-full bg-border" />
              <span>PCI DSS</span>
              <span className="h-1 w-1 rounded-full bg-border" />
              <span>256-bit TLS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo />
          </div>
          <div className="glass rounded-3xl p-8 shadow-card">
            <h2 className="text-2xl font-semibold tracking-tight">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "signin"
                ? "Sign in to your CashWave workspace."
                : "Start managing invoices in minutes."}
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              <Field label="Email" icon={<Mail className="h-4 w-4" />}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background/40 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
                  placeholder="you@company.com"
                />
              </Field>

              <Field
                label="Password"
                icon={<Lock className="h-4 w-4" />}
                rightSlot={
                  <Link to="/login" className="text-xs text-primary hover:underline">
                    Forgot password?
                  </Link>
                }
              >
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background/40 pl-10 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-ring/40"
                  placeholder="••••••••"
                />
              </Field>

              {error && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-brand font-medium text-primary-foreground shadow-glow transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
              >
                {loading ? (mode === "signin" ? "Signing in…" : "Creating account…") : mode === "signin" ? "Sign in" : "Create account"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "signin" ? "New to CashWave? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signin" ? "signup" : "signin");
                  setError(null);
                }}
                className="text-primary hover:underline"
              >
                {mode === "signin" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            By signing in, you agree to our Terms and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  icon,
  rightSlot,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {rightSlot}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
        {children}
      </div>
    </label>
  );
}
