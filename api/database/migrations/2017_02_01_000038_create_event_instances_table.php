<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateEventInstancesTable extends Migration
{
    /**
     * Run the migrations.
     * @table events
     *
     * @return void
     */
    public function up()
    {
        Schema::create('event_instances', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedInteger('event_id');
            $table->unsignedInteger('location_id');
            $table->unsignedInteger('price_group_id')->nullable();
            $table->time('starts_at');
            $table->tinyInteger('duration')->comment('In minutes');
            $table->date('date')->nullable();
            $table->tinyInteger('week_day')->nullable()->commnet('1-7');
            $table->tinyInteger('week_number')->nullable()->comment('1-5');
                //->comment('0-35. $dayOrdinal: $weekday % 7; (0-6). $weekOrdinal = (int)($weekday/7); (0-4)');

            $table->foreign('event_id')
                ->references('id')->on('events')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('location_id')
                ->references('id')->on('locations')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('price_group_id')
                ->references('id')->on('price_groups')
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
       Schema::dropIfExists('event_instances');
     }
}
