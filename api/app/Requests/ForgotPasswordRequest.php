<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class ForgotPasswordRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.forgot_password.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
