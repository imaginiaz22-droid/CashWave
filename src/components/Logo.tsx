import { Link } from "@tanstack/react-router";

interface LogoProps {
  to?: string;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

export function Logo({ to = "/dashboard", size = "md", showWordmark = true, className = "" }: LogoProps) {
  const dims = size === "sm" ? 24 : size === "lg" ? 40 : 32;
  const text = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link to={to} className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="CashWave home">
      <svg
        width={dims}
        height={dims}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform group-hover:scale-105"
      >
        <defs>
          <linearGradient id="cw-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D1B2" />
            <stop offset="100%" stopColor="#19F5C1" />
          </linearGradient>
        </defs>
        <rect x="0.5" y="0.5" width="39" height="39" rx="11.5" fill="url(#cw-grad)" />
        <rect x="0.5" y="0.5" width="39" height="39" rx="11.5" stroke="rgba(255,255,255,0.18)" />
        <path
          d="M6 24 C 12 14, 16 32, 22 22 S 32 12, 34 18"
          stroke="#050816"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {showWordmark && (
        <span className={`${text} font-semibold tracking-tight text-foreground`}>
          Cash<span className="text-gradient-brand">Wave</span>
        </span>
      )}
    </Link>
  );
}
