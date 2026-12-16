<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateExternalOrganiserCalendarTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('external_organiser_calendars', function (Blueprint $table) {
            $table->uuid('calendar_id');
            $table->unsignedInteger('organiser_id');
            $table->string('external_id');
            $table->jsonb('options')->nullable();

            $table->index('external_id');

            $table->primary('external_id');
            $table->timestamps();

            $table->foreign('calendar_id')
                ->references('id')->on('organiser_calendars')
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
        Schema::drop('external_organiser_calendars');
    }
}
