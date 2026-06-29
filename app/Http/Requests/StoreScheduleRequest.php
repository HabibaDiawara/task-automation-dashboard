<?php

namespace App\Http\Requests;

use App\Enums\ScheduleFrequency;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'task_id' => ['required', 'uuid', 'exists:tasks,id'],
            'name' => ['required', 'string', 'max:255'],
            'frequency_type' => ['required', Rule::enum(ScheduleFrequency::class)],
            'cron_expression' => [
                Rule::requiredIf(fn () => $this->input('frequency_type') === ScheduleFrequency::Cron->value),
                'nullable',
                'string',
                'max:255',
            ],
            'timezone' => ['sometimes', 'string', 'timezone:all'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'is_active' => ['sometimes', 'boolean'],
            'config' => ['nullable', 'array'],
        ];
    }
}
