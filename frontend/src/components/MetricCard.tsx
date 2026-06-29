import { LucideIcon } from "lucide-react";

type MetricCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  accent?: "blue" | "emerald" | "amber" | "red" | "violet";
};

const accents = {
  blue: "from-blue-500/10 to-blue-600/5 border-blue-200 text-blue-600",
  emerald: "from-emerald-500/10 to-emerald-600/5 border-emerald-200 text-emerald-600",
  amber: "from-amber-500/10 to-amber-600/5 border-amber-200 text-amber-600",
  red: "from-red-500/10 to-red-600/5 border-red-200 text-red-600",
  violet: "from-violet-500/10 to-violet-600/5 border-violet-200 text-violet-600",
};

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accent = "blue",
}: MetricCardProps) {
  return (
    <div
      className={`rounded-2xl border bg-gradient-to-br p-5 shadow-sm ${accents[accent]}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
          {trend && (
            <p className="mt-2 text-xs font-medium text-emerald-600">{trend}</p>
          )}
        </div>
        <div className="rounded-xl bg-white/80 p-3 shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
