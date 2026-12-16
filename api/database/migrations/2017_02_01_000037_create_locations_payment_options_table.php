<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateLocationsPaymentOptionsTable extends Migration
{
    /**
     * Run the migrations.
     * @table event_locations_payment_options
     *
     * @return void
     */
    public function up()
    {
        Schema::create('location_payment_option', function (Blueprint $table) {

            $table->unsignedInteger('payment_option_id');
            $table->unsignedInteger('location_id');

            $table->primary(['payment_option_id', 'location_id']);

            $table->foreign('payment_option_id')
                ->references('id')->on('payment_options')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('location_id')
                ->references('id')->on('locations')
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
       Schema::dropIfExists('location_payment_option');
     }
}
