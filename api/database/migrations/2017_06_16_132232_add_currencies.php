<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;
use App\Currency;

class AddCurrencies extends Migration
{
    public static $addCurrencies = [
        ['UAH', '₴', false],
        ['CHF', '₣', false],
    ];

    public static $removeCurrencies = [
        ['JPY', '¥', false],
    ];

    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        foreach (static::$addCurrencies as list($iso, $symbol, $prepend)) {
            Currency::create(compact('iso', 'symbol', 'prepend'));
        }

        foreach (static::$removeCurrencies as list($iso, $symbol, $prepend)) {
            Currency::destroy(compact('iso'));
        }
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        foreach (static::$removeCurrencies as list($iso, $symbol, $prepend)) {
            Currency::create(compact('iso', 'symbol', 'prepend'));
        }

        foreach (static::$addCurrencies as list($iso, $symbol, $prepend)) {
            Currency::destroy(compact('iso'));
        }
    }
}
