<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreScheduleRequest;
use App\Http\Resources\ScheduleResource;
use App\Models\Schedule;
use App\Models\Task;
use App\Services\ScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ScheduleController extends Controller
{
    public function __construct(
        private readonly ScheduleService $scheduleService,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $schedules = $request->user()
            ->schedules()
            ->with('task')
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return ScheduleResource::collection($schedules);
    }

    public function store(StoreScheduleRequest $request): ScheduleResource|JsonResponse
    {
        $task = Task::find($request->validated('task_id'));

        if (! $task || $task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        $schedule = $this->scheduleService->create(
            $request->user(),
            $request->validated()
        );

        return new ScheduleResource($schedule);
    }

    public function show(Request $request, Schedule $schedule): ScheduleResource|JsonResponse
    {
        if ($schedule->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $schedule->load('task');

        return new ScheduleResource($schedule);
    }

    public function destroy(Request $request, Schedule $schedule): JsonResponse
    {
        if ($schedule->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $schedule->delete();

        return response()->json(['message' => 'Schedule deleted.']);
    }
}
