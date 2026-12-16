<?php

namespace App\Requests;

use App\Http\FormRequest;

class OrganiserFollowersEmailRequest extends FormRequest
{
    public function rules()
    {
        return [
            'text' => 'required_without:events',
            'events' => 'array|required_without:text',
            'events.*' => 'int|org_event_exists'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
