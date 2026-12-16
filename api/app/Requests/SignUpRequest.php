<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class SignUpRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.sign_up.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
