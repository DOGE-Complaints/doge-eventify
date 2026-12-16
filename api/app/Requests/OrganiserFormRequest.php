<?php

namespace App\Requests;

use App\Http\FormRequest;

class OrganiserFormRequest extends FormRequest
{
    public function rules()
    {
        $this->sanitize();

        return [
            'title' => 'required'
        ];
    }

    public function sanitize()
    {
        $input = $this->all();

        $input['title'] = filter_var($input['title'], FILTER_SANITIZE_STRING);

        $this->replace($input);
    }

    public function authorize()
    {
        return true;
    }
}
