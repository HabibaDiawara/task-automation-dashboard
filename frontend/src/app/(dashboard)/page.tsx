"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  Clock,
  ListTodo,
  XCircle,
} from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { ar, translateStatus } from "@/lib/i18n";
import type { DashboardData } from "@/lib/types";
import { formatDate, formatDuration, statusColor } from "@/lib/utils";

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api
      .dashboard(token)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [token]);

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  const { metrics, tasks_by_status, recent_executions } = data;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">{ar.dashboard.title}</h1>
        <p className="mt-1 text-slate-600">{ar.dashboard.subtitle}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title={ar.dashboard.totalTasks}
          value={metrics.total_tasks}
          subtitle={`${metrics.pending_tasks} ${ar.dashboard.pending}`}
          icon={ListTodo}
          accent="blue"
        />
        <MetricCard
          title={ar.dashboard.activeSchedules}
          value={metrics.active_schedules}
          subtitle={ar.dashboard.automatedWorkflows}
          icon={CalendarClock}
          accent="violet"
        />
        <MetricCard
          title={ar.dashboard.successRateToday}
          value={`${metrics.success_rate_today}%`}
          subtitle={`${metrics.executions_today} ${ar.dashboard.executions}`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <MetricCard
          title={ar.dashboard.avgDuration}
          value={formatDuration(metrics.avg_duration_ms)}
          subtitle={ar.dashboard.perExecution}
          icon={Clock}
          accent="amber"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Activity className="h-5 w-5 text-indigo-600" />
            {ar.dashboard.tasksByStatus}
          </h2>
          <div className="mt-4 space-y-3">
            {Object.entries(tasks_by_status).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor(status)}`}
                >
                  {translateStatus(status)}
                </span>
                <span className="font-semibold text-slate-900">{count}</span>
              </div>
            ))}
            {Object.keys(tasks_by_status).length === 0 && (
              <p className="text-sm text-slate-500">{ar.dashboard.noTasks}</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">
            {ar.dashboard.recentExecutions}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-3 font-medium">{ar.dashboard.task}</th>
                  <th className="pb-3 font-medium">{ar.dashboard.status}</th>
                  <th className="pb-3 font-medium">{ar.dashboard.duration}</th>
                  <th className="pb-3 font-medium">{ar.dashboard.completed}</th>
                </tr>
              </thead>
              <tbody>
                {recent_executions.map((execution) => (
                  <tr key={execution.id} className="border-b border-slate-50">
                    <td className="py-3 font-medium text-slate-900">
                      {execution.task?.title ?? execution.task_id}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${statusColor(execution.status)}`}
                      >
                        {execution.status === "failed" && (
                          <XCircle className="h-3 w-3" />
                        )}
                        {translateStatus(execution.status)}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatDuration(execution.duration_ms)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {formatDate(execution.completed_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recent_executions.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                {ar.dashboard.noExecutions}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
