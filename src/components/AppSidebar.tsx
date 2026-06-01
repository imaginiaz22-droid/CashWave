import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  FileText,
  ArrowLeftRight,
  BarChart3,
  Users,
  Settings as SettingsIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import avatar from "@/assets/avatar-imran.jpg";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-border bg-sidebar/80 backdrop-blur-xl lg:flex">
      <div className="flex h-[72px] items-center px-6 border-b border-border">
        <Logo />
      </div>

      <nav className="flex-1 px-3 py-6">
        <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Workspace
        </p>
        <ul className="space-y-1">
          {nav.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={[
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                    active
                      ? "bg-gradient-soft text-foreground shadow-card"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon
                    className={[
                      "h-[18px] w-[18px] transition-colors",
                      active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                    ].join(" ")}
                    strokeWidth={1.75}
                  />
                  <span className="font-medium">{item.label}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-glow" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-border p-4">
        <div className="mb-3 rounded-xl border border-border bg-card/40 p-3">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">Workspace</p>
          <p className="mt-0.5 text-sm font-semibold">Nazir Holdings</p>
          <p className="text-xs text-muted-foreground">Pro · Cash App connected</p>
        </div>
        <div className="flex items-center gap-3 rounded-xl p-2 hover:bg-sidebar-accent transition-colors">
          <img
            src={avatar}
            alt="Imran Nazir"
            width={36}
            height={36}
            loading="lazy"
            className="h-9 w-9 rounded-full object-cover ring-2 ring-primary/40"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Imran Nazir</p>
            <p className="truncate text-xs text-muted-foreground">imran@nazir.co</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
