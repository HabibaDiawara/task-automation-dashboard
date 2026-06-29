<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskExecutionResource;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskController extends Controller
{
    public function __construct(
        private readonly TaskService $taskService,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = $request->user()
            ->tasks()
            ->with(['tags', 'schedules'])
            ->withCount('executions')
            ->latest();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($priority = $request->query('priority')) {
            $query->where('priority', $priority);
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        return TaskResource::collection(
            $query->paginate($request->integer('per_page', 15))
        );
    }

    public function store(StoreTaskRequest $request): TaskResource
    {
        $task = $this->taskService->create(
            $request->user(),
            $request->validated()
        );

        return new TaskResource($task);
    }

    public function show(Request $request, Task $task): TaskResource|JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $task->load(['tags', 'schedules'])->loadCount('executions');

        return new TaskResource($task);
    }

    public function update(UpdateTaskRequest $request, Task $task): TaskResource|JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $task = $this->taskService->update(
            $task,
            $request->user(),
            $request->validated()
        );

        return new TaskResource($task);
    }

    public function destroy(Request $request, Task $task): JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $this->taskService->delete($task, $request->user());

        return response()->json(['message' => 'Task deleted.']);
    }

    public function execute(Request $request, Task $task): TaskExecutionResource|JsonResponse
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $execution = $this->taskService->execute($task);

        return new TaskExecutionResource($execution);
    }
}
