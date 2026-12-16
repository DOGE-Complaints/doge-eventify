<?php

namespace App\Support;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\ClientException;

class GMapsApi
{
    const BASE_URL = 'https://maps.googleapis.com/maps/api';

    protected $mapsApiKey;

    protected $timezoneApiKey;

    public function __construct()
    {
        $this->timezoneApiKey = env('GOOGLE_TIMEZONE_API_KEY', '');

        $this->mapsApiKey = env('GOOGLE_MAPS_API_KEY', '');
    }

    /**
     * @param string $api
     * @param string $endpoint
     * @param array $params
     * @return mixed|null
     */
    protected function get(string $api, string $endpoint, array $params)
    {
        $url = self::BASE_URL . "/$endpoint/json?" . http_build_query($params) . "&key=" . $this->{$api . 'ApiKey'};

        try {
            $request = (new Client())->request('GET', $url);
        } catch (ClientException $exception) {
            return null;
        }

        if ($request->getStatusCode() !== 200) {
            return null;
        }

        $response = json_decode($request->getBody()->getContents());

        if ($response->status !== 'OK') {
            return null;
        }

        return $response;
    }

    /**
     * @param string $address
     * @return null|\stdClass
     */
    public function getCoordinatesFromAddress(string $address)
    {
        return $this->get('maps', 'geocode', ['address' => $address])
                   ->results[0]->geometry->location ?? null;
    }

    /**
     * @param $lat
     * @param $lng
     * @return string|null
     */
    public function getTimezoneFromCoordinates($lat, $lng, $timestamp)
    {
        return $this->get('timezone', 'timezone', ['location' => "$lat,$lng", 'timestamp' => $timestamp])
                   ->timeZoneId ?? null;
    }
}