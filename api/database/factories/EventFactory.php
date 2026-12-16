<?php

/** @var \Illuminate\Database\Eloquent\Factory $factory */
use App\Eloquent\Media;

$factory->define(App\Event::class, function (Faker\Generator $faker) {
    $lang = $faker->randomElement(Yalt::getLocales());

    return [
        'title' => [
            $lang => $faker->title,
        ],
        'description' => [
            $lang => $faker->text,
        ],
        'pricingComment' => [
            $lang => $faker->text,
        ],
        //'format' => $faker->randomElement(\App\Enums\EventFormatEnum::getAll()),
        'audience' => $faker->randomElement(\App\Enums\EventAudienceEnum::getAll()),
        'adultPresence' => $faker->randomElement(\App\Enums\AdultPresenceEnum::getAll()),
        'languages' => [$lang],
        'schedulingType' => $faker->randomElement(\App\Enums\SchedulingTypeEnum::getAll()),
        'ageCategories' => $faker->randomElements(\App\Enums\AgeCategoryEnum::getAll(), 2),
        'dateFrom' => $faker->date(),
        'dateTo' => $faker->date(),
//        'coverMediaId' => 1,
        'isFreeEvent' => $faker->boolean,
        'ageFrom' => $faker->numberBetween(5, 15),
        'ageTo' => $faker->numberBetween(16, 45),
//        'media' => [
//            Media::create()->id,
//            Media::create()->id
//        ],
//        'holidayBreaks' => [1],
//        'urls' => [\App\Url::create()->id],
//        'contacts' => [\App\Contact::create()->id],
        'tags' => [
            factory(\App\Tag::class)->create()->id,
            factory(\App\Tag::class)->make()->toArray(),
        ],
//        'locations' => [
//            [
//                'uuid' => '1d039c2d-884f-4c89-a481-319294f4fe02',
//                'address' => [
//                    'address' => 'Проспект победы 155',
//                    'point' => '(55.183294, 61.4004293)',
//                    'postalCode' => '454084',
//                ],
//                'paymentOptions' => [1],
//            ], [
//                'uuid' => 'b96fe506-5e13-42eb-a9f7-4c16f0881b41',
//                'address' => [
//                    'address' => 'Ленина 100',
//                    'point' => '(65.183294, 41.4004293)',
//                    'postalCode' => '424084',
//                    'place' => [
//                        'title' => [
//                            'en' => 'New place with the location and address',
//                        ],
//                    ],
//                ],
//                'paymentOptions' => [1],
//            ],
//        ],
//        'priceGroups' => [
//            [
//                'uuid' => '44e67c2a-1b83-40c0-8e8d-758f2e62c5f6',
//                'prices' => [
//                    [
//                        'priceCategory' => 1,
//                        'amount' => 5,
//                        'currencyIso' => 'USD',
//                        'per' => 'SEMESTER',
//                    ], [
//                        'priceCategory' => 1,
//                        'amount' => 4.7,
//                        'currencyIso' => 'EUR',
//                        'per' => 'SEMESTER',
//                    ], [
//                        'priceCategory' => 1,
//                        'amount' => 4,
//                        'currencyIso' => 'EUR',
//                        'per' => 'SESSION',
//                    ]
//                ],
//            ],
//        ],

    ];
});
