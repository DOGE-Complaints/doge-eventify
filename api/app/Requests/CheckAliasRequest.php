<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class CheckAliasRequest extends FormRequest
{
    public function rules()
    {
        return [
            'alias' => 'required',
        ];
    }

    public function authorize()
    {
        return true;
    }
}
