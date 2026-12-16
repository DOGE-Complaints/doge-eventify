<?php

use Illuminate\Database\Seeder;

class PriceCategoriesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        factory(App\PriceCategory::class, 10)->create();
    }
}
