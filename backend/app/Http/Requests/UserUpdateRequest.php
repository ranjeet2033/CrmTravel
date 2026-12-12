<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UserUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:150'],
            'email' => ['sometimes', 'email', 'max:191'],
            'mobile' => ['nullable', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'status' => ['sometimes', 'in:active,inactive,locked'],
            'mfa_enabled' => ['sometimes', 'boolean'],
            'role_ids' => ['sometimes', 'array', 'min:1'],
            'role_ids.*' => ['uuid', 'exists:roles,id'],
            'primary_role_id' => ['nullable', 'uuid', 'exists:roles,id'],
            'department' => ['nullable', 'string', 'max:100'],
            'designation' => ['nullable', 'string', 'max:100'],
        ];
    }
}
