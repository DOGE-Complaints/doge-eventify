<?php

use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateTicketsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->increments('id');
            $table->integer('ticket_config_id');
            $table->unsignedInteger('user_id');
            $table->text('message');
            $table->integer('price');
            $table->char('price_currency', 3);
            $table->jsonb('form_data')->nullable();
            $table->timestamps();

            $table->foreign('ticket_config_id')
                ->references('id')->on('ticket_configs')
                ->onDelete('cascade')
                ->onUpdate('cascade');

            $table->foreign('user_id')
                ->references('id')->on('users')
                ->onDelete('cascade')
                ->onUpdate('cascade');
        });

        DB::unprepared("ALTER TABLE tickets ADD COLUMN IF NOT EXISTS price_per price_per;");
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('tickets');
    }
}
