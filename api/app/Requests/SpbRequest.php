<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class SpbRequest extends FormRequest
{
    public function rules()
    {
        return [
            'email' => 'required'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
