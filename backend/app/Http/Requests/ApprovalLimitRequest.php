<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ApprovalLimitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'role_id' => ['nullable', 'uuid', 'exists:roles,id', 'required_without:employee_id'],
            'employee_id' => ['nullable', 'uuid', 'exists:employees,id', 'required_without:role_id'],
            'module' => ['required', 'string', 'max:60'],
            'max_discount_percent' => ['required', 'numeric', 'min:0', 'max:100'],
            'max_discount_amount' => ['required', 'numeric', 'min:0', 'max:999999999.99'],
            'credit_override_limit' => ['required', 'numeric', 'min:0', 'max:999999999.99'],
        ];
    }
}
