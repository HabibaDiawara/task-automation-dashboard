<?php

namespace Database\Seeders;

use App\Enums\AutomationTrigger;
use App\Enums\ScheduleFrequency;
use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\AutomationRule;
use App\Models\Schedule;
use App\Models\Tag;
use App\Models\Task;
use App\Models\User;
use App\Services\ScheduleCalculator;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $calculator = app(ScheduleCalculator::class);

        $user = User::firstOrCreate(
            ['email' => 'admin@taskflow.local'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password'),
            ]
        );

        $tags = collect([
            ['name' => 'Reporting', 'color' => '#3b82f6'],
            ['name' => 'ETL', 'color' => '#8b5cf6'],
            ['name' => 'Notifications', 'color' => '#10b981'],
            ['name' => 'Compliance', 'color' => '#f59e0b'],
        ])->map(fn ($tag) => Tag::firstOrCreate(
            ['user_id' => $user->id, 'slug' => Str::slug($tag['name'])],
            ['name' => $tag['name'], 'color' => $tag['color']]
        ));

        $tasks = [
            [
                'title' => 'Generate Daily Sales Report',
                'description' => 'Compile sales metrics from all regions and email stakeholders.',
                'status' => TaskStatus::Pending,
                'priority' => TaskPriority::High,
                'tag' => 'Reporting',
                'schedule' => [
                    'name' => 'Daily 6 AM Report',
                    'frequency_type' => ScheduleFrequency::Daily,
                    'starts_at' => now()->startOfDay()->addHours(6),
                ],
            ],
            [
                'title' => 'Sync CRM to Data Warehouse',
                'description' => 'Incremental ETL pipeline for customer records.',
                'status' => TaskStatus::Pending,
                'priority' => TaskPriority::Critical,
                'tag' => 'ETL',
                'schedule' => [
                    'name' => 'Hourly CRM Sync',
                    'frequency_type' => ScheduleFrequency::Hourly,
                    'starts_at' => now(),
                ],
            ],
            [
                'title' => 'Send SLA Breach Alerts',
                'description' => 'Monitor ticket queues and notify managers of SLA violations.',
                'status' => TaskStatus::Draft,
                'priority' => TaskPriority::Medium,
                'tag' => 'Notifications',
            ],
            [
                'title' => 'Monthly Compliance Audit',
                'description' => 'Run automated compliance checks across all business units.',
                'status' => TaskStatus::Pending,
                'priority' => TaskPriority::High,
                'tag' => 'Compliance',
                'schedule' => [
                    'name' => 'First of Month Audit',
                    'frequency_type' => ScheduleFrequency::Monthly,
                    'starts_at' => now()->startOfMonth()->addHours(2),
                ],
            ],
        ];

        foreach ($tasks as $taskData) {
            $tag = $tags->firstWhere('name', $taskData['tag']);

            $task = Task::create([
                'user_id' => $user->id,
                'title' => $taskData['title'],
                'description' => $taskData['description'],
                'status' => $taskData['status'],
                'priority' => $taskData['priority'],
            ]);

            $task->tags()->attach($tag);

            if (isset($taskData['schedule'])) {
                $schedule = new Schedule([
                    ...$taskData['schedule'],
                    'task_id' => $task->id,
                    'user_id' => $user->id,
                    'timezone' => 'UTC',
                    'is_active' => true,
                ]);

                $schedule->next_run_at = $calculator->calculateNextRun($schedule);
                $schedule->save();
            }
        }

        AutomationRule::create([
            'user_id' => $user->id,
            'name' => 'Escalate Failed Critical Tasks',
            'description' => 'When a critical-priority task fails, notify the on-call team.',
            'trigger_type' => AutomationTrigger::Event,
            'conditions' => [
                ['field' => 'priority', 'operator' => 'equals', 'value' => 'critical'],
                ['field' => 'status', 'operator' => 'equals', 'value' => 'failed'],
            ],
            'actions' => [
                ['type' => 'notify', 'channel' => 'email', 'recipients' => ['oncall@company.com']],
                ['type' => 'set_status', 'value' => 'pending'],
            ],
            'is_active' => true,
            'priority' => 1,
        ]);
    }
}
