<?php

use Illuminate\Support\Facades\Schema;
use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use App\Currency;

class SeedCurrencies extends Migration
{
    public static $currencies = [
        ['USD', '$', true],
        ['EUR', '€', false],
        ['JPY', '¥', false],
        ['GBP', '£', false],
        ['RUB', '₽', false],
    ];

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        foreach (static::$currencies as list($iso, $symbol, $prepend)) {
            Currency::create(compact('iso', 'symbol', 'prepend'));
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        foreach (static::$currencies as list($iso, $symbol, $prepend)) {
            Currency::destroy(compact('iso'));
        }
    }
}
