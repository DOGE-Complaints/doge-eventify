<?php

namespace App\Requests;

use App\Http\FormRequest;

class OrganiserMediaStoreRequest extends FormRequest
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
