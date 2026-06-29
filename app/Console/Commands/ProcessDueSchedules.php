<?php

namespace App\Console\Commands;

use App\Services\ScheduleService;
use Illuminate\Console\Command;

class ProcessDueSchedules extends Command
{
    protected $signature = 'schedules:process-due';

    protected $description = 'Dispatch queued jobs for all schedules that are due to run';

    public function handle(ScheduleService $scheduleService): int
    {
        $count = $scheduleService->processDueSchedules();

        $this->info("Processed {$count} due schedule(s).");

        return self::SUCCESS;
    }
}
