<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class ResetPasswordRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.reset_password.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
