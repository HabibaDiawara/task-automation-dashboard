<?php

namespace App\Http\Requests;

use App\Enums\AutomationTrigger;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAutomationRuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'trigger_type' => ['required', Rule::enum(AutomationTrigger::class)],
            'conditions' => ['required', 'array'],
            'actions' => ['required', 'array'],
            'is_active' => ['sometimes', 'boolean'],
            'priority' => ['sometimes', 'integer', 'min:1', 'max:10'],
        ];
    }
}
