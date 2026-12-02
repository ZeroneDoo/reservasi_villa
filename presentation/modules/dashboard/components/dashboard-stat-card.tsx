import { LucideIcon } from "lucide-react";

interface DashboardStatGroupProps {
  title?: string;
  children: React.ReactNode;
}

export function DashboardStatGroup({ children }: DashboardStatGroupProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}

interface DashboardStatCardProps {
  label: string;
  value: string | number;
  helperText: string;
  Icon: LucideIcon;
  tone?: "teal" | "amber" | "terracotta" | "blue";
}

export function DashboardStatCard({
  label,
  value,
  helperText,
  Icon,
  tone = "teal",
}: DashboardStatCardProps) {
  const iconBoxClass =
    tone === "amber"
      ? "bg-amber-50 text-amber-700 border-amber-200/70"
      : tone === "blue"
      ? "bg-sky-50 text-sky-700 border-sky-200/70"
      : tone === "terracotta"
      ? "bg-terracotta-accent/10 text-terracotta-accent border-terracotta-accent/20"
      : "bg-teal-tint/80 text-teal-primary border-teal-primary/15";

  const badgeClass =
    tone === "amber"
      ? "bg-amber-50 text-amber-800 border-amber-200/70"
      : tone === "blue"
      ? "bg-sky-50 text-sky-800 border-sky-200/70"
      : tone === "terracotta"
      ? "bg-terracotta-accent/10 text-terracotta-accent border-terracotta-accent/20"
      : "bg-teal-tint/80 text-teal-primary border-teal-primary/15";

  const dotClass =
    tone === "amber"
      ? "bg-amber-500"
      : tone === "blue"
      ? "bg-sky-500"
      : tone === "terracotta"
      ? "bg-terracotta-accent"
      : "bg-teal-primary";

  return (
    <div className="rounded-xl border border-border-soft bg-white p-4 transition-colors hover:border-teal-primary/30">
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${iconBoxClass}`}
        >
          <Icon aria-hidden="true" strokeWidth={1.8} className="h-3.5 w-3.5" />
        </span>
        <span className="truncate text-xs font-medium text-pine-muted">
          {label}
        </span>
      </div>

      <p className="mt-2.5 text-2xl font-bold tracking-tight text-pine-dark tabular-nums">
        {value}
      </p>

      <div className="mt-2 flex items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${badgeClass}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${dotClass}`}
          />
          <span className="truncate">{helperText}</span>
        </span>
      </div>
    </div>
  );
}