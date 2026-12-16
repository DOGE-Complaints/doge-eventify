<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePlacesLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table places_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('places_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('place_id');
            $table->string('title');

            $table->unique(['place_id', 'locale']);

            $table->foreign('place_id')
                ->references('id')->on('places')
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
       Schema::dropIfExists('places_lls');
     }
}
