<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskExecutionResource;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardService $dashboardService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'metrics' => $this->dashboardService->getMetrics($user),
            'tasks_by_status' => $this->dashboardService->getTasksByStatus($user),
            'recent_executions' => TaskExecutionResource::collection(
                $this->dashboardService->getRecentExecutions($user)
            )->resolve(),
        ]);
    }
}
