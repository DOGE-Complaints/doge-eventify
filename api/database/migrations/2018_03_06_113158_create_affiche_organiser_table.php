<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateAfficheOrganiserTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('affiche_organiser', function (Blueprint $table) {
            $table->unsignedInteger('affiche_id');
            $table->unsignedInteger('organiser_id');

            $table->primary(['affiche_id', 'organiser_id']);

            $table->foreign('affiche_id')
                ->references('id')->on('affiches')
                ->onDelete('cascade')
                ->onUpdate('cascade');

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
        Schema::dropIfExists('affiche_organiser');
    }
}
