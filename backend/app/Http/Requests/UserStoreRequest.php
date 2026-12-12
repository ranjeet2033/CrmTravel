<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UserStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:191'],
            'mobile' => ['nullable', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
            'status' => ['sometimes', 'in:active,inactive,locked'],
            'mfa_enabled' => ['sometimes', 'boolean'],
            'role_ids' => ['required', 'array', 'min:1'],
            'role_ids.*' => ['uuid', 'exists:roles,id'],
            'primary_role_id' => ['nullable', 'uuid', 'exists:roles,id'],
            'employee_code' => ['nullable', 'string', 'max:40'],
            'department' => ['nullable', 'string', 'max:100'],
            'designation' => ['nullable', 'string', 'max:100'],
        ];
    }
}
