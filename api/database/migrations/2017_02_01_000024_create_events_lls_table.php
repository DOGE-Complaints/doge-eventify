<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateEventsLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table events_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('events_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('event_id');
            $table->string('title')->nullable();
            $table->text('description')->nullable();

            $table->unique(['event_id','locale']);
            $table->foreign('event_id')
                ->references('id')->on('events')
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
       Schema::dropIfExists('events_lls');
     }
}
