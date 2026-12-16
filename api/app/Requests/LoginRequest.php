<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.login.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
