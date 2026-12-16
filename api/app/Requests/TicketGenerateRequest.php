<?php

namespace App\Requests;

use App\Http\FormRequest;

class TicketGenerateRequest extends FormRequest
{
    public function rules()
    {
        return [
            'ticketConfigId' => 'required|exists:ticket_configs,id',
            'amount' => 'int'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
