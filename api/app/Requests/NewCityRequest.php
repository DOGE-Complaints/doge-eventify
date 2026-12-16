<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class NewCityRequest extends FormRequest
{
    public function rules()
    {
        return [
            'city' => 'required',
            'email' => 'required',
            'message' => ''
        ];
    }

    public function authorize()
    {
        return true;
    }
}
