<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateAffichePlaceTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('affiche_place', function (Blueprint $table) {
            $table->unsignedInteger('affiche_id');
            $table->unsignedInteger('place_id');

            $table->primary(['affiche_id', 'place_id']);

            $table->foreign('affiche_id')
                ->references('id')->on('affiches')
                ->onDelete('cascade')
                ->onUpdate('cascade');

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
        Schema::dropIfExists('affiche_place');
    }
}
