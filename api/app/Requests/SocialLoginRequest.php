<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class SocialLoginRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.social_login.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
