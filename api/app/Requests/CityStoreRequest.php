<?php

namespace App\Requests;

use App\Country;
use App\Region;
use App\Http\FormRequest;

class CityStoreRequest extends FormRequest
{
    protected function prepareForValidation()
    {
        $title = $this->get('title');
        $regionTitle = $this->get('region');
        $countryTitle = $this->get('country');

        $data = [
            'title' => $title,
        ];

//        if (!is_null($regionTitle)) {
//            $regionModel = Region::updateOrCreate(['title' => $regionTitle]);
//
//            $data['region'] = [
//                'id' => $regionModel->id,
//            ];
//
//            if (!is_null($countryTitle)) {
//                $countryModel = Country::updateOrCreate(['title' => $countryTitle]);
//
//                $data['region']['country'] = [
//                    'id' => $countryModel->id
//                ];
//            }
//        }

        if (is_null($regionTitle) && !is_null($countryTitle)) {
            $data['country'] = $countryTitle;
        }

        $this->replace($data);
    }

    public function rules()
    {
        return [
            'title' => 'required'
        ];
    }

    public function authorize()
    {
        return true;
    }
}
