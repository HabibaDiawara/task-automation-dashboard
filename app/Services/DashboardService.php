<?php

namespace App\Services;

use App\Models\Task;
use App\Models\TaskExecution;
use App\Models\User;
use Illuminate\Support\Collection;

class DashboardService
{
    public function getMetrics(User $user): array
    {
        $tasks = Task::query()->where('user_id', $user->id);

        $executions = TaskExecution::query()
            ->whereHas('task', fn ($q) => $q->where('user_id', $user->id));

        $completedToday = (clone $executions)
            ->where('status', 'completed')
            ->whereDate('completed_at', today())
            ->count();

        $failedToday = (clone $executions)
            ->where('status', 'failed')
            ->whereDate('completed_at', today())
            ->count();

        $avgDuration = (clone $executions)
            ->where('status', 'completed')
            ->whereNotNull('duration_ms')
            ->avg('duration_ms');

        return [
            'total_tasks' => (clone $tasks)->count(),
            'pending_tasks' => (clone $tasks)->where('status', 'pending')->count(),
            'in_progress_tasks' => (clone $tasks)->where('status', 'in_progress')->count(),
            'completed_tasks' => (clone $tasks)->where('status', 'completed')->count(),
            'failed_tasks' => (clone $tasks)->where('status', 'failed')->count(),
            'active_schedules' => $user->schedules()->where('is_active', true)->count(),
            'executions_today' => $completedToday + $failedToday,
            'success_rate_today' => $completedToday + $failedToday > 0
                ? round(($completedToday / ($completedToday + $failedToday)) * 100, 1)
                : 100.0,
            'avg_duration_ms' => $avgDuration ? (int) round($avgDuration) : 0,
        ];
    }

    public function getRecentExecutions(User $user, int $limit = 10): Collection
    {
        return TaskExecution::query()
            ->whereHas('task', fn ($q) => $q->where('user_id', $user->id))
            ->with(['task:id,title', 'schedule:id,name'])
            ->latest()
            ->limit($limit)
            ->get();
    }

    public function getTasksByStatus(User $user): array
    {
        return Task::query()
            ->where('user_id', $user->id)
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();
    }
}
