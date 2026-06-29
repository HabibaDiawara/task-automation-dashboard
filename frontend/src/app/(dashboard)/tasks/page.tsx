"use client";

import { FormEvent, useEffect, useState } from "react";
import { Play, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { ar, translatePriority, translateStatus } from "@/lib/i18n";
import type { Task } from "@/lib/types";
import { formatDate, priorityColor, statusColor } from "@/lib/utils";

export default function TasksPage() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");

  const loadTasks = () => {
    if (!token) return;
    setLoading(true);
    api
      .tasks(token)
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(loadTasks, [token]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    await api.createTask(token, { title, description, priority, status: "pending" });
    setTitle("");
    setDescription("");
    setShowForm(false);
    loadTasks();
  };

  const handleExecute = async (taskId: string) => {
    if (!token) return;
    await api.executeTask(token, taskId);
    loadTasks();
  };

  const handleDelete = async (taskId: string) => {
    if (!token) return;
    await api.deleteTask(token, taskId);
    loadTasks();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{ar.tasks.title}</h1>
          <p className="mt-1 text-slate-600">{ar.tasks.subtitle}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          {ar.tasks.newTask}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">
                {ar.tasks.titleLabel}
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">
                {ar.tasks.priorityLabel}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="low">{ar.priority.low}</option>
                <option value="medium">{ar.priority.medium}</option>
                <option value="high">{ar.priority.high}</option>
                <option value="critical">{ar.priority.critical}</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-slate-700">
                {ar.tasks.descriptionLabel}
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              {ar.tasks.create}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              {ar.tasks.cancel}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">{ar.dashboard.task}</th>
              <th className="px-6 py-3 font-medium">{ar.dashboard.status}</th>
              <th className="px-6 py-3 font-medium">{ar.tasks.priorityLabel}</th>
              <th className="px-6 py-3 font-medium">{ar.tasks.due}</th>
              <th className="px-6 py-3 font-medium">{ar.tasks.runs}</th>
              <th className="px-6 py-3 font-medium">{ar.tasks.actions}</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="border-t border-slate-100">
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-900">{task.title}</p>
                  {task.description && (
                    <p className="mt-0.5 line-clamp-1 text-slate-500">
                      {task.description}
                    </p>
                  )}
                  {task.tags && task.tags.length > 0 && (
                    <div className="mt-2 flex gap-1">
                      {task.tags.map((tag) => (
                        <span
                          key={tag.id}
                          className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
                          style={{ backgroundColor: tag.color }}
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor(task.status)}`}
                  >
                    {translateStatus(task.status)}
                  </span>
                </td>
                <td
                  className={`px-6 py-4 font-medium ${priorityColor(task.priority)}`}
                >
                  {translatePriority(task.priority)}
                </td>
                <td className="px-6 py-4 text-slate-600">{formatDate(task.due_at)}</td>
                <td className="px-6 py-4 text-slate-600">
                  {task.executions_count ?? 0}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleExecute(task.id)}
                      className="rounded-lg bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100"
                      title={ar.tasks.executeNow}
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"
                      title={ar.tasks.delete}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && tasks.length === 0 && (
          <p className="py-12 text-center text-slate-500">{ar.tasks.noTasks}</p>
        )}
        {loading && (
          <p className="py-12 text-center text-slate-500">{ar.tasks.loading}</p>
        )}
      </div>
    </div>
  );
}
