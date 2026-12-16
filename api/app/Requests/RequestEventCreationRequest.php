<?php

namespace App\Requests;

use Config;
use App\Http\FormRequest;

class RequestEventCreationRequest extends FormRequest
{
    public function rules()
    {
        return [
            'eventId' => 'exists:events,id|nullable',
            'organiserId' => 'exists:organisers,id|nullable',
        ];
    }

    public function authorize()
    {
        return true;
    }
}
