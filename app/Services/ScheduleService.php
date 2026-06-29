<?php

namespace App\Services;

use App\Models\Schedule;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ScheduleService
{
    public function __construct(
        private readonly ScheduleCalculator $calculator,
        private readonly AuditService $auditService,
        private readonly TaskService $taskService,
    ) {}

    public function create(User $user, array $data): Schedule
    {
        return DB::transaction(function () use ($user, $data) {
            $schedule = new Schedule($data);
            $schedule->user_id = $user->id;
            $schedule->next_run_at = $this->calculator->calculateNextRun($schedule);
            $schedule->save();

            $this->auditService->log($user, $schedule, 'created', null, $schedule->toArray());

            return $schedule->load('task');
        });
    }

    public function update(Schedule $schedule, User $user, array $data): Schedule
    {
        return DB::transaction(function () use ($schedule, $user, $data) {
            $old = $schedule->toArray();
            $schedule->fill($data);
            $schedule->next_run_at = $this->calculator->calculateNextRun($schedule);
            $schedule->save();

            $this->auditService->log($user, $schedule, 'updated', $old, $schedule->toArray());

            return $schedule->fresh(['task']);
        });
    }

    public function processDueSchedules(): int
    {
        $processed = 0;

        Schedule::query()
            ->where('is_active', true)
            ->whereNotNull('next_run_at')
            ->where('next_run_at', '<=', now())
            ->with('task')
            ->orderBy('next_run_at')
            ->chunkById(50, function ($schedules) use (&$processed) {
                foreach ($schedules as $schedule) {
                    if ($schedule->task) {
                        $this->taskService->execute($schedule->task, $schedule);
                        $processed++;
                    }
                }
            });

        return $processed;
    }
}
