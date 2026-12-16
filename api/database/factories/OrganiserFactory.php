<?php

/** @var \Illuminate\Database\Eloquent\Factory $factory */
$factory->define(App\Organiser::class, function (Faker\Generator $faker) {
    return [
        'alias' => $faker->slug,
        'published' => true,
        //'languages' => //TODO,
        //'activityTypes' => //TODO
    ];
});
