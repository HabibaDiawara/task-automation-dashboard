<?php

namespace App\Services;

use App\Enums\ExecutionStatus;
use App\Enums\TaskStatus;
use App\Jobs\ExecuteTaskJob;
use App\Models\Schedule;
use App\Models\Task;
use App\Models\TaskExecution;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class TaskService
{
    public function __construct(
        private readonly ScheduleCalculator $scheduleCalculator,
        private readonly AuditService $auditService,
    ) {}

    public function create(User $user, array $data): Task
    {
        return DB::transaction(function () use ($user, $data) {
            $tagIds = $data['tag_ids'] ?? [];
            unset($data['tag_ids']);

            $task = $user->tasks()->create($data);

            if ($tagIds) {
                $task->tags()->sync($tagIds);
            }

            $this->auditService->log($user, $task, 'created', null, $task->toArray());

            return $task->load(['tags', 'schedules']);
        });
    }

    public function update(Task $task, User $user, array $data): Task
    {
        return DB::transaction(function () use ($task, $user, $data) {
            $old = $task->toArray();
            $tagIds = $data['tag_ids'] ?? null;
            unset($data['tag_ids']);

            $task->update($data);

            if ($tagIds !== null) {
                $task->tags()->sync($tagIds);
            }

            $this->auditService->log($user, $task, 'updated', $old, $task->fresh()->toArray());

            return $task->fresh(['tags', 'schedules']);
        });
    }

    public function delete(Task $task, User $user): void
    {
        DB::transaction(function () use ($task, $user) {
            $this->auditService->log($user, $task, 'deleted', $task->toArray(), null);
            $task->delete();
        });
    }

    public function execute(Task $task, ?Schedule $schedule = null): TaskExecution
    {
        $execution = TaskExecution::create([
            'task_id' => $task->id,
            'schedule_id' => $schedule?->id,
            'status' => ExecutionStatus::Queued,
        ]);

        ExecuteTaskJob::dispatch($execution);

        return $execution;
    }

    public function runExecution(TaskExecution $execution): TaskExecution
    {
        $execution->update([
            'status' => ExecutionStatus::Running,
            'started_at' => now(),
        ]);

        $task = $execution->task;

        try {
            $task->update(['status' => TaskStatus::InProgress]);

            $output = $this->simulateTaskWork($task);

            $completedAt = now();
            $durationMs = $execution->started_at
                ? (int) $execution->started_at->diffInMilliseconds($completedAt)
                : 0;

            $execution->update([
                'status' => ExecutionStatus::Completed,
                'completed_at' => $completedAt,
                'duration_ms' => $durationMs,
                'output' => $output,
            ]);

            $task->update(['status' => TaskStatus::Completed]);

            if ($execution->schedule) {
                $schedule = $execution->schedule;
                $schedule->update(['last_run_at' => $completedAt]);

                $nextRun = $this->scheduleCalculator->calculateNextRun($schedule, $completedAt);

                $schedule->update([
                    'next_run_at' => $nextRun,
                    'is_active' => $nextRun !== null,
                ]);
            }
        } catch (\Throwable $e) {
            $execution->update([
                'status' => ExecutionStatus::Failed,
                'completed_at' => now(),
                'error_message' => $e->getMessage(),
            ]);

            $task->update(['status' => TaskStatus::Failed]);

            throw $e;
        }

        return $execution->fresh();
    }

    private function simulateTaskWork(Task $task): string
    {
        usleep(random_int(100_000, 500_000));

        return sprintf(
            'Task "%s" executed successfully at %s',
            $task->title,
            now()->toIso8601String()
        );
    }
}
