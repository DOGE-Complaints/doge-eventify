<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateLocationsTable extends Migration
{
    /**
     * Run the migrations.
     * @table locations
     *
     * @return void
     */
    public function up()
    {
        Schema::create('locations', function (Blueprint $table) {
            $table->increments('id');
            $table->point('point')->nullable();
            $table->unsignedInteger('address_id')->nullable();
            $table->unsignedInteger('organiser_id');
            $table->nullableTimestamps();

            $table->foreign('organiser_id')
                ->references('id')->on('organisers')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('address_id')
                ->references('id')->on('addresses')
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
       Schema::dropIfExists('locations');
     }
}
