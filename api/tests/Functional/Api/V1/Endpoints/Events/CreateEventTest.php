<?php

namespace Tests\Functional\Api\V1\Endpoints;

use App\Url;
use App\Event;
use App\Price;
use App\Address;
use App\Contact;
use Tests\TestCase;
use App\HolidayBreak;
use App\PaymentOption;
use App\PriceCategory;

class CreateEventTest extends TestCase
{
    private $url;

    public function setUp()
    {
        parent::setUp();

        $this->registerUser()->user->activate();
        $this->registerOrganiser()->uploadMedia();

        $this->url = 'api/events';
    }

    public function testCreateRandomEvent()
    {
        $this->organiser->paymentOptions()->create(factory(PaymentOption::class)->make()->toArray());
        $this->organiser->urls()->create(factory(Url::class)->make()->toArray());
        $this->organiser->holidayBreaks()->create(factory(HolidayBreak::class)->make()->toArray());
        $this->organiser->contacts()->create(factory(Contact::class)->make()->toArray());
        $this->organiser->priceCategories()->create(factory(PriceCategory::class)->make()->toArray());

        $event = factory(Event::class)->make()->toArray() + [
            'coverMediaId' => $this->organiser->media->first()->id,
            'media' => [$this->organiser->media->first()->id],
            'holidayBreaks' => [$this->organiser->holidayBreaks->first()->id],
            'urls' => [$this->organiser->urls->first()->id],
            'contacts' => [$this->organiser->contacts->first()->id],
            'locations' => [
                [
                    'uuid' => '1d039c2d-884f-4c89-a481-319294f4fe02',
                    'address' => factory(Address::class)->make()->toArray(),
                    'paymentOptions' => [$this->organiser->paymentOptions->first()->id],
                ], [
                    'uuid' => 'b96fe506-5e13-42eb-a9f7-4c16f0881b41',
                    'address' => factory(Address::class)->make()->toArray(),
                    'paymentOptions' => [$this->organiser->paymentOptions->first()->id]
                ],
            ],
            'priceGroups' => [
                [
                    'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
                    'prices' => [
                        factory(Price::class)->make()->toArray() +
                            ['priceCategory' => $this->organiser->priceCategories->first()->id],
                        factory(Price::class)->make()->toArray() +
                            ['priceCategory' => $this->organiser->priceCategories->first()->id]
                    ],
                ],
            ],
            'instances' => [
                [
                    'location' => [
                        'uuid' => '1d039c2d-884f-4c89-a481-319294f4fe02',
                    ],
                    'priceGroup' => [
                        'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
                    ],
                    'weekDay' => 1,
                    'startsAt' => '08:00:00',
                    'duration' => 420,
                ], [
                    'location' => [
                        'uuid' => '1d039c2d-884f-4c89-a481-319294f4fe02',
                    ],
                    'priceGroup' => [
                        'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
                    ],
                    'weekNumber' => 1,
                    'weekDay' => 2,
                    'startsAt' => '10:00:00',
                    'duration' => 20,
                ], [
                    'location' => [
                        'uuid' => 'b96fe506-5e13-42eb-a9f7-4c16f0881b41',
                    ],
                    'priceGroup' => [
                        'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
                    ],
                    'date' => '2017-02-23',
                    'startsAt' => '10:00:00',
                    'duration' => 10,
                ], [
                    'location' => [
                        'uuid' => 'b96fe506-5e13-42eb-a9f7-4c16f0881b41',
                    ],
                    'priceGroup' => [
                        'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
                    ],
                    'weekNumber' => 1,
                    'weekDay' => 4,
                    'startsAt' => '00:00:00',
                    'duration' => 1,
                ],
            ],
        ];

        $response = $this
            ->postJson($this->url, $event, [
                'X-Organiser-Id' => $this->organiser->id,
                'Authorization' => 'Bearer ' . $this->user->token
            ]);

        if ($response->getStatusCode() !== 201) {
            dump($event);
            dump(json_encode($event));
            dump($response->content());
        }

        $response->assertStatus(201);
    }
}