<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreatePlaceMembershipsTable extends Migration
{
    /**
     * Run the migrations.
     * @table place_memberships
     *
     * @return void
     */
    public function up()
    {
        Schema::create('place_memberships', function (Blueprint $table) {

            $table->increments('id');
            $table->unsignedInteger('place_id');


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
       Schema::dropIfExists('place_memberships');
     }
}
