import { Bell, Search, ChevronDown } from "lucide-react";
import avatar from "@/assets/avatar-imran.jpg";
import { Logo } from "./Logo";

export function TopNav() {
  return (
    <header className="sticky top-0 z-20 h-[72px] border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="flex h-full items-center gap-4 px-6 lg:px-8">
        <div className="lg:hidden">
          <Logo size="sm" />
        </div>

        <div className="relative hidden flex-1 max-w-md md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search invoices, customers, transactions…"
            className="h-10 w-full rounded-xl border border-border bg-card/50 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>

        <div className="ml-auto flex items-center gap-3">
          <button className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card/50 text-muted-foreground hover:text-foreground transition-colors">
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent shadow-glow" />
          </button>

          <button className="flex items-center gap-2.5 rounded-xl border border-border bg-card/50 p-1.5 pr-3 hover:bg-card transition-colors">
            <img
              src={avatar}
              alt="Imran Nazir"
              width={32}
              height={32}
              loading="lazy"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight">Imran Nazir</p>
              <p className="text-[11px] text-muted-foreground leading-tight">Admin</p>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </header>
  );
}
