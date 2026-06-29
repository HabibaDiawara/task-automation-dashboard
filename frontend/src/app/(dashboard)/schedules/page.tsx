"use client";

import { useEffect, useState } from "react";
import { CalendarClock, CircleDot } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { ar, translateFrequency } from "@/lib/i18n";
import type { Schedule } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function SchedulesPage() {
  const { token } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    api
      .schedules(token)
      .then((res) => setSchedules(res.data))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{ar.schedules.title}</h1>
        <p className="mt-1 text-slate-600">{ar.schedules.subtitle}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {schedules.map((schedule) => (
          <div
            key={schedule.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">{schedule.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {schedule.task?.title ?? schedule.task_id}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                  schedule.is_active
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <CircleDot className="h-3 w-3" />
                {schedule.is_active ? ar.schedules.active : ar.schedules.inactive}
              </span>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{ar.schedules.frequency}</span>
                <span className="font-medium text-slate-900">
                  {translateFrequency(schedule.frequency_type)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{ar.schedules.nextRun}</span>
                <span className="font-medium text-indigo-600">
                  {formatDate(schedule.next_run_at)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{ar.schedules.lastRun}</span>
                <span className="text-slate-700">
                  {formatDate(schedule.last_run_at)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{ar.schedules.timezone}</span>
                <span className="text-slate-700">{schedule.timezone}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && schedules.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-slate-500">{ar.schedules.noSchedules}</p>
        </div>
      )}
      {loading && (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        </div>
      )}
    </div>
  );
}
