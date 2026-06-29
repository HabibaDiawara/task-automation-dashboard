export type User = {
  id: number;
  name: string;
  email: string;
};

export type Tag = {
  id: number;
  name: string;
  slug: string;
  color: string;
};

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  status_label: string;
  priority: string;
  priority_label: string;
  due_at: string | null;
  metadata: Record<string, unknown> | null;
  tags?: Tag[];
  schedules?: Schedule[];
  executions_count?: number;
  created_at: string;
  updated_at: string;
};

export type Schedule = {
  id: string;
  task_id: string;
  name: string;
  frequency_type: string;
  frequency_label: string;
  cron_expression: string | null;
  timezone: string;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  last_run_at: string | null;
  next_run_at: string | null;
  config: Record<string, unknown> | null;
  task?: Task;
  created_at: string;
  updated_at: string;
};

export type TaskExecution = {
  id: string;
  task_id: string;
  schedule_id: string | null;
  status: string;
  status_label: string;
  started_at: string | null;
  completed_at: string | null;
  duration_ms: number | null;
  output: string | null;
  error_message: string | null;
  task?: Pick<Task, "id" | "title">;
  schedule?: Pick<Schedule, "id" | "name">;
  created_at: string;
};

export type DashboardMetrics = {
  total_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  active_schedules: number;
  executions_today: number;
  success_rate_today: number;
  avg_duration_ms: number;
};

export type DashboardData = {
  metrics: DashboardMetrics;
  tasks_by_status: Record<string, number>;
  recent_executions: TaskExecution[];
};

export type PaginatedResponse<T> = {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links?: Record<string, string | null>;
};
