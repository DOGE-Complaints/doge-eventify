<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class OrganiserStoreRequest extends FormRequest
{
    public function rules()
    {
        return [];
    }

    public function authorize()
    {
        return true;
    }
}
