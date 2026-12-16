<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class TagStoreRequest extends FormRequest
{
    public function rules()
    {
        return [
            'title' => 'required',
            'parent_id' => 'integer|exists:tags,id'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
