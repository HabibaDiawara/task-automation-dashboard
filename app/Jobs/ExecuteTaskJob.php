<?php

namespace App\Jobs;

use App\Models\TaskExecution;
use App\Services\TaskService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class ExecuteTaskJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $backoff = 30;

    public function __construct(
        public TaskExecution $execution,
    ) {}

    public function handle(TaskService $taskService): void
    {
        $taskService->runExecution($this->execution);
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('Task execution failed', [
            'execution_id' => $this->execution->id,
            'error' => $exception->getMessage(),
        ]);
    }
}
