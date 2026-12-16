<?php

namespace App\Requests;

use App\Http\FormRequest;

class ChangePasswordRequest extends FormRequest
{
    public function rules()
    {
        return [
            'password' => 'required|password|different:oldPassword',
            'oldPassword' => 'required|password'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
