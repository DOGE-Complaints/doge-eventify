<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateLocationsLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table locations
     *
     * @return void
     */
    public function up()
    {
        Schema::create('locations_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('location_id');
            $table->string('title')->nullable();
            $table->text('description')->nullable();

            $table->unique(['location_id', 'locale']);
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
       Schema::dropIfExists('locations_lls');
     }
}
