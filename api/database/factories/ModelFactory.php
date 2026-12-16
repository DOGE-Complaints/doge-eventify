<?php

/*
|--------------------------------------------------------------------------
| Model Factories
|--------------------------------------------------------------------------
|
| Here you may define all of your model factories. Model factories give
| you a convenient way to create models for testing and seeding your
| database. Just tell the factory how a default model should look.
|
*/
/** @var \Illuminate\Database\Eloquent\Factory $factory */
$factory
    ->define(App\Tag::class, function (Faker\Generator $faker) {
        return [
            'title' => [
                'en' => $faker->title,
                'ru' => $faker->title,
            ]
        ];
    })
    ->define(App\PriceCategory::class, function (Faker\Generator $faker) {
        return [
            'title' => [
                'en' => $faker->title
            ],
            'age_categories' => $faker->randomElements(App\Enums\AgeCategoryEnum::getAll(), 3),
            'age_from' => $faker->numberBetween(5, 15),
            'age_to' => $faker->numberBetween(16, 30)
        ];
    })
    ->define(App\PaymentOption::class, function (Faker\Generator $faker) {
        $lang = $faker->randomElement(Yalt::getLocales());

        return [
            'title' => [
                $lang => $faker->title
            ],
            "details" => [
                $lang => $faker->text
            ],
            'payment_method' => $faker->randomElement(\App\Enums\PaymentMethodsEnum::getAll()),
        ];
    })
    ->define(App\Url::class, function (Faker\Generator $faker) {
        return [
            "title" => $faker->title,
            "url" => $faker->url
        ];
    })
    ->define(App\HolidayBreak::class, function (Faker\Generator $faker) {
        $lang = $faker->randomElement(Yalt::getLocales());

        return [
            'title' => [
                $lang => $faker->title
            ],
            'from_date' => $faker->date(),
            'to_date' => $faker->date()
        ];
    })
    ->define(App\Contact::class, function (Faker\Generator $faker) {
        return [
            'title' => $faker->title
        ];
    })
    ->define(App\Address::class, function (Faker\Generator $faker) {
        return [
            'address' => $faker->address,
            'point' => "($faker->latitude, $faker->longitude)",
            'postalCode' => $faker->postcode,
        ];
    })
    ->define(App\Price::class, function (Faker\Generator $faker) {
        return [
            'amount' => $faker->numberBetween(0, 100),
            'currencyIso' => \App\Currency::all()->random()->first()->iso,
            'per' => $faker->randomElement(\App\Enums\PricePerEnum::getAll()),
        ];
    })
;
