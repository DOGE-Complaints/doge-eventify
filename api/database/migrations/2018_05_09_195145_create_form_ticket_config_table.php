<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateFormTicketConfigTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('form_ticket_config', function (Blueprint $table) {
            $table->integer('form_id');
            $table->integer('ticket_config_id');

            $table->foreign('form_id')
                ->references('id')->on('forms')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('ticket_config_id')
                ->references('id')->on('ticket_configs')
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
        Schema::dropIfExists('form_ticket_config');
    }
}
