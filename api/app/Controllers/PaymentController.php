<?php

namespace App\Controllers;

use App\Enums\PaymentStatusEnum;
use App\Events\OrderPaid;
use App\Exceptions\ApiException;
use App\OrganiserCalendar;
use App\Plan;
use App\Order;
use Mollie\Laravel\Facades\Mollie;
use Webpatser\Uuid\Uuid;
use App\Exceptions\MollieApiHttpException;

class PaymentController
{
    /**
     * @param Plan $plan
     * @param OrganiserCalendar $organiserCalendar
     *
     * @return \Illuminate\Contracts\Routing\ResponseFactory|\Symfony\Component\HttpFoundation\Response
     *
     * @since version
     * @throws \Exception
     */
    public function payment(Plan $plan, OrganiserCalendar $organiserCalendar)
    {

        $order = new Order();
        $order->id = Uuid::generate()->string;
        try {
            $payment = Mollie::api()->payments()->create([
                "amount"      => number_format($plan->cost / 100, 2, '.', ''),
                "description" => ll($plan->title),
                "redirectUrl" => config('mollie.redirect_uri') . '/my-calendar/' . $organiserCalendar->organiser_id . '/payment-success',
                "webhookUrl" => config('mollie.webhook_uri') . '/'. $order->id,
            ]);
        } catch (\Mollie_API_Exception $e) {
            throw new MollieApiHttpException($e);
        }

        $order->plan_id = $plan->id;
        $order->payment_id = $payment->id;
        $order->product_id = $organiserCalendar->id;
        $order->payed_by = \Auth::user()->id;

        // TODO: check payment status
        if (!empty($payment->status)) {
            $order->payment_status = strtoupper($payment->status);
        }

        $order->save();

        try {
            $payment = Mollie::api()->payments()->get($payment->id);
        } catch (\Mollie_API_Exception $e) {
            throw new MollieApiHttpException($e);
        }

        return response([
            'url' => $payment->getPaymentUrl()
        ]);
    }

    public function mollieWebhook(Order $order)
    {
        try {
            $payment = Mollie::api()->payments()->get($order->payment_id);
        } catch (\Mollie_API_Exception $e) {
            throw new ApiException($e);
        }

        $status = strtoupper($payment->status);

        if ($order->payment_status === PaymentStatusEnum::OPEN && $status === PaymentStatusEnum::PAID) {
            \Auth::login($order->payer);

            /** @var OrganiserCalendar $organiserCalendar */
            $organiserCalendar = OrganiserCalendar::findOrFail($order->product_id);
            $organiserCalendar->addMonths($order->plan->duration);
            $organiserCalendar->enable();

            event(new OrderPaid($order));
        }

        $order->payment_status = $status;
        $order->save();
    }
}