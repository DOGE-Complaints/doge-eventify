<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePaymentOptionsTable extends Migration
{
    /**
     * Run the migrations.
     * @table payment_options
     *
     * @return void
     */
    public function up()
    {
        Schema::create('payment_options', function (Blueprint $table) {

            $table->increments('id');
            $table->unsignedInteger('organiser_id');

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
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
       Schema::dropIfExists('payment_options');
     }
}
