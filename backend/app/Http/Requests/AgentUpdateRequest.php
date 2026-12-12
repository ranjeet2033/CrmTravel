<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AgentUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'legal_name' => ['sometimes', 'string', 'max:200'],
            'trading_name' => ['sometimes', 'string', 'max:200'],
            'contact_name' => ['sometimes', 'string', 'max:150'],
            'mobile' => ['sometimes', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['sometimes', 'email', 'max:191'],
            'address' => ['nullable', 'string', 'max:1000'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'pin' => ['nullable', 'string', 'regex:/^\d{6}$/'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'category' => ['sometimes', 'in:retail,corporate,dmc,consolidator'],
            'negotiated_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'commission' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'credit_limit' => ['sometimes', 'numeric', 'min:0', 'max:999999999.99'],
            'credit_days' => ['sometimes', 'integer', 'min:0', 'max:365'],
            'status' => ['sometimes', 'in:active,inactive,blocked'],
        ];
    }
}
