<?php

namespace App\Requests;

use App\Http\FormRequest;

class TicketConfigGenerateRequest extends FormRequest
{
    public function rules()
    {
        return [
            'dateFrom' => 'date_format_default|nullable',
            'dateTo' => 'required|date_format_default',
            'eventId' => 'required|exists:events,id',
            'instances' => 'array|required',
            'instances.*.id' => 'exists:event_instances,id',
            'instances.*.capacity' => 'int|nullable',
            //'formId' => 'exists:forms,id|nullable'

        ];
    }

    public function authorize()
    {
        return true;
    }
}
