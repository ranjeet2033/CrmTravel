<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'identifier' => ['required_without:email', 'string', 'max:191'],
            'email' => ['required_without:identifier', 'string', 'max:191'],
            'password' => ['required', 'string', 'min:1', 'max:128'],
        ];
    }
}
