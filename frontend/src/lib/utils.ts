export function formatDuration(ms: number | null): string {
  if (!ms) return "—";
  if (ms < 1000) return `${ms} مللي ثانية`;
  return `${(ms / 1000).toFixed(1)} ثانية`;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("ar-SA", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    draft: "bg-slate-100 text-slate-700",
    pending: "bg-amber-100 text-amber-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    failed: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-600",
    queued: "bg-violet-100 text-violet-800",
    running: "bg-sky-100 text-sky-800",
  };
  return map[status] ?? "bg-slate-100 text-slate-700";
}

export function priorityColor(priority: string): string {
  const map: Record<string, string> = {
    low: "text-slate-500",
    medium: "text-blue-600",
    high: "text-orange-600",
    critical: "text-red-600",
  };
  return map[priority] ?? "text-slate-500";
}
