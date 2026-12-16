<?php

namespace App\Requests;

use App\PriceGroup;
use Relaqser;
use App\Http\FormRequest;
use App\Event;

class EventStoreRequest extends FormRequest
{
    public function rules()
    {
        $eventModel = new Event;
        $eventRules = Relaqser::camelizeArray($eventModel->getRules());
        $locationsRules = $eventModel->getPrefixedRelationRules('locations') + [
            'locations.*.paymentOptions.*' => 'exists:payment_options,id',
        ];

        $instancesRules = $eventModel->getPrefixedRelationRules('instances');

        $pricesRules = Relaqser::prefixKeys(
            (new PriceGroup)->getPrefixedRelationRules('prices'),
            'priceGroups.*.'
        );

        $rules = array_merge(
            $eventRules,
            $locationsRules,
            $instancesRules,
            $pricesRules
        );

        return array_map(function ($rule) {
            return preg_replace('/\|?required\|?/', '', $rule);
        }, $rules);
    }

    public function authorize()
    {
        return true;
    }
}
