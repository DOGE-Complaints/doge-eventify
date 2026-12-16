<?php

namespace App\Requests;

use App\Http\FormRequest;

class TicketConfirmRequest extends FormRequest
{
    public function rules()
    {
        return [
            'tickets' => 'required|array',
            'tickets.*' => 'required|exists:tickets,id'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
