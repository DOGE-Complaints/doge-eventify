<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateCountriesTable extends Migration
{
    /**
     * Run the migrations.
     * @table countries
     *
     * @return void
     */
    public function up()
    {
        Schema::create('countries', function (Blueprint $table) {
            $table->increments('id');
            $table->char('iso', 2)->nullable()
                ->comment('ISO 3166-1 alpha-2');
            $table->char('locale', 2)->index()->nullable()
                ->comment('Country official language id');
            $table->char('currency_iso', 3)->nullable()
                ->comment('Country official currency id');
            $table->string('phone_code', 5)->nullable();
            $table->point('point')->nullable();
            $table->timestamps();

            $table->foreign('currency_iso')
                ->references('iso')->on('currencies')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
     public function down()
     {
       Schema::dropIfExists('countries');
     }
}
