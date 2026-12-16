<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateEventHolidayBreakTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('event_holiday_break', function (Blueprint $table) {

            $table->unsignedInteger('event_id');
            $table->unsignedInteger('holiday_break_id');

            $table->primary(['event_id', 'holiday_break_id']);

            $table->foreign('event_id')
                ->references('id')->on('events')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('holiday_break_id')
                ->references('id')->on('holiday_breaks')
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
        Schema::dropIfExists('event_holiday_break');
    }
}
