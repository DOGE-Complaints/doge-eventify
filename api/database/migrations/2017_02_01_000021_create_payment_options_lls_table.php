<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePaymentOptionsLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table payment_options_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('payment_options_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('payment_option_id');
            $table->string('title');
            $table->text('details')->nullable();

            $table->unique(['payment_option_id','locale']);

            $table->foreign('payment_option_id')
                ->references('id')->on('payment_options')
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
       Schema::dropIfExists('payment_options_lls');
     }
}
