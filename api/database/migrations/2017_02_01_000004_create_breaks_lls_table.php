<?php

use Shanginn\Postgresql\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

class CreateBreaksLlsTable extends Migration
{
    /**
     * Run the migrations.
     * @table holiday_breaks_lls
     *
     * @return void
     */
    public function up()
    {
        Schema::create('holiday_breaks_lls', function (Blueprint $table) {
            $table->increments('id');
            $table->char('locale', 2)->index();
            $table->unsignedInteger('holiday_break_id');
            $table->string('title');

            $table->unique(['holiday_break_id','locale']);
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
       Schema::dropIfExists('holiday_breaks_lls');
     }
}
