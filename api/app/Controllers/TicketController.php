<?php

namespace App\Controllers;

use App\Enums\PaymentStatusEnum;
use App\Enums\PricePerEnum;
use App\Enums\TicketStatusEnum;
use App\Exceptions\NotEnoughTicketsHttpException;
use App\Requests\TicketConfirmRequest;
use App\Requests\TicketGenerateRequest;
use App\Ticket;
use App\TicketConfig;
use Shanginn\Yalt\Http\Exceptions\UnsupportedLocaleException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class TicketController
{
    public function generate(TicketGenerateRequest $request)
    {
        $ticketConfig = TicketConfig::findOrFail($request->get('ticketConfigId'));
        $amount = (int) $request->get('amount', 1);

        if (!is_null($ticketConfig->free_spots) && $ticketConfig->free_spots < $amount) {
            throw new NotEnoughTicketsHttpException($ticketConfig->free_spots);
        }

        $tickets = [];

        for ($i = 0; $i < $amount; $i++) {
            $tickets[] = Ticket::create([
                'ticket_config_id' => $ticketConfig->id,
                'user_id' => \Auth::user()->id,
                //'price' => 0,
                //'price_currency' => 'RUB',
                //'price_per' => PricePerEnum::SESSION,
                'status' => TicketStatusEnum::RESERVED
            ]);
        }

        return response($tickets);
    }

    public function confirm(TicketConfirmRequest $request)
    {
        $ids = $request->get('tickets');
        $formLanguage = $request->get('formLanguage');
        $formData = $request->get('formData');
        $user = \Auth::user();
        $tickets = Ticket::findMany($ids);

        foreach ($tickets as $ticket) {
            if ($ticket->user_id != $user->id || $ticket->status != TicketStatusEnum::RESERVED) {
                throw new UnprocessableEntityHttpException;
            }
        }

        if (!\Yalt::isValidLocale($formLanguage)) {
            throw new UnsupportedLocaleException($formLanguage);
        }

        $tickets->each(function (Ticket $ticket) use ($formData, $formLanguage) {
            $ticket->status = TicketStatusEnum::CONFIRMED;
            $ticket->form_language = $formLanguage;
            $ticket->form_data = $formData;
            $ticket->save();
        });

        return response($tickets);
    }
}
