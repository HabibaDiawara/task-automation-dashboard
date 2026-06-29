<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAutomationRuleRequest;
use App\Http\Resources\AutomationRuleResource;
use App\Models\AutomationRule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AutomationRuleController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $rules = $request->user()
            ->automationRules()
            ->latest()
            ->paginate($request->integer('per_page', 15));

        return AutomationRuleResource::collection($rules);
    }

    public function store(StoreAutomationRuleRequest $request): AutomationRuleResource
    {
        $rule = $request->user()->automationRules()->create($request->validated());

        return new AutomationRuleResource($rule);
    }

    public function destroy(Request $request, AutomationRule $automationRule): JsonResponse
    {
        if ($automationRule->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $automationRule->delete();

        return response()->json(['message' => 'Automation rule deleted.']);
    }
}
