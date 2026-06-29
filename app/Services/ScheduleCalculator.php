<?php

namespace App\Services;

use App\Enums\ScheduleFrequency;
use App\Models\Schedule;
use Carbon\Carbon;
use Cron\CronExpression;
use InvalidArgumentException;

class ScheduleCalculator
{
    public function calculateNextRun(Schedule $schedule, ?Carbon $from = null): ?Carbon
    {
        $from = ($from ?? now())->timezone($schedule->timezone);

        if ($schedule->ends_at && $from->greaterThan($schedule->ends_at)) {
            return null;
        }

        $base = $from->lessThan($schedule->starts_at)
            ? $schedule->starts_at->copy()->timezone($schedule->timezone)
            : $from->copy();

        $next = match ($schedule->frequency_type) {
            ScheduleFrequency::Once => $schedule->last_run_at
                ? null
                : $schedule->starts_at->copy()->timezone($schedule->timezone),
            ScheduleFrequency::Hourly => $base->copy()->addHour()->startOfHour(),
            ScheduleFrequency::Daily => $base->copy()->addDay()->startOfDay()
                ->setTimeFromTimeString($schedule->starts_at->timezone($schedule->timezone)->format('H:i:s')),
            ScheduleFrequency::Weekly => $base->copy()->addWeek()
                ->startOfWeek()
                ->setTimeFromTimeString($schedule->starts_at->timezone($schedule->timezone)->format('H:i:s')),
            ScheduleFrequency::Monthly => $base->copy()->addMonth()
                ->startOfMonth()
                ->setTimeFromTimeString($schedule->starts_at->timezone($schedule->timezone)->format('H:i:s')),
            ScheduleFrequency::Cron => $this->calculateCronNextRun($schedule, $base),
        };

        if ($next && $schedule->ends_at && $next->greaterThan($schedule->ends_at)) {
            return null;
        }

        return $next;
    }

    private function calculateCronNextRun(Schedule $schedule, Carbon $from): Carbon
    {
        if (! $schedule->cron_expression) {
            throw new InvalidArgumentException('Cron expression is required for cron frequency.');
        }

        $cron = new CronExpression($schedule->cron_expression);
        $next = Carbon::instance($cron->getNextRunDate($from->toDateTimeString(), 0, false, $schedule->timezone));

        return $next;
    }
}
