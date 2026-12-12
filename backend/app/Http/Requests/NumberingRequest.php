<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class NumberingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', 'in:lead,quotation,booking,invoice,receipt,voucher'],
            'financial_year' => ['required', 'string', 'regex:/^\d{4}-\d{2}$/'],
            'prefix' => ['required', 'string', 'max:40'],
            'next_value' => ['required', 'integer', 'min:1'],
            'padding' => ['required', 'integer', 'min:2', 'max:10'],
        ];
    }
}
