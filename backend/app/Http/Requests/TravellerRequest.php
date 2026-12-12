<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TravellerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:180'],
            'dob' => ['nullable', 'date', 'before:today'],
            'nationality' => ['sometimes', 'string', 'max:80'],
            'document_ref' => ['nullable', 'string', 'max:80'],
            'document_expiry' => ['nullable', 'date'],
        ];
    }
}
