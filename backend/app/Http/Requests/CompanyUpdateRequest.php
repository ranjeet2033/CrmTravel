<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompanyUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'legal_name' => ['required', 'string', 'max:200'],
            'trade_name' => ['required', 'string', 'max:200'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'address' => ['nullable', 'string', 'max:1000'],
            'state_code' => ['nullable', 'string', 'regex:/^[0-9]{2}$/'],
            'bank_details' => ['nullable', 'array'],
            'bank_details.bank_name' => ['nullable', 'string', 'max:120'],
            'bank_details.account_name' => ['nullable', 'string', 'max:150'],
            'bank_details.account_number' => ['nullable', 'string', 'max:34'],
            'bank_details.ifsc' => ['nullable', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
            'bank_details.branch' => ['nullable', 'string', 'max:120'],
            'logo_file_id' => ['nullable', 'uuid', 'exists:files,id'],
        ];
    }
}
