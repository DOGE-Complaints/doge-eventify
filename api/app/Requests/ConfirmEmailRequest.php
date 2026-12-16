<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class ConfirmEmailRequest extends FormRequest
{
    public function rules()
    {
        return Config::get('user.confirm_email.validation_rules');
    }

    public function authorize()
    {
        return true;
    }
}
